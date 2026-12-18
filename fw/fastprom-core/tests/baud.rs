//! UART0 divisors against AGM's UART_Init formula (uart.c).

use fastprom_core::baud::{sync_bits, Divisors};

/// AGM's arithmetic, transcribed from uart.c in 32-bit unsigned C.
fn sdk(pclk: u32, baud: u32) -> (u32, u32) {
    let mut ibrd = pclk / baud / 16;
    let mut fbrd = pclk - ibrd * baud * 16;
    fbrd = (fbrd * 4 + baud / 2) / baud;
    if fbrd >= 64 {
        ibrd += 1;
        fbrd = 0;
    }
    (ibrd, fbrd)
}

#[test]
fn matches_the_sdk_formula() {
    for pclk in [10_000_000, 50_000_000, 100_000_000, 12_000_000] {
        for baud in [9_600, 57_600, 115_200, 460_800, 921_600] {
            if pclk / baud / 16 == 0 {
                // Below the PL011's range; the SDK would program IBRD = 0.
                assert_eq!(Divisors::new(pclk, baud), None, "pclk {pclk} baud {baud}");
                continue;
            }
            let d = Divisors::new(pclk, baud).expect("divisible");
            assert_eq!(
                (u32::from(d.ibrd()), u32::from(d.fbrd())),
                sdk(pclk, baud),
                "pclk {pclk} baud {baud}"
            );
        }
    }
}

#[test]
fn boot_report_rate_is_accurate() {
    // 115200 from 100 MHz: 54 + 16/64.
    let d = Divisors::new(100_000_000, 115_200).expect("divisible");
    assert_eq!((d.ibrd(), d.fbrd()), (54, 16));
    let err = (i64::from(d.actual_baud(100_000_000)) - 115_200).abs();
    assert!(err * 1000 < 115_200, "{err} baud off");
}

#[test]
fn impossible_rates_are_refused() {
    assert_eq!(Divisors::new(100_000_000, 0), None);
    assert_eq!(Divisors::new(1_000, 115_200), None); // ibrd would be 0
    assert_eq!(Divisors::new(100_000_000, 10), None); // ibrd > 65535
}

/// The four edges of a 0x7F sent at `baud` (8E1), timed on a counter at
/// `hz`, starting at `t0`.
fn sync_edges(hz: u32, baud: u32, t0: u32) -> [u32; 4] {
    let bit = |n: u64| ((u64::from(hz) * n + u64::from(baud) / 2) / u64::from(baud)) as u32;
    [
        t0,
        t0.wrapping_add(bit(1)),
        t0.wrapping_add(bit(8)),
        t0.wrapping_add(bit(9)),
    ]
}

#[test]
fn a_sync_byte_gives_the_rate_it_was_sent_at() {
    // HSI anywhere from half to three times nominal, an APB divider of 1
    // or 2, the host's rates: within 1 % of the host's rate, as the
    // mask ROM's own measurement is.
    for core in [5_000_000u32, 10_000_000, 16_000_000, 30_000_000] {
        for pdiv in [1u32, 2] {
            for baud in [57_600u32, 115_200] {
                for t0 in [0u32, 1000, u32::MAX - 500] {
                    let eight = sync_bits(sync_edges(core, baud, t0)).expect("a sync byte");
                    let d = Divisors::from_eight_bits(eight / pdiv).expect("in range");
                    let got = d.actual_baud(core / pdiv);
                    let err = (i64::from(got) - i64::from(baud)).abs() * 1000 / i64::from(baud);
                    assert!(err <= 10, "core {core} pdiv {pdiv} baud {baud}: {got}");
                }
            }
        }
    }
}

#[test]
fn edges_that_are_not_a_sync_byte_are_refused() {
    // 0x55: alternate bits, every run one bit long.
    assert_eq!(sync_bits([0, 100, 200, 300]), None);
    // Measured from the middle of a byte: a high run of 3 bits.
    assert_eq!(sync_bits([0, 100, 400, 500]), None);
    // Nothing timed at all.
    assert_eq!(sync_bits([7, 7, 7, 7]), None);
    // Just inside AGM's bounds, and just outside.
    assert!(sync_bits([0, 100, 100 + 671, 100 + 671 + 100]).is_some());
    assert_eq!(sync_bits([0, 100, 100 + 740, 100 + 740 + 100]), None);
}

#[test]
fn eight_bits_carry_a_fraction_that_rounds_to_64() {
    // 255 cycles: IBRD 1 and 127/128, which rounds to 64/64, carried: IBRD 2.
    let d = Divisors::from_eight_bits(255).expect("in range");
    assert_eq!((d.ibrd(), d.fbrd()), (2, 0));
    assert_eq!(
        Divisors::from_eight_bits(100),
        None,
        "below the PL011's range"
    );
}
