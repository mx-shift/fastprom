#!/usr/bin/env python3
"""Socket timing from a Rigol DS1000Z over SCPI (TCP port 5555), with the
Uno reader (prom_read) toggling the board's inputs.

CH1 on the toggled input (DIP 1, A0, for `a`; DIP 15, /CE, for `e`), CH2
on D0 (DIP 6), both 10x probes grounded at DIP 10. Each capture is a single
trigger on CH1; the delay is from CH1 crossing 1.5 V (TTL's reference
level) to CH2 crossing it, interpolated between samples.

  address  A0 rising and falling to D0: tAA, both edges
  enable   /CE falling to D0 falling (D0 pulled up when let go): tCE
  disable  /CE rising to D0 leaving its low by 0.5 V: tHZ, the datasheets'
           way, with D0 held at about 2.5 V when let go (1 kOhm to 5 V and
           1 kOhm to ground on DIP 6)

The scope's settings are changed; nothing is saved or restored.
"""
import argparse
import socket
import statistics
import sys
import time

LEVEL = 1.5


class Scope:
    def __init__(self, host, port=5555):
        self.s = socket.create_connection((host, port), timeout=5)
        self.f = self.s.makefile("rb")

    def w(self, cmd):
        self.s.sendall(cmd.encode() + b"\n")

    def q(self, cmd):
        self.w(cmd)
        return self.f.readline().decode().strip()

    def block(self, cmd):
        self.w(cmd)
        head = self.f.read(2)
        if head[:1] != b"#":
            raise RuntimeError(f"{cmd}: no block ({head!r})")
        n = int(self.f.read(int(head[1:2])))
        data = self.f.read(n)
        self.f.readline()
        return data


def setup(sc, edge_ch1):
    for ch in (1, 2):
        sc.w(f":CHAN{ch}:DISP ON")
        sc.w(f":CHAN{ch}:COUP DC")
        sc.w(f":CHAN{ch}:BWL OFF")
        sc.w(f":CHAN{ch}:PROB 10")
        sc.w(f":CHAN{ch}:SCAL 1")
        sc.w(f":CHAN{ch}:OFFS -2.5")
    for ch in (3, 4):
        sc.w(f":CHAN{ch}:DISP OFF")
    sc.w(":ACQ:TYPE NORM")
    sc.w(":TIM:MODE MAIN")
    sc.w(":TIM:MAIN:SCAL 2e-8")
    sc.w(":TIM:MAIN:OFFS 8e-8")  # the trigger 4 divisions left of centre
    sc.w(":TRIG:MODE EDGE")
    sc.w(":TRIG:EDG:SOUR CHAN1")
    sc.w(f":TRIG:EDG:SLOP {edge_ch1}")
    sc.w(f":TRIG:EDG:LEV {LEVEL}")
    sc.w(":TRIG:SWE NORM")
    sc.q("*OPC?")


def capture(sc):
    sc.w(":SING")
    for _ in range(200):
        time.sleep(0.02)
        if sc.q(":TRIG:STAT?") == "STOP":
            break
    else:
        raise RuntimeError("no trigger: is the Uno toggling, and CH1 on the toggled pin?")
    waves = {}
    for ch in (1, 2):
        sc.w(f":WAV:SOUR CHAN{ch}")
        sc.w(":WAV:MODE NORM")
        sc.w(":WAV:FORM BYTE")
        pre = [float(x) for x in sc.q(":WAV:PRE?").split(",")]
        xinc, xorg, xref, yinc, yorg, yref = pre[4:10]
        raw = sc.block(":WAV:DATA?")
        t = [(i - xref) * xinc + xorg for i in range(len(raw))]
        v = [(b - yorg - yref) * yinc for b in raw]
        waves[ch] = (t, v)
    return waves


def crossing(t, v, after, rising, level=LEVEL):
    """The first time after `after` that v crosses `level` the given way."""
    for i in range(1, len(v)):
        if t[i] < after:
            continue
        a, b = v[i - 1], v[i]
        if (rising and a < level <= b) or (not rising and a > level >= b):
            return t[i - 1] + (level - a) / (b - a) * (t[i] - t[i - 1])
    return None


def released(sc, count):
    """/CE rising to D0 0.5 V above the low it was driven to."""
    setup(sc, "POS")
    out = []
    for _ in range(count):
        w = capture(sc)
        t, v = w[2]
        t1 = crossing(*w[1], after=-20e-9, rising=True)
        if t1 is None:
            continue
        low = statistics.mean(x for x, at in zip(v, t) if at < t1 - 5e-9)
        t2 = crossing(t, v, after=t1, rising=True, level=low + 0.5)
        if t2 is not None:
            out.append((t2 - t1) * 1e9)
    return out


def measure(sc, edge_ch1, d0_rising, count):
    setup(sc, "POS" if edge_ch1 else "NEG")
    out = []
    for _ in range(count):
        w = capture(sc)
        t1 = crossing(*w[1], after=-20e-9, rising=edge_ch1)
        if t1 is None:
            continue
        t2 = crossing(*w[2], after=t1, rising=d0_rising)
        if t2 is not None:
            out.append((t2 - t1) * 1e9)
    return out


def report(name, delays, count):
    if not delays:
        print(f"{name}: D0 never crossed {LEVEL} V after the edge ({count} captures)")
        return
    print(f"{name}: {len(delays)}/{count} captures, min {min(delays):.1f} ns, "
          f"mean {statistics.mean(delays):.1f} ns, max {max(delays):.1f} ns")


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("mode", choices=["address", "enable", "disable"])
    ap.add_argument("--host", default="192.168.88.68")
    ap.add_argument("--count", type=int, default=20)
    args = ap.parse_args()
    sc = Scope(args.host)
    print(sc.q("*IDN?"))
    if args.mode == "address":
        # Address 0 -> 1: D0 1 -> 0 in both bench images; 1 -> 0 the reverse.
        report("tAA, A0 rising, D0 falling", measure(sc, True, False, args.count), args.count)
        report("tAA, A0 falling, D0 rising", measure(sc, False, True, args.count), args.count)
    elif args.mode == "enable":
        report("tCE, /CE falling, D0 falling", measure(sc, False, False, args.count), args.count)
    else:
        report("tHZ, /CE rising, D0 low + 0.5 V", released(sc, args.count), args.count)
    sc.w(":RUN")


if __name__ == "__main__":
    sys.exit(main())
