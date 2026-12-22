//! The JTAG pins the board uses as socket data lines.
//!
//! JTDI, JTDO and JNTRST (PIN_26-PIN_28) carry D5-D7. Until SWJ_CNTL
//! releases them the debug port keeps them, whatever the fabric routes
//! there: the first rev A board read D5-D7 as 1, 0, 1 at every address
//! (JTDI and JNTRST on their pull-ups, JTDO low). JTMS and JTCK stay with the debug
//! port: they load the fabric.

use crate::regs::sys;

/// Give JTDI, JTDO and JNTRST to the fabric.
pub fn release_data_pins() {
    sys::SWJ_CNTL.modify(0, sys::SWJ_JTDI | sys::SWJ_JTDO | sys::SWJ_NJTRST);
}
