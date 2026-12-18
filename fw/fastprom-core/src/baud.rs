//! UART0 baud-rate divisors (an ARM PL011).
//!
//! The formula is AGM's `UART_Init` (AgRV_pio
//! `packages/framework-agrv_sdk/src/uart.c`): a 16x oversampled integer part
//! and a 6-bit fraction, rounded, with a fraction that rounds up to 64
//! carried into the integer part.

/// The `IBRD` / `FBRD` register values for one baud rate.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Divisors {
    ibrd: u16,
    fbrd: u8,
}

impl Divisors {
    /// Divisors for `baud` from a peripheral clock of `pclk_hz`, or `None`
    /// if the PL011 cannot divide down that far (the integer part must be
    /// 1 to 65535).
    pub fn new(pclk_hz: u32, baud: u32) -> Option<Self> {
        if baud == 0 {
            return None;
        }
        // In 32 bits, as uart.c computes it (and without a 64-bit divide
        // in the recovery loader, which has 5 KiB): ibrd * baud * 16 is at
        // most pclk_hz, and rem is below 16 * baud, so only rem * 4 can
        // overflow, for a baud rate past 60 MHz, which is refused.
        let mut ibrd = pclk_hz / baud / 16;
        let rem = pclk_hz - ibrd * baud * 16;
        let mut fbrd = rem.checked_mul(4)?.checked_add(baud / 2)? / baud;
        if fbrd >= 64 {
            ibrd += 1;
            fbrd = 0;
        }
        Some(Self {
            ibrd: u16::try_from(ibrd).ok().filter(|&i| i != 0)?,
            fbrd: u8::try_from(fbrd).ok()?,
        })
    }

    /// The integer divisor register, `IBRD`.
    pub const fn ibrd(self) -> u16 {
        self.ibrd
    }

    /// The fractional divisor register, `FBRD` (0 to 63).
    pub const fn fbrd(self) -> u8 {
        self.fbrd
    }

    /// Divisors for the rate a sync byte was sent at, from the length of
    /// eight of its bits in APB clock cycles ([`sync_bits`] over the APB
    /// divider): AGM's booter's arithmetic (`examples/dfu/src/boot.c`
    /// `setupBoot`), the integer part eight bits over 128 (8 bits x 16x
    /// oversampling) and the remainder halved into 64ths, a fraction that
    /// rounds up to 64 carried. `None` below the PL011's range.
    pub fn from_eight_bits(cycles: u32) -> Option<Self> {
        let mut ibrd = cycles >> 7;
        let mut fbrd = (cycles - (ibrd << 7) + 1) >> 1;
        if fbrd >= 64 {
            ibrd += 1;
            fbrd = 0;
        }
        Some(Self {
            ibrd: u16::try_from(ibrd).ok().filter(|&i| i != 0)?,
            fbrd: u8::try_from(fbrd).ok()?,
        })
    }

    /// The baud rate these divisors actually give from `pclk_hz`.
    pub fn actual_baud(self, pclk_hz: u32) -> u32 {
        // baud = pclk / (16 * (ibrd + fbrd / 64)) = 4 * pclk / (64 * ibrd + fbrd)
        // ibrd >= 1, so div >= 64 and the quotient is at most pclk_hz / 16:
        // the conversion cannot saturate.
        let div = 64 * u64::from(self.ibrd) + u64::from(self.fbrd);
        u32::try_from(4 * u64::from(pclk_hz) / div).unwrap_or(u32::MAX)
    }
}

/// The length of eight bits of the host's sync byte, in the cycles its
/// edges were timed in, or `None` if the edges are not a sync byte's.
///
/// The sync byte is `0x7F` at 8E1: a low start bit, seven high data bits,
/// a low bit 7, then the parity and stop bits high. `edges` are the times
/// of its first four transitions (fall, rise, fall, rise), on a counter
/// that may wrap. As AGM's booter measures it (`boot.c` `waitForInit`):
/// the two low runs are one bit each and are averaged, the high run must
/// be 6.7 to 7.3 times that, and the result is the high run plus one low
/// run, eight bits.
pub fn sync_bits(edges: [u32; 4]) -> Option<u32> {
    let lo1 = edges[1].wrapping_sub(edges[0]);
    let hi = edges[2].wrapping_sub(edges[1]);
    let lo2 = edges[3].wrapping_sub(edges[2]);
    let lo = lo1.checked_add(lo2)?.checked_add(1)? >> 1;
    let ok = lo > 0
        && hi.checked_mul(10)? < lo.checked_mul(73)?
        && hi.checked_mul(10)? > lo.checked_mul(67)?;
    if ok {
        hi.checked_add(lo)
    } else {
        None
    }
}
