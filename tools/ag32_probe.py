"""Read-only probe of the AG32's mask-ROM loader on UART0 (J3), opened as
the update page's recovery opens it: 115200 8E1, sync, GET, GID, then a
one-byte read of SRAM at 0x2001_0000 in memory mode 0, which a
read-protected chip refuses. Writes nothing to the chip. Python's standard
library only, so it runs on any Linux bench machine.

Clip the fixture on (BOOT0 held high), power the board, then:

    python3 tools/ag32_probe.py /dev/ttyUSB0
"""
import os
import select
import sys
import termios
import time

ACK, NACK, SYNC = 0x79, 0x1F, 0x7F
port = sys.argv[1] if len(sys.argv) > 1 else "/dev/ttyUSB0"

fd = os.open(port, os.O_RDWR | os.O_NOCTTY)
a = termios.tcgetattr(fd)
a[0] = 0                                   # iflag: raw, no parity marking
a[1] = 0                                   # oflag
a[2] = termios.CS8 | termios.PARENB | termios.CREAD | termios.CLOCAL  # 8E1
a[3] = 0                                   # lflag: raw
a[4] = a[5] = termios.B115200
a[6][termios.VMIN] = 0
a[6][termios.VTIME] = 0
termios.tcsetattr(fd, termios.TCSANOW, a)
termios.tcflush(fd, termios.TCIOFLUSH)


def read(n, ms):
    out = b""
    end = time.monotonic() + ms / 1000
    while len(out) < n:
        left = end - time.monotonic()
        if left <= 0 or not select.select([fd], [], [], left)[0]:
            break
        out += os.read(fd, n - len(out))
    return out


def ack(what):
    b = read(1, 500)
    if b == bytes([ACK]):
        return
    raise SystemExit(f"{what}: {'NACK' if b == bytes([NACK]) else ('no answer' if not b else hex(b[0]))}")


def cmd(c, what):
    os.write(fd, bytes([c, c ^ 0xFF]))
    ack(what)


# sync: the loader measures the baud rate on 0x7F
for i in range(300):
    os.write(fd, bytes([SYNC]))
    b = read(1, 40)
    if b in (bytes([ACK]), bytes([NACK])):
        print(f"sync: {'ACK' if b[0] == ACK else 'NACK (already in step)'} after {i + 1} byte(s)")
        time.sleep(0.05)
        termios.tcflush(fd, termios.TCIFLUSH)
        break
else:
    raise SystemExit("sync: no answer to 300 sync bytes (BOOT0 high? reset after clipping on? TX/RX crossed?)")

cmd(0x00, "GET")
n = read(1, 500)[0]
body = read(n + 1, 500)
ack("GET end")
print(f"GET: version {body[0]:#04x}, commands {' '.join(f'{c:02x}' for c in body[1:])}")
need = {0x02: "GID", 0x11: "READ", 0x31: "WRITE", 0x21: "GO", 0x92: "READOUT UNPROTECT"}
for c, name in need.items():
    print(f"  {name:18s} {'listed' if c in body[1:] else 'MISSING'}")

cmd(0x02, "GID")
n = read(1, 500)[0]
gid = read(n + 1, 500)
ack("GID end")
v = int.from_bytes(gid, "big")
print(f"GID: {v:#010x} ({'AG32VF303, as expected' if v == 0x40200001 else 'NOT the expected 0x40200001'})")

addr = 0x2001_0000
os.write(fd, bytes([0x11, 0xEE]))
r = read(1, 500)
if r != bytes([ACK]):
    print("READ command refused:", r.hex() or "no answer")
else:
    f = addr.to_bytes(4, "big")
    x = 0
    for b in f:
        x ^= b
    os.write(fd, f + bytes([x]))
    r = read(1, 500)
    if r != bytes([ACK]):
        print("READ address refused:", r.hex() or "no answer", "-> read protected?")
    else:
        os.write(fd, bytes([0x00, 0xFF]))          # memory mode 0 (SRAM)
        r = read(1, 500)
        if r != bytes([ACK]):
            print("memory mode 0 refused:", r.hex() or "no answer")
        else:
            os.write(fd, bytes([0x00, 0xFF]))      # one byte
            r = read(1, 500)
            if r != bytes([ACK]):
                print("READ length refused:", r.hex() or "no answer", "-> read protected")
            else:
                d = read(1, 500)
                print(f"READ 1 byte at {addr:#010x}, mode 0: {d.hex() or 'no data'} -> not read protected")
os.close(fd)
