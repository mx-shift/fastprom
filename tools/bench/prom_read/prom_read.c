// Reads a 512x8 bipolar PROM, or a FastPROM in its place, from an Arduino
// Uno (ATmega328P, 16 MHz): the 5 V host a real PROM sits in. Every address
// twice, a hex dump and the CRC-32 (zlib's, as the update page shows for
// each switch position), and a check that the data pins let go with the
// chip deselected.
//
// Wiring, DIP pin to Uno pin (the 512x8 pinout, tools/partdb.yaml):
//
//   DIP  signal  Uno  port      DIP  signal  Uno  port
//    1   A0      D2   PD2        11  D4      A4   PC4
//    2   A1      D3   PD3        12  D5      A5   PC5
//    3   A2      D4   PD4        13  D6      D11  PB3
//    4   A3      D5   PD5        14  D7      D12  PB4
//    5   A4      D6   PD6        15  /CE     D13  PB5
//    6   D0      A0   PC0        16  A5      D7   PD7
//    7   D1      A1   PC1        17  A6      D8   PB0
//    8   D2      A2   PC2        18  A7      D9   PB1
//    9   D3      A3   PC3        19  A8      D10  PB2
//   10   GND     GND             20  VCC     5V
//
// The 256x8 is the same frame with pin 16 a second enable, /CE1, and A5-A7
// on pins 17-19: the same wiring, with D7 driving /CE1.
//
// Serial at 115200 baud, 8N1:
//   r  read as a 512x8        s  read as a 256x8
//   p  r with the Uno's pull-ups on the data pins (an undriven line reads 1)
//   t  512x8 deselected by /CE: the data pins must let go
//   u  256x8 deselected by /CE1 alone (/CE low): the same
//   a  for a scope: A0 toggles between addresses 0 and 1 (D0 changes in
//      the bench images), /CE low; until the next byte
//   e  for a scope: /CE toggles at address 1, D0 pulled up so it rises
//      when let go; until the next byte
// Both work for either part: a 256x8's /CE1 is held low.
// Built by build.sh; flashed with avrdude over the Uno's boot loader.

#include <avr/io.h>
#include <stdint.h>
#include <util/delay.h>

#define DEPTH 512u
#define NCE1 (1u << PD7) /* pin 16 on a 256x8 */
#define NCE (1u << PB5)
#define B_ADDR 0x07u /* PB0-PB2: A6-A8 */
#define B_DATA 0x18u /* PB3-PB4: D6-D7 */
#define C_DATA 0x3Fu /* PC0-PC5: D0-D5 */

static uint8_t image[DEPTH];
/* Reading a 256x8: pin 16 is /CE1, held low; A5-A7 move up a pin. */
static uint8_t small;
static uint16_t depth = DEPTH;

static void uart_init(void) {
  UCSR0A = 1 << U2X0;
  UBRR0 = 16; /* 115200 at 16 MHz, double speed: 2.1% */
  UCSR0B = (1 << RXEN0) | (1 << TXEN0);
  UCSR0C = (1 << UCSZ01) | (1 << UCSZ00);
}

static void put(char c) {
  while (!(UCSR0A & (1 << UDRE0))) {
  }
  UDR0 = c;
}

static void puts_(const char *s) {
  while (*s) put(*s++);
}

static void hex(uint32_t v, uint8_t digits) {
  while (digits--) put("0123456789ABCDEF"[(v >> (4 * digits)) & 0xF]);
}

static void dec(uint16_t v) {
  char b[6];
  uint8_t n = 0;
  do b[n++] = '0' + v % 10; while (v /= 10);
  while (n) put(b[--n]);
}

static void set_address(uint16_t a) {
  if (small) {
    /* A0-A4 on PD2-PD6, /CE1 (PD7) kept as it is, A5-A7 on PB0-PB2. */
    PORTD = (uint8_t)((a & 0x1F) << 2) | (PORTD & (0x03 | NCE1));
    PORTB = (PORTB & ~B_ADDR) | ((a >> 5) & B_ADDR);
  } else {
    PORTD = (uint8_t)((a & 0x3F) << 2) | (PORTD & 0x03);
    PORTB = (PORTB & ~B_ADDR) | ((a >> 6) & B_ADDR);
  }
}

static void as_part(uint8_t is_small) {
  small = is_small;
  depth = is_small ? 256u : DEPTH;
  PORTD &= ~NCE1;
}

static uint8_t read_at(uint16_t a) {
  set_address(a);
  _delay_us(10); /* far beyond any PROM's access time */
  return (PINC & C_DATA) | ((PINB & B_DATA) << 3);
}

/* Data pins as inputs, with or without the pull-ups. */
static void data_pullups(uint8_t on) {
  if (on) {
    PORTC |= C_DATA;
    PORTB |= B_DATA;
  } else {
    PORTC &= ~C_DATA;
    PORTB &= ~B_DATA;
  }
  _delay_us(10);
}

static uint32_t crc32(const uint8_t *p, uint16_t n) {
  uint32_t c = 0xFFFFFFFFu;
  while (n--) {
    c ^= *p++;
    for (uint8_t k = 0; k < 8; k++) c = (c >> 1) ^ (0xEDB88320u & -(c & 1));
  }
  return ~c;
}

/* With the pull-ups on, a data line nothing drives reads 1. */
static void read_all(uint8_t pullups) {
  data_pullups(pullups);
  PORTB &= ~NCE;
  for (uint16_t a = 0; a < depth; a++) image[a] = read_at(a);
  uint16_t differ = 0;
  for (uint16_t a = 0; a < depth; a++) {
    uint8_t again = read_at(a);
    if (again != image[a]) {
      if (differ < 8) {
        puts_("second read differs at ");
        hex(a, 3);
        puts_(": ");
        hex(image[a], 2);
        puts_(" then ");
        hex(again, 2);
        puts_("\r\n");
      }
      differ++;
    }
  }
  PORTB |= NCE;
  data_pullups(0);
  for (uint16_t a = 0; a < depth; a += 16) {
    hex(a, 3);
    put(':');
    for (uint8_t i = 0; i < 16; i++) {
      put(' ');
      hex(image[a + i], 2);
    }
    puts_("\r\n");
  }
  puts_("CRC-32 0x");
  hex(crc32(image, depth), 8);
  puts_(", reads that differ: ");
  dec(differ);
  puts_("\r\n");
}

/* Deselected, the data pins must float: the pull-ups then read 0xFF
   everywhere, even where the image holds zeros. By /CE, or on a 256x8 by
   /CE1 alone with /CE low. */
static void test_deselected(uint8_t by_ce1) {
  if (by_ce1) {
    PORTD |= NCE1;
    PORTB &= ~NCE;
  } else {
    PORTB |= NCE;
  }
  data_pullups(1);
  uint16_t driven = 0;
  for (uint16_t a = 0; a < depth; a++) {
    uint8_t v = read_at(a);
    if (v != 0xFF) {
      if (driven < 8) {
        puts_("deselected, driven at ");
        hex(a, 3);
        puts_(": ");
        hex(v, 2);
        puts_("\r\n");
      }
      driven++;
    }
  }
  data_pullups(0);
  PORTB |= NCE;
  PORTD &= ~NCE1;
  puts_(by_ce1 ? "Deselected by /CE1: " : "Deselected: ");
  dec(driven);
  puts_(" addresses with a data pin driven low (0 is right).\r\n");
}

/* A square wave for the scope, about 2.5 us a half, until a byte arrives:
   `mask` of PORTB or PORTD toggled by writing PINx. */
static void toggle(volatile uint8_t *pin, uint8_t mask) {
  while (!(UCSR0A & (1 << RXC0))) {
    *pin = mask;
    _delay_us(2);
  }
  (void)UDR0;
}

static void scope_address(void) {
  data_pullups(0);
  PORTB &= ~NCE;
  set_address(0);
  puts_("A0 toggling (DIP 1), /CE low: any key stops.\r\n");
  toggle(&PIND, 1u << PD2);
  PORTB |= NCE;
  puts_("Stopped.\r\n");
}

static void scope_enable(void) {
  data_pullups(0);
  PORTC |= 1u << PC0; /* D0: high when let go */
  set_address(1);
  PORTB |= NCE;
  puts_("/CE toggling (DIP 15) at address 1, D0 pulled up: any key stops.\r\n");
  toggle(&PINB, NCE);
  PORTB |= NCE;
  data_pullups(0);
  puts_("Stopped.\r\n");
}

int main(void) {
  /* /CE high before it becomes an output: the chip stays deselected. */
  PORTB = NCE;
  DDRB = NCE | B_ADDR;
  DDRD = 0xFC;
  DDRC = 0;
  uart_init();
  puts_("PROM reader: r 512x8, s 256x8, p 512x8 with pull-ups, t deselect by /CE, u by /CE1, a/e scope loops.\r\n");
  for (;;) {
    if (!(UCSR0A & (1 << RXC0))) continue;
    switch (UDR0) {
      case 'r': as_part(0); read_all(0); break;
      case 's': as_part(1); read_all(0); break;
      case 'p': as_part(0); read_all(1); break;
      case 't': as_part(0); test_deselected(0); break;
      case 'u': as_part(1); test_deselected(1); break;
      case 'a': as_part(0); scope_address(); break;
      case 'e': as_part(0); scope_enable(); break;
    }
  }
}
