// A fake Web Serial (navigator.serial's shape) over the simulated board's
// UART: a USB-UART adapter on J3's fixture. With BOOT0 held high the simulated
// chip's mask-ROM loader answers on it (fastprom-host's model), and after
// the page's GO, fastprom-core's recovery loader. The page talks to it
// exactly as to a real port, through serial.js.

/** How often the fake polls the board when it has nothing to read. */
const POLL_MS = 5;

class FakePort {
  constructor(serial) {
    this.serial = serial;
    this.options = null;
    this.readable = null;
    this.writable = null;
  }

  getInfo() {
    // A CP2102's, as a common 3.3 V adapter reports it.
    return { usbVendorId: 0x10c4, usbProductId: 0xea60 };
  }

  async open(options) {
    if (this.options) throw new DOMException('The port is already open.', 'InvalidStateError');
    this.options = options;
    const sim = this.serial.sim;
    const tick = () => this.serial.tick();
    let open = true;
    let wake = null;
    // Bytes read from the board but not yet delivered: what followed a line
    // error, for the next stream.
    let carry = new Uint8Array(0);
    const serial = this.serial;
    const stream = () => new ReadableStream({
      pull: async (controller) => {
        for (;;) {
          if (!open) {
            controller.close();
            return;
          }
          let b = carry.length ? carry : sim.serialRead(4096);
          carry = new Uint8Array(0);
          const fault = serial.pendingLineError;
          if (b.length && fault && fault.after <= b.length) {
            // As Web Serial: the bytes before arrive, the faulty one is lost,
            // the stream errors, and the port has a new one.
            serial.pendingLineError = null;
            if (fault.after > 1) controller.enqueue(b.slice(0, fault.after - 1));
            carry = b.slice(fault.after);
            this.readable = stream();
            controller.error(new DOMException('A framing error was detected.', fault.name));
            return;
          }
          if (fault && b.length) fault.after -= b.length;
          if (b.length) {
            controller.enqueue(b);
            return;
          }
          // Quiet on the wire: time passes for the board too, until the
          // page writes (which wakes this at once) or the poll comes round.
          const start = performance.now();
          await new Promise((r) => {
            wake = r;
            setTimeout(r, POLL_MS);
          });
          wake = null;
          sim.serialIdle(Math.round(performance.now() - start));
        }
      },
      cancel: () => {
        open = false;
      },
    });
    this.readable = stream();
    this.writable = new WritableStream({
      write: (chunk) => {
        if (!open) throw new DOMException('The port is closed.', 'NetworkError');
        sim.serialWrite(new Uint8Array(chunk));
        wake?.();
        tick();
      },
    });
    this.close = async () => {
      open = false;
      this.options = null;
      this.readable = null;
      this.writable = null;
    };
  }

  async close() {
    this.options = null;
  }
}

/** navigator.serial's shape, with one adapter plugged in. */
export class FakeSerial extends EventTarget {
  constructor(sim, tick) {
    super();
    this.sim = sim;
    this.tick = tick;
    this.port = new FakePort(this);
    this.permitted = false;
    this.pendingLineError = null;
  }

  /** A line error (Web Serial's name for it) on the `after`th byte from the board from now. */
  lineError(name, after) {
    this.pendingLineError = { name, after };
  }

  async getPorts() {
    return this.permitted ? [this.port] : [];
  }

  async requestPort() {
    this.permitted = true;
    return this.port;
  }
}
