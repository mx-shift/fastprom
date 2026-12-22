/**
 * What [`connect`] found.
 */
export class Connected {
    static __wrap(ptr) {
        const obj = Object.create(Connected.prototype);
        obj.__wbg_ptr = ptr;
        ConnectedFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        ConnectedFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_connected_free(ptr, 0);
    }
    /**
     * `INFO`, as JSON (`fastprom_host::info::DeviceInfo`).
     * @returns {string}
     */
    get info() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.connected_info(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * The image table read back, if `INFO` said it is valid.
     * @returns {Uint8Array | undefined}
     */
    get table() {
        const ret = wasm.connected_table(this.__wbg_ptr);
        let v1;
        if (ret[0] !== 0) {
            v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
            wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        }
        return v1;
    }
}
if (Symbol.dispose) Connected.prototype[Symbol.dispose] = Connected.prototype.free;

/**
 * The simulated board (`fastprom_host::sim`), for `web/js/sim-usb.js`.
 */
export class Sim {
    static __wrap(ptr) {
        const obj = Object.create(Sim.prototype);
        obj.__wbg_ptr = ptr;
        SimFinalization.register(obj, obj.__wbg_ptr, obj);
        return obj;
    }
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        SimFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_sim_free(ptr, 0);
    }
    /**
     * @returns {number}
     */
    get bcdDevice() {
        const ret = wasm.sim_bcdDevice(this.__wbg_ptr);
        return ret;
    }
    /**
     * A board never provisioned: blank flash and option bytes, unpowered.
     *
     * # Errors
     *
     * An `Error` for a revision, part or organisation that is not one.
     * @param {string} board_rev
     * @param {string} part
     * @param {number} depth
     * @param {number} width
     * @returns {Sim}
     */
    static blank(board_rev, part, depth, width) {
        const val3 = +depth;
        const val4 = +width;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(board_rev, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.sim_blank(ptr0, len0, ptr1, len1, val3, val4);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        return Sim.__wrap(ret[0]);
    }
    /**
     * # Errors
     *
     * A `NetworkError` off the bus, a `UsbError` `timeout` when there is
     * nothing to send.
     * @param {number} len
     * @returns {Uint8Array}
     */
    bulkIn(len) {
        const ret = wasm.sim_bulkIn(this.__wbg_ptr, len);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * # Errors
     *
     * A `NetworkError` off the bus, a `UsbError` `timeout` while a
     * response is unread.
     * @param {Uint8Array | number[]} data
     */
    bulkOut(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.sim_bulkOut(this.__wbg_ptr, ptr0, len0);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    completeReboot() {
        wasm.sim_completeReboot(this.__wbg_ptr);
    }
    /**
     * The configuration descriptor the firmware sends now.
     * @returns {Uint8Array}
     */
    configurationDescriptor() {
        const ret = wasm.sim_configurationDescriptor(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * @returns {boolean}
     */
    get connected() {
        const ret = wasm.sim_connected(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * Lose power at the `ops`-th flash operation from now.
     * @param {number} ops
     */
    cutPowerAfter(ops) {
        wasm.sim_cutPowerAfter(this.__wbg_ptr, ops);
    }
    /**
     * The device descriptor the firmware sends now (fastprom-usb's).
     * @returns {Uint8Array}
     */
    deviceDescriptor() {
        const ret = wasm.sim_deviceDescriptor(this.__wbg_ptr);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * A fault on the UART wire: `"corrupt"` (a byte from the host) or
     * `"drop"` (a byte from the board), `after` bytes from now.
     *
     * # Errors
     *
     * An `Error` for another kind.
     * @param {string} kind
     * @param {number} after
     */
    injectFault(kind, after) {
        const val2 = +after;
        const ptr0 = passStringToWasm0(kind, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.sim_injectFault(this.__wbg_ptr, ptr0, len0, val2);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * A board as provisioned over the UART, for `board_rev` and `part`,
     * with an application at `major.minor.patch`; powered on.
     *
     * # Errors
     *
     * An `Error` for a revision, part or organisation that is not one.
     * @param {string} board_rev
     * @param {string} part
     * @param {number} depth
     * @param {number} width
     * @param {number} major
     * @param {number} minor
     * @param {number} patch
     */
    constructor(board_rev, part, depth, width, major, minor, patch) {
        const val3 = +depth;
        const val4 = +width;
        const val5 = +major;
        const val6 = +minor;
        const val7 = +patch;
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(board_rev, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.sim_new(ptr0, len0, ptr1, len1, val3, val4, val5, val6, val7);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        SimFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    powerOff() {
        wasm.sim_powerOff(this.__wbg_ptr);
    }
    powerOn() {
        wasm.sim_powerOn(this.__wbg_ptr);
    }
    /**
     * @returns {boolean}
     */
    get rebootPending() {
        const ret = wasm.sim_rebootPending(this.__wbg_ptr);
        return ret !== 0;
    }
    /**
     * The update interface's reset request.
     *
     * # Errors
     *
     * A `NetworkError` off the bus.
     */
    reset() {
        const ret = wasm.sim_reset(this.__wbg_ptr);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * `ms` of quiet on the UART.
     * @param {number} ms
     */
    serialIdle(ms) {
        wasm.sim_serialIdle(this.__wbg_ptr, ms);
    }
    /**
     * Up to `max` bytes the board sent on the UART.
     * @param {number} max
     * @returns {Uint8Array}
     */
    serialRead(max) {
        const ret = wasm.sim_serialRead(this.__wbg_ptr, max);
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * The host sends `data` on the UART.
     * @param {Uint8Array | number[]} data
     */
    serialWrite(data) {
        const ptr0 = passArray8ToWasm0(data, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        wasm.sim_serialWrite(this.__wbg_ptr, ptr0, len0);
    }
    /**
     * @returns {string}
     */
    get serial() {
        let deferred1_0;
        let deferred1_1;
        try {
            const ret = wasm.sim_serial(this.__wbg_ptr);
            deferred1_0 = ret[0];
            deferred1_1 = ret[1];
            return getStringFromWasm0(ret[0], ret[1]);
        } finally {
            wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
        }
    }
    /**
     * BOOT0 bridged to 3.3 V (read at the next reset).
     * @param {boolean} high
     */
    setBoot0(high) {
        wasm.sim_setBoot0(this.__wbg_ptr, high);
    }
    /**
     * The device ID the chip's boot loader reports.
     * @param {number} id
     */
    setDeviceId(id) {
        wasm.sim_setDeviceId(this.__wbg_ptr, id);
    }
    /**
     * The switch, read at the next boot.
     * @param {number} position
     */
    setSwitch(position) {
        wasm.sim_setSwitch(this.__wbg_ptr, position);
    }
    /**
     * `fastprom_host::sim::SimStatus` as JSON.
     *
     * # Errors
     *
     * Only if serialising fails.
     * @returns {string}
     */
    status() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.sim_status(this.__wbg_ptr);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
}
if (Symbol.dispose) Sim.prototype[Symbol.dispose] = Sim.prototype.free;

/**
 * The page's image-table plan: a ROM file, a kept image or nothing per
 * switch position.
 */
export class TableBuilder {
    __destroy_into_raw() {
        const ptr = this.__wbg_ptr;
        this.__wbg_ptr = 0;
        TableBuilderFinalization.unregister(this);
        return ptr;
    }
    free() {
        const ptr = this.__destroy_into_raw();
        wasm.__wbg_tablebuilder_free(ptr, 0);
    }
    /**
     * The table's bytes.
     *
     * # Errors
     *
     * An `Error` for no image at all, or a table the firmware would refuse.
     * @returns {Uint8Array}
     */
    build() {
        const ret = wasm.tablebuilder_build(this.__wbg_ptr);
        if (ret[3]) {
            throw takeFromExternrefTable0(ret[2]);
        }
        var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
        wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
        return v1;
    }
    /**
     * For a part of `depth` words of `width` bits.
     *
     * # Errors
     *
     * An `Error` for an organisation the table cannot hold.
     * @param {string} part
     * @param {number} depth
     * @param {number} width
     */
    constructor(part, depth, width) {
        const val2 = +depth;
        const val3 = +width;
        const ptr0 = passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.tablebuilder_new(ptr0, len0, val2, val3);
        if (ret[2]) {
            throw takeFromExternrefTable0(ret[1]);
        }
        this.__wbg_ptr = ret[0];
        TableBuilderFinalization.register(this, this.__wbg_ptr, this);
        return this;
    }
    /**
     * Position `position` holds nothing.
     *
     * # Errors
     *
     * For a position that is not 0 to 3.
     * @param {number} position
     */
    setEmpty(position) {
        const ret = wasm.tablebuilder_setEmpty(this.__wbg_ptr, position);
        if (ret[1]) {
            throw takeFromExternrefTable0(ret[0]);
        }
    }
    /**
     * Position `position` gets a ROM file; its summary as JSON.
     *
     * # Errors
     *
     * An `Error` saying what is wrong with the file.
     * @param {number} position
     * @param {string} name
     * @param {Uint8Array | number[]} bytes
     * @returns {string}
     */
    setFile(position, name, bytes) {
        let deferred5_0;
        let deferred5_1;
        try {
            const val3 = +position;
            let ptr0, len0, ptr1, len1;
            try {
                ptr0 = passStringToWasm0(name, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
                len0 = WASM_VECTOR_LEN;
                ptr1 = passArray8ToWasm0(bytes, wasm.__wbindgen_malloc);
                len1 = WASM_VECTOR_LEN;
            } catch (e) {
                if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
                if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
                throw e;
            }
            const ret = wasm.tablebuilder_setFile(this.__wbg_ptr, val3, ptr0, len0, ptr1, len1);
            var ptr4 = ret[0];
            var len4 = ret[1];
            if (ret[3]) {
                ptr4 = 0; len4 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred5_0 = ptr4;
            deferred5_1 = len4;
            return getStringFromWasm0(ptr4, len4);
        } finally {
            wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
        }
    }
    /**
     * Position `position` keeps image `index` of the table read from the
     * device.
     *
     * # Errors
     *
     * An `Error` for a table of another organisation, or no such image.
     * @param {number} position
     * @param {Uint8Array | number[]} table
     * @param {number} index
     * @returns {string}
     */
    setKeep(position, table, index) {
        let deferred5_0;
        let deferred5_1;
        try {
            const val2 = +position;
            const val3 = +index;
            const ptr0 = passArray8ToWasm0(table, wasm.__wbindgen_malloc);
            const len0 = WASM_VECTOR_LEN;
            const ret = wasm.tablebuilder_setKeep(this.__wbg_ptr, val2, ptr0, len0, val3);
            var ptr4 = ret[0];
            var len4 = ret[1];
            if (ret[3]) {
                ptr4 = 0; len4 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred5_0 = ptr4;
            deferred5_1 = len4;
            return getStringFromWasm0(ptr4, len4);
        } finally {
            wasm.__wbindgen_free(deferred5_0, deferred5_1, 1);
        }
    }
    /**
     * The table that would be written, as JSON: count, and each image.
     *
     * # Errors
     *
     * Only if serialising fails.
     * @returns {string}
     */
    summary() {
        let deferred2_0;
        let deferred2_1;
        try {
            const ret = wasm.tablebuilder_summary(this.__wbg_ptr);
            var ptr1 = ret[0];
            var len1 = ret[1];
            if (ret[3]) {
                ptr1 = 0; len1 = 0;
                throw takeFromExternrefTable0(ret[2]);
            }
            deferred2_0 = ptr1;
            deferred2_1 = len1;
            return getStringFromWasm0(ptr1, len1);
        } finally {
            wasm.__wbindgen_free(deferred2_0, deferred2_1, 1);
        }
    }
}
if (Symbol.dispose) TableBuilder.prototype[Symbol.dispose] = TableBuilder.prototype.free;

/**
 * The part the board reports, as JSON `{"part", "source"}` (its fabric
 * manifest's, or its image table's when the manifest is missing), or
 * `null`. `known_json` as for [`plan_update`].
 *
 * # Errors
 *
 * An `Error` for input that does not parse.
 * @param {string} info_json
 * @param {string} known_json
 * @returns {string}
 */
export function boardPart(info_json, known_json) {
    let deferred4_0;
    let deferred4_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(info_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(known_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.boardPart(ptr0, len0, ptr1, len1);
        var ptr3 = ret[0];
        var len3 = ret[1];
        if (ret[3]) {
            ptr3 = 0; len3 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred4_0 = ptr3;
        deferred4_1 = len3;
        return getStringFromWasm0(ptr3, len3);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Check the bundle's firmware file against its manifest; its header's
 * version.
 *
 * # Errors
 *
 * An `Error` saying what does not hold.
 * @param {string} bundle_json
 * @param {Uint8Array | number[]} file
 * @returns {string}
 */
export function checkFirmware(bundle_json, file) {
    let deferred4_0;
    let deferred4_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(bundle_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passArray8ToWasm0(file, wasm.__wbindgen_malloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.checkFirmware(ptr0, len0, ptr1, len1);
        var ptr3 = ret[0];
        var len3 = ret[1];
        if (ret[3]) {
            ptr3 = 0; len3 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred4_0 = ptr3;
        deferred4_1 = len3;
        return getStringFromWasm0(ptr3, len3);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * Reset the interface, `INFO`, and read the image table.
 *
 * # Errors
 *
 * A `Gone`, `Refused` or `Error`.
 * @param {any} link
 * @returns {Promise<Connected>}
 */
export function connect(link) {
    const ret = wasm.connect(link);
    return ret;
}

/**
 * `REBOOT` into DFU mode.
 *
 * # Errors
 *
 * A `Refused` or `Error`.
 * @param {any} link
 * @returns {Promise<void>}
 */
export function enterDfu(link) {
    const ret = wasm.enterDfu(link);
    return ret;
}

/**
 * A firmware's configuration descriptor as it sends it: the DFU stage's
 * (`dfu`) or the application's. For the page's tests of how it finds the
 * update interface.
 * @param {boolean} dfu
 * @returns {Uint8Array}
 */
export function firmwareConfiguration(dfu) {
    const ret = wasm.firmwareConfiguration(dfu);
    var v1 = getArrayU8FromWasm0(ret[0], ret[1]).slice();
    wasm.__wbindgen_free(ret[0], ret[1] * 1, 1);
    return v1;
}

/**
 * `LOAD`.
 *
 * # Errors
 *
 * A `Gone`, `Refused` or `Error`.
 * @param {any} link
 * @returns {Promise<void>}
 */
export function load(link) {
    const ret = wasm.load(link);
    return ret;
}

/**
 * The bundle's manifest, checked, as JSON.
 *
 * # Errors
 *
 * An `Error` for a manifest this page does not read.
 * @param {string} json
 * @returns {string}
 */
export function parseBundle(json) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passStringToWasm0(json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.parseBundle(ptr0, len0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * What the bundle offers this device (`fastprom_host::bundle::UpdatePlan`
 * as JSON). `part` overrides the part the device reports; `known_json` is
 * the page's part keys (`parts.json`'s), a JSON array.
 *
 * # Errors
 *
 * An `Error` for input that does not parse.
 * @param {string} bundle_json
 * @param {string} info_json
 * @param {string | null | undefined} part
 * @param {string} known_json
 * @returns {string}
 */
export function planUpdate(bundle_json, info_json, part, known_json) {
    let deferred6_0;
    let deferred6_1;
    try {
        let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3;
        try {
            ptr0 = passStringToWasm0(bundle_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = passStringToWasm0(info_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
            ptr2 = isLikeNone(part) ? 0 : passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len2 = WASM_VECTOR_LEN;
            ptr3 = passStringToWasm0(known_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len3 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 1, 1); }
            if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.planUpdate(ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3);
        var ptr5 = ret[0];
        var len5 = ret[1];
        if (ret[3]) {
            ptr5 = 0; len5 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred6_0 = ptr5;
        deferred6_1 = len5;
        return getStringFromWasm0(ptr5, len5);
    } finally {
        wasm.__wbindgen_free(deferred6_0, deferred6_1, 1);
    }
}

/**
 * `REBOOT` into the application.
 *
 * # Errors
 *
 * A `Refused` or `Error`.
 * @param {any} link
 * @returns {Promise<void>}
 */
export function rebootApplication(link) {
    const ret = wasm.rebootApplication(link);
    return ret;
}

/**
 * Recover the board on `link`'s serial port from the bundle's files:
 * `loader`, `dfu` and `options` always; `part`'s fabric (`fabric`,
 * `page`) and the firmware (`app`) when `part` is given. Resolves the
 * report as JSON (`fastprom_host::recovery::Report`).
 *
 * # Errors
 *
 * An `Error` for files that do not check (nothing is sent then); a
 * `NoAnswer`, `WrongDevice`, `Gone` or `Error` from the board.
 * @param {any} link
 * @param {string} bundle_json
 * @param {string | null | undefined} part
 * @param {Uint8Array | number[]} loader
 * @param {Uint8Array | number[]} dfu
 * @param {Uint8Array | number[]} options
 * @param {Uint8Array | number[]} app
 * @param {Uint8Array | number[]} fabric
 * @param {Uint8Array | number[]} page
 * @param {Function} progress
 * @returns {Promise<string>}
 */
export function recover(link, bundle_json, part, loader, dfu, options, app, fabric, page, progress) {
    let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4, ptr5, len5, ptr6, len6, ptr7, len7;
    try {
        ptr0 = passStringToWasm0(bundle_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = isLikeNone(part) ? 0 : passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
        ptr2 = passArray8ToWasm0(loader, wasm.__wbindgen_malloc);
        len2 = WASM_VECTOR_LEN;
        ptr3 = passArray8ToWasm0(dfu, wasm.__wbindgen_malloc);
        len3 = WASM_VECTOR_LEN;
        ptr4 = passArray8ToWasm0(options, wasm.__wbindgen_malloc);
        len4 = WASM_VECTOR_LEN;
        ptr5 = passArray8ToWasm0(app, wasm.__wbindgen_malloc);
        len5 = WASM_VECTOR_LEN;
        ptr6 = passArray8ToWasm0(fabric, wasm.__wbindgen_malloc);
        len6 = WASM_VECTOR_LEN;
        ptr7 = passArray8ToWasm0(page, wasm.__wbindgen_malloc);
        len7 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr7) { wasm.__wbindgen_free(ptr7, len7 * 1, 1); }
        if (ptr6) { wasm.__wbindgen_free(ptr6, len6 * 1, 1); }
        if (ptr5) { wasm.__wbindgen_free(ptr5, len5 * 1, 1); }
        if (ptr4) { wasm.__wbindgen_free(ptr4, len4 * 1, 1); }
        if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 1, 1); }
        if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.recover(link, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4, ptr5, len5, ptr6, len6, ptr7, len7, progress);
    return ret;
}

/**
 * What recovery would write from the bundle for `part` (or none), as
 * JSON (`fastprom_host::recovery::RecoveryPlan`).
 *
 * # Errors
 *
 * An `Error` for a manifest this page does not read.
 * @param {string} bundle_json
 * @param {string | null} [part]
 * @returns {string}
 */
export function recoveryPlan(bundle_json, part) {
    let deferred4_0;
    let deferred4_1;
    try {
        let ptr0, len0, ptr1, len1;
        try {
            ptr0 = passStringToWasm0(bundle_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len0 = WASM_VECTOR_LEN;
            ptr1 = isLikeNone(part) ? 0 : passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            len1 = WASM_VECTOR_LEN;
        } catch (e) {
            if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
            if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
            throw e;
        }
        const ret = wasm.recoveryPlan(ptr0, len0, ptr1, len1);
        var ptr3 = ret[0];
        var len3 = ret[1];
        if (ret[3]) {
            ptr3 = 0; len3 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred4_0 = ptr3;
        deferred4_1 = len3;
        return getStringFromWasm0(ptr3, len3);
    } finally {
        wasm.__wbindgen_free(deferred4_0, deferred4_1, 1);
    }
}

/**
 * The images of a table read from a device, as JSON.
 *
 * # Errors
 *
 * An `Error` for a table the firmware would not serve.
 * @param {Uint8Array | number[]} table
 * @returns {string}
 */
export function tableImages(table) {
    let deferred3_0;
    let deferred3_1;
    try {
        const ptr0 = passArray8ToWasm0(table, wasm.__wbindgen_malloc);
        const len0 = WASM_VECTOR_LEN;
        const ret = wasm.tableImages(ptr0, len0);
        var ptr2 = ret[0];
        var len2 = ret[1];
        if (ret[3]) {
            ptr2 = 0; len2 = 0;
            throw takeFromExternrefTable0(ret[2]);
        }
        deferred3_0 = ptr2;
        deferred3_1 = len2;
        return getStringFromWasm0(ptr2, len2);
    } finally {
        wasm.__wbindgen_free(deferred3_0, deferred3_1, 1);
    }
}

/**
 * Write `part`'s fabric in DFU mode and `COMMIT` it.
 *
 * # Errors
 *
 * A `Gone`, `Refused` or `Error`.
 * @param {any} link
 * @param {string} info_json
 * @param {string} bundle_json
 * @param {string} part
 * @param {Uint8Array | number[]} bitstream
 * @param {Uint8Array | number[]} page
 * @param {Function} progress
 * @returns {Promise<void>}
 */
export function updateFabric(link, info_json, bundle_json, part, bitstream, page, progress) {
    let ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4;
    try {
        ptr0 = passStringToWasm0(info_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(bundle_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
        ptr2 = passStringToWasm0(part, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len2 = WASM_VECTOR_LEN;
        ptr3 = passArray8ToWasm0(bitstream, wasm.__wbindgen_malloc);
        len3 = WASM_VECTOR_LEN;
        ptr4 = passArray8ToWasm0(page, wasm.__wbindgen_malloc);
        len4 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr4) { wasm.__wbindgen_free(ptr4, len4 * 1, 1); }
        if (ptr3) { wasm.__wbindgen_free(ptr3, len3 * 1, 1); }
        if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.updateFabric(link, ptr0, len0, ptr1, len1, ptr2, len2, ptr3, len3, ptr4, len4, progress);
    return ret;
}

/**
 * Write the application in DFU mode and `COMMIT` it. `info_json` is the
 * DFU stage's `INFO`.
 *
 * # Errors
 *
 * A `Gone`, `Refused` or `Error`.
 * @param {any} link
 * @param {string} info_json
 * @param {string} bundle_json
 * @param {Uint8Array | number[]} file
 * @param {Function} progress
 * @returns {Promise<void>}
 */
export function updateFirmware(link, info_json, bundle_json, file, progress) {
    let ptr0, len0, ptr1, len1, ptr2, len2;
    try {
        ptr0 = passStringToWasm0(info_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len0 = WASM_VECTOR_LEN;
        ptr1 = passStringToWasm0(bundle_json, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
        len1 = WASM_VECTOR_LEN;
        ptr2 = passArray8ToWasm0(file, wasm.__wbindgen_malloc);
        len2 = WASM_VECTOR_LEN;
    } catch (e) {
        if (ptr2) { wasm.__wbindgen_free(ptr2, len2 * 1, 1); }
        if (ptr1) { wasm.__wbindgen_free(ptr1, len1 * 1, 1); }
        if (ptr0) { wasm.__wbindgen_free(ptr0, len0 * 1, 1); }
        throw e;
    }
    const ret = wasm.updateFirmware(link, ptr0, len0, ptr1, len1, ptr2, len2, progress);
    return ret;
}

/**
 * What the device enumerates as (fastprom-usb's numbers), as JSON:
 * `vid`, `pid`, `bcdDevice` for each firmware, the update interface's
 * number and its reset request's `bRequest`.
 * @returns {string}
 */
export function usbIds() {
    let deferred1_0;
    let deferred1_1;
    try {
        const ret = wasm.usbIds();
        deferred1_0 = ret[0];
        deferred1_1 = ret[1];
        return getStringFromWasm0(ret[0], ret[1]);
    } finally {
        wasm.__wbindgen_free(deferred1_0, deferred1_1, 1);
    }
}

/**
 * Write an image table and read it back (not `LOAD`).
 *
 * # Errors
 *
 * A `Gone`, `Refused` or `Error`.
 * @param {any} link
 * @param {Uint8Array | number[]} table
 * @param {Function} progress
 * @returns {Promise<void>}
 */
export function writeTable(link, table, progress) {
    const ptr0 = passArray8ToWasm0(table, wasm.__wbindgen_malloc);
    const len0 = WASM_VECTOR_LEN;
    const ret = wasm.writeTable(link, ptr0, len0, progress);
    return ret;
}
function __wbg_get_imports() {
    const import0 = {
        __proto__: null,
        __wbg_Error_208446807d0d1e30: function(arg0, arg1) {
            const ret = Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg___wbindgen_is_function_741ff2bb612836f5: function(arg0) {
            const ret = typeof(arg0) === 'function';
            return ret;
        },
        __wbg___wbindgen_is_null_c22311b1cc228e3a: function(arg0) {
            const ret = arg0 === null;
            return ret;
        },
        __wbg___wbindgen_is_undefined_be5b34249ff1fc15: function(arg0) {
            const ret = arg0 === undefined;
            return ret;
        },
        __wbg___wbindgen_string_get_7ce8eee7fd327545: function(arg0, arg1) {
            const obj = arg1;
            const ret = typeof(obj) === 'string' ? obj : undefined;
            var ptr1 = isLikeNone(ret) ? 0 : passStringToWasm0(ret, wasm.__wbindgen_malloc, wasm.__wbindgen_realloc);
            var len1 = WASM_VECTOR_LEN;
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 1, len1, true);
            getDataViewMemory0().setInt32((arg0 >>> 0) + 4 * 0, ptr1, true);
        },
        __wbg___wbindgen_throw_4c88d8bf264fd984: function(arg0, arg1) {
            throw new Error(getStringFromWasm0(arg0, arg1));
        },
        __wbg__wbg_cb_unref_09736879a3f67559: function(arg0) {
            arg0._wbg_cb_unref();
        },
        __wbg_bulkIn_5be324e2921e58dd: function(arg0, arg1) {
            const ret = arg0.bulkIn(arg1 >>> 0);
            return ret;
        },
        __wbg_bulkOut_1df538ee23b504d2: function(arg0, arg1, arg2) {
            const ret = arg0.bulkOut(getArrayU8FromWasm0(arg1, arg2));
            return ret;
        },
        __wbg_call_275b78b3b6520b92: function() { return handleError(function (arg0, arg1, arg2, arg3, arg4) {
            const ret = arg0.call(arg1, arg2, arg3, arg4);
            return ret;
        }, arguments); },
        __wbg_call_a410eb4b59ed5965: function() { return handleError(function (arg0, arg1, arg2) {
            const ret = arg0.call(arg1, arg2);
            return ret;
        }, arguments); },
        __wbg_connected_new: function(arg0) {
            const ret = Connected.__wrap(arg0);
            return ret;
        },
        __wbg_discard_68c95948803b8412: function(arg0) {
            const ret = arg0.discard();
            return ret;
        },
        __wbg_get_2080c49015e35254: function() { return handleError(function (arg0, arg1) {
            const ret = Reflect.get(arg0, arg1);
            return ret;
        }, arguments); },
        __wbg_instanceof_Uint8Array_d7aeb0dcb3108fea: function(arg0) {
            let result;
            try {
                result = arg0 instanceof Uint8Array;
            } catch (_) {
                result = false;
            }
            const ret = result;
            return ret;
        },
        __wbg_length_186163212ffe79c3: function(arg0) {
            const ret = arg0.length;
            return ret;
        },
        __wbg_new_787b9fb330d55d78: function(arg0, arg1) {
            const ret = new Error(getStringFromWasm0(arg0, arg1));
            return ret;
        },
        __wbg_new_typed_e09da9dae6ee5935: function(arg0, arg1) {
            try {
                var state0 = {a: arg0, b: arg1};
                var cb0 = (arg0, arg1) => {
                    const a = state0.a;
                    state0.a = 0;
                    try {
                        return wasm_bindgen_a0105adc92475806___convert__closures_____invoke___js_sys_3aa434bd356a4a0e___Function_fn_wasm_bindgen_a0105adc92475806___JsValue_____wasm_bindgen_a0105adc92475806___sys__Undefined___js_sys_3aa434bd356a4a0e___Function_fn_wasm_bindgen_a0105adc92475806___JsValue_____wasm_bindgen_a0105adc92475806___sys__Undefined_______true_(a, state0.b, arg0, arg1);
                    } finally {
                        state0.a = a;
                    }
                };
                const ret = new Promise(cb0);
                return ret;
            } finally {
                state0.a = 0;
            }
        },
        __wbg_prototypesetcall_13162965d1fe7aa3: function(arg0, arg1, arg2) {
            Uint8Array.prototype.set.call(getArrayU8FromWasm0(arg0, arg1), arg2);
        },
        __wbg_queueMicrotask_1e8503a8a690f0a3: function(arg0) {
            const ret = arg0.queueMicrotask;
            return ret;
        },
        __wbg_queueMicrotask_4a1a4d8dd332373b: function(arg0) {
            queueMicrotask(arg0);
        },
        __wbg_read_115f743d0a4c23ae: function(arg0, arg1, arg2) {
            const ret = arg0.read(arg1 >>> 0, arg2 >>> 0);
            return ret;
        },
        __wbg_reset_5f25b1e4cc5b64ba: function(arg0, arg1) {
            const ret = arg0.reset(arg1);
            return ret;
        },
        __wbg_resolve_dbf78ab4942478b0: function(arg0) {
            const ret = Promise.resolve(arg0);
            return ret;
        },
        __wbg_set_name_822e3903f3184979: function(arg0, arg1, arg2) {
            arg0.name = getStringFromWasm0(arg1, arg2);
        },
        __wbg_sleep_0ed838f48d7619db: function(arg0, arg1) {
            const ret = arg0.sleep(arg1 >>> 0);
            return ret;
        },
        __wbg_static_accessor_GLOBAL_THIS_003ee833af9699fc: function() {
            const ret = typeof globalThis === 'undefined' ? undefined : globalThis;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_GLOBAL_e4293fb22cbe77da: function() {
            const ret = typeof global === 'undefined' ? undefined : global;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_SELF_53bb20457401453d: function() {
            const ret = typeof self === 'undefined' ? undefined : self;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_static_accessor_WINDOW_b5e0810bfecb7feb: function() {
            const ret = typeof window === 'undefined' ? undefined : window;
            return isLikeNone(ret) ? 0 : addToExternrefTable0(ret);
        },
        __wbg_then_656f253a5dd7d8ea: function(arg0, arg1, arg2) {
            const ret = arg0.then(arg1, arg2);
            return ret;
        },
        __wbg_then_e3f7f2d365708be8: function(arg0, arg1) {
            const ret = arg0.then(arg1);
            return ret;
        },
        __wbg_write_eaa10b7feb14f159: function(arg0, arg1, arg2) {
            const ret = arg0.write(getArrayU8FromWasm0(arg1, arg2));
            return ret;
        },
        __wbindgen_generic_0000000000000001: function(arg0, arg1) {
            // Cast intrinsic for `Closure(Closure { owned: true, function: Function { arguments: [Externref], shim_idx: 139, ret: Result(Unit), inner_ret: Some(Result(Unit)) }, mutable: true }) -> Externref`.
            const ret = makeMutClosure(arg0, arg1, wasm_bindgen_a0105adc92475806___convert__closures_____invoke___wasm_bindgen_a0105adc92475806___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a0105adc92475806___JsError___true_);
            return ret;
        },
        __wbindgen_generic_0000000000000002: function(arg0) {
            // Cast intrinsic for `F64 -> Externref`.
            const ret = arg0;
            return ret;
        },
        __wbindgen_generic_0000000000000003: function(arg0, arg1) {
            // Cast intrinsic for `Ref(String) -> Externref`.
            const ret = getStringFromWasm0(arg0, arg1);
            return ret;
        },
        __wbindgen_init_externref_table: function() {
            const table = wasm.__wbindgen_externrefs;
            table.set(0, undefined);
            table.set(1024, undefined);
            table.set(1025, null);
            table.set(1026, true);
            table.set(1027, false);
        },
    };
    return {
        __proto__: null,
        "./fastprom_web_bg.js": import0,
    };
}

function wasm_bindgen_a0105adc92475806___convert__closures_____invoke___wasm_bindgen_a0105adc92475806___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a0105adc92475806___JsError___true_(arg0, arg1, arg2) {
    const ret = wasm.wasm_bindgen_a0105adc92475806___convert__closures_____invoke___wasm_bindgen_a0105adc92475806___JsValue__core_37ee0ce0c4cd57d5___result__Result_____wasm_bindgen_a0105adc92475806___JsError___true_(arg0, arg1, arg2);
    if (ret[1]) {
        throw takeFromExternrefTable0(ret[0]);
    }
}

function wasm_bindgen_a0105adc92475806___convert__closures_____invoke___js_sys_3aa434bd356a4a0e___Function_fn_wasm_bindgen_a0105adc92475806___JsValue_____wasm_bindgen_a0105adc92475806___sys__Undefined___js_sys_3aa434bd356a4a0e___Function_fn_wasm_bindgen_a0105adc92475806___JsValue_____wasm_bindgen_a0105adc92475806___sys__Undefined_______true_(arg0, arg1, arg2, arg3) {
    wasm.wasm_bindgen_a0105adc92475806___convert__closures_____invoke___js_sys_3aa434bd356a4a0e___Function_fn_wasm_bindgen_a0105adc92475806___JsValue_____wasm_bindgen_a0105adc92475806___sys__Undefined___js_sys_3aa434bd356a4a0e___Function_fn_wasm_bindgen_a0105adc92475806___JsValue_____wasm_bindgen_a0105adc92475806___sys__Undefined_______true_(arg0, arg1, arg2, arg3);
}

const ConnectedFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_connected_free(ptr, 1));
const SimFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_sim_free(ptr, 1));
const TableBuilderFinalization = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(ptr => wasm.__wbg_tablebuilder_free(ptr, 1));

function addToExternrefTable0(obj) {
    const idx = wasm.__externref_table_alloc();
    wasm.__wbindgen_externrefs.set(idx, obj);
    return idx;
}

const CLOSURE_DTORS = (typeof FinalizationRegistry === 'undefined')
    ? { register: () => {}, unregister: () => {} }
    : new FinalizationRegistry(state => wasm.__wbindgen_destroy_closure(state.a, state.b));

function getArrayU8FromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return getUint8ArrayMemory0().subarray(ptr / 1, ptr / 1 + len);
}

let cachedDataViewMemory0 = null;
function getDataViewMemory0() {
    if (cachedDataViewMemory0 === null || cachedDataViewMemory0.buffer.detached === true || (cachedDataViewMemory0.buffer.detached === undefined && cachedDataViewMemory0.buffer !== wasm.memory.buffer)) {
        cachedDataViewMemory0 = new DataView(wasm.memory.buffer);
    }
    return cachedDataViewMemory0;
}

function getStringFromWasm0(ptr, len) {
    ptr = ptr >>> 0;
    return decodeText(getUint8ArrayMemory0().subarray(ptr, ptr + len));
}

let cachedUint8ArrayMemory0 = null;
function getUint8ArrayMemory0() {
    if (cachedUint8ArrayMemory0 === null || cachedUint8ArrayMemory0.byteLength === 0) {
        cachedUint8ArrayMemory0 = new Uint8Array(wasm.memory.buffer);
    }
    return cachedUint8ArrayMemory0;
}

function handleError(f, args) {
    try {
        return f.apply(this, args);
    } catch (e) {
        const idx = addToExternrefTable0(e);
        wasm.__wbindgen_exn_store(idx);
    }
}

function isLikeNone(x) {
    return x === undefined || x === null;
}

function makeMutClosure(arg0, arg1, f) {
    const state = { a: arg0, b: arg1, cnt: 1 };
    const real = (...args) => {

        // First up with a closure we increment the internal reference
        // count. This ensures that the Rust closure environment won't
        // be deallocated while we're invoking it.
        state.cnt++;
        const a = state.a;
        state.a = 0;
        try {
            return f(a, state.b, ...args);
        } finally {
            state.a = a;
            real._wbg_cb_unref();
        }
    };
    real._wbg_cb_unref = () => {
        if (--state.cnt === 0) {
            wasm.__wbindgen_destroy_closure(state.a, state.b);
            state.a = 0;
            CLOSURE_DTORS.unregister(state);
        }
    };
    CLOSURE_DTORS.register(real, state, state);
    return real;
}

function passArray8ToWasm0(arg, malloc) {
    const ptr = malloc(arg.length * 1, 1) >>> 0;
    getUint8ArrayMemory0().set(arg, ptr / 1);
    WASM_VECTOR_LEN = arg.length;
    return ptr;
}

function passStringToWasm0(arg, malloc, realloc) {
    if (realloc === undefined) {
        const buf = cachedTextEncoder.encode(arg);
        const ptr = malloc(buf.length, 1) >>> 0;
        getUint8ArrayMemory0().subarray(ptr, ptr + buf.length).set(buf);
        WASM_VECTOR_LEN = buf.length;
        return ptr;
    }

    let len = arg.length;
    let ptr = malloc(len, 1) >>> 0;

    const mem = getUint8ArrayMemory0();

    let offset = 0;

    for (; offset < len; offset++) {
        const code = arg.charCodeAt(offset);
        if (code > 0x7F) break;
        mem[ptr + offset] = code;
    }
    if (offset !== len) {
        if (offset !== 0) {
            arg = arg.slice(offset);
        }
        ptr = realloc(ptr, len, len = offset + arg.length * 3, 1) >>> 0;
        const view = getUint8ArrayMemory0().subarray(ptr + offset, ptr + len);
        const ret = cachedTextEncoder.encodeInto(arg, view);

        offset += ret.written;
        ptr = realloc(ptr, len, offset, 1) >>> 0;
    }

    WASM_VECTOR_LEN = offset;
    return ptr;
}

function takeFromExternrefTable0(idx) {
    const value = wasm.__wbindgen_externrefs.get(idx);
    wasm.__externref_table_dealloc(idx);
    return value;
}

let cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
cachedTextDecoder.decode();
const MAX_SAFARI_DECODE_BYTES = 2146435072;
let numBytesDecoded = 0;
function decodeText(bytes) {
    numBytesDecoded += bytes.length;
    if (numBytesDecoded >= MAX_SAFARI_DECODE_BYTES) {
        cachedTextDecoder = new TextDecoder('utf-8', { ignoreBOM: true });
        cachedTextDecoder.decode();
        numBytesDecoded = bytes.length;
    }
    return cachedTextDecoder.decode(bytes);
}

const cachedTextEncoder = new TextEncoder();

if (!('encodeInto' in cachedTextEncoder)) {
    cachedTextEncoder.encodeInto = function (arg, view) {
        const buf = cachedTextEncoder.encode(arg);
        view.set(buf);
        return {
            read: arg.length,
            written: buf.length
        };
    };
}

let WASM_VECTOR_LEN = 0;

let wasmModule, wasmInstance, wasm;
function __wbg_finalize_init(instance, module) {
    wasmInstance = instance;
    wasm = instance.exports;
    wasmModule = module;
    cachedDataViewMemory0 = null;
    cachedUint8ArrayMemory0 = null;
    wasm.__wbindgen_start();
    return wasm;
}

async function __wbg_load(module, imports) {
    if (typeof Response === 'function' && module instanceof Response) {
        if (!module.ok) {
            throw new Error(`failed to fetch Wasm: ${module.status} ${module.statusText} fetching '${module.url}'`);
        }

        if (typeof WebAssembly.instantiateStreaming === 'function') {
            try {
                return await WebAssembly.instantiateStreaming(module, imports);
            } catch (e) {
                const validResponse = expectedResponseType(module.type);

                if (validResponse && module.headers.get('Content-Type') !== 'application/wasm') {
                    console.warn("`WebAssembly.instantiateStreaming` failed because your server does not serve Wasm with `application/wasm` MIME type. Falling back to `WebAssembly.instantiate` which is slower. Original error:\n", e);

                } else { throw e; }
            }
        }

        const bytes = await module.arrayBuffer();
        return await WebAssembly.instantiate(bytes, imports);
    } else {
        const instance = await WebAssembly.instantiate(module, imports);

        if (instance instanceof WebAssembly.Instance) {
            return { instance, module };
        } else {
            return instance;
        }
    }

    function expectedResponseType(type) {
        switch (type) {
            case 'basic': case 'cors': case 'default': return true;
        }
        return false;
    }
}

function initSync(module) {
    if (wasm !== undefined) return wasm;


    if (module !== undefined) {
        if (Object.getPrototypeOf(module) === Object.prototype) {
            ({module} = module)
        } else {
            console.warn('using deprecated parameters for `initSync()`; pass a single object instead')
        }
    }

    const imports = __wbg_get_imports();
    if (!(module instanceof WebAssembly.Module)) {
        module = new WebAssembly.Module(module);
    }
    const instance = new WebAssembly.Instance(module, imports);
    return __wbg_finalize_init(instance, module);
}

let __wbg_init_promise;
async function __wbg_init(module_or_path) {
    if (wasm !== undefined) return wasm;
    if (__wbg_init_promise === undefined) {
        __wbg_init_promise = __wbg_init_once(module_or_path);
        __wbg_init_promise.catch(() => { __wbg_init_promise = undefined; });
    }
    return __wbg_init_promise;
}

async function __wbg_init_once(module_or_path) {

    if (module_or_path !== undefined) {
        if (Object.getPrototypeOf(module_or_path) === Object.prototype) {
            ({module_or_path} = module_or_path)
        } else {
            console.warn('using deprecated parameters for the initialization function; pass a single object instead')
        }
    }

    if (module_or_path === undefined) {
        module_or_path = new URL('fastprom_web_bg.wasm', import.meta.url);
    }
    const imports = __wbg_get_imports();

    if (typeof module_or_path === 'string' || (typeof Request === 'function' && module_or_path instanceof Request) || (typeof URL === 'function' && module_or_path instanceof URL)) {
        module_or_path = fetch(module_or_path);
    }

    const { instance, module } = await __wbg_load(await module_or_path, imports);

    return __wbg_finalize_init(instance, module);
}

export { initSync, __wbg_init as default };
