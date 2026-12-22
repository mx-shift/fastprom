#!/bin/sh
# Builds prom_read.hex for an Arduino Uno, in a Debian container with
# avr-gcc. Flash it over the Uno's boot loader:
#   avrdude -p m328p -c arduino -P /dev/ttyACM0 -b 115200 -U flash:w:prom_read.hex:i
set -eu
cd "$(dirname "$0")"
out=${1:-../../../build/prom_read}
mkdir -p "$out"
podman run --rm --security-opt label=disable -v "$PWD:/src:ro" -v "$(realpath "$out"):/out" \
  docker.io/library/debian:trixie-slim sh -c '
    apt-get -qq update >/dev/null && apt-get -qq install -y gcc-avr avr-libc binutils-avr >/dev/null
    avr-gcc -mmcu=atmega328p -DF_CPU=16000000UL -Os -std=c11 -Wall -Wextra -Werror \
      -o /out/prom_read.elf /src/prom_read.c
    avr-objcopy -O ihex -R .eeprom /out/prom_read.elf /out/prom_read.hex
    avr-size /out/prom_read.elf'
