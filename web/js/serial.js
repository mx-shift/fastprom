// Web Serial for the page's UART recovery: a USB-UART adapter on the
// board's J3 pads, at the mask ROM's framing (115200 8E1), handed to the
// WebAssembly (fastprom-web) as a SerialLink of four calls. The same code
// runs over the simulated board's fake Web Serial (sim-serial.js).

/** The port settings recovery uses: fastprom-core recovery::BAUD, 8E1. */
export const SERIAL_OPTIONS = { baudRate: 115200, dataBits: 8, parity: 'even', stopBits: 1, flowControl: 'none' };

function gone() {
  const e = new Error('the serial port went away');
  e.name = 'Gone';
  return e;
}

/**
 * Web Serial's non-fatal read errors: the byte is lost, the stream ends with
 * the error, and the port's `readable` is a new stream to read on from.
 * Recovery's own timeouts and retries deal with the lost byte. A glitch on
 * the board's TX while the recovery loader takes over UART0 arrives as one.
 */
const LINE_ERRORS = new Set(['BreakError', 'FramingError', 'ParityError', 'BufferOverrunError']);

/** An open port: fastprom-web's `SerialLink`. */
export class SerialLink {
  constructor(port, note = () => {}) {
    this.port = port;
    /** Where the link says what happened on the line, for the page's log. */
    this.note = note;
    this.buffer = [];
    this.waiters = [];
    this.closed = false;
    this.failed = null;
    /** Bytes received in all. */
    this.received = 0;
    /** Line errors read through, by name. */
    this.lineErrors = {};
    this.reader = port.readable.getReader();
    this.writer = port.writable.getWriter();
    this.pump();
  }

  static async open(port, note) {
    await port.open(SERIAL_OPTIONS);
    note?.('Serial port open at 115200 8E1; line errors are read through.');
    return new SerialLink(port, note);
  }

  /** Everything that arrives goes into the buffer; waiting reads wake. */
  async pump() {
    for (;;) {
      try {
        for (;;) {
          const { value, done } = await this.reader.read();
          if (done) {
            if (!this.closed) {
              this.failed = new Error('the read stream closed');
              this.note(`Serial read stream closed after ${this.received} bytes received.`);
            }
            break;
          }
          for (const b of value) this.buffer.push(b);
          this.received += value.length;
          this.wake();
        }
        break;
      } catch (e) {
        if (this.closed) break;
        if (!LINE_ERRORS.has(e?.name) || !this.port.readable) {
          this.note(`Serial read failed: ${e?.name}: ${e?.message}`);
          this.failed = e;
          break;
        }
        this.lineErrors[e.name] = (this.lineErrors[e.name] || 0) + 1;
        this.note(`Serial ${e.name} after ${this.received} bytes received: reading on.`);
        try {
          this.reader.releaseLock();
          this.reader = this.port.readable.getReader();
        } catch (e2) {
          this.note(`Serial: no new reader after ${e.name}: ${e2?.name}: ${e2?.message}`);
          this.failed = e2;
          break;
        }
      }
    }
    this.closed = true;
    this.wake();
  }

  /** The line errors read through, in words, or '' for none. */
  lineErrorText() {
    return Object.entries(this.lineErrors).map(([k, n]) => `${n} ${k}`).join(', ');
  }

  wake() {
    const w = this.waiters;
    this.waiters = [];
    for (const f of w) f();
  }

  async write(data) {
    if (this.closed) throw gone();
    // A copy: WebAssembly memory may move while the write is in flight.
    try {
      await this.writer.write(new Uint8Array(data));
    } catch (e) {
      if (!this.failed) this.failed = e;
      this.note(`Serial write failed: ${e?.name}: ${e?.message}`);
      throw gone();
    }
  }

  /** At most len bytes: as soon as that many arrived, or what arrived in timeoutMs. */
  async read(len, timeoutMs) {
    const deadline = performance.now() + timeoutMs;
    while (this.buffer.length < len && !this.closed) {
      const left = deadline - performance.now();
      if (left <= 0) break;
      await new Promise((resolve) => {
        const timer = setTimeout(resolve, left);
        this.waiters.push(() => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
    if (this.closed && this.buffer.length === 0) throw gone();
    return new Uint8Array(this.buffer.splice(0, len));
  }

  async discard() {
    this.buffer = [];
  }

  sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async close() {
    if (this.closed && !this.reader) return;
    this.closed = true;
    try {
      await this.reader.cancel();
    } catch {
      // Already cancelled, or the port went away: nothing to release.
    }
    this.reader.releaseLock();
    this.writer.releaseLock();
    try {
      await this.port.close();
    } catch {
      // As above.
    }
    this.reader = null;
  }
}
