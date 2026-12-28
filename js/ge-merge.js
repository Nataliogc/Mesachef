/**
 * MesaChef · Grandes Eventos · Guardado seguro de la ficha del participante
 * ─────────────────────────────────────────────────────────────────────────────
 * Un cobro de Redsys puede entrar mientras la ficha está abierta. Al guardar se
 * aplican solo los cambios hechos en pantalla sobre lo que hay en ese momento en
 * la base de datos, sin borrar lo que haya escrito el servidor.
 */
(function (root) {
    'use strict';

    const PAID_STATES = ['pagado', 'fianza_cobrada', 'pago_parcial', 'garantizado'];
    const FIELDS = ['paygoldRef', 'paygoldStatus', 'paygoldLink', 'cardLast4', 'cardExpiry', 'cardBrand'];
    const amountOf = p => parseFloat(p && p.amount) || 0;
    const sum = list => Math.round(list.reduce((a, p) => a + amountOf(p), 0) * 100) / 100;
    const text = v => (v === undefined || v === null) ? '' : String(v);

    // Texto idéntico para dos pagos con los mismos datos, sin importar el orden de los campos
    function payKey(value) {
        if (Array.isArray(value)) return '[' + value.map(payKey).join(',') + ']';
        if (value && typeof value === 'object')
            return '{' + Object.keys(value).sort().map(k => k + ':' + payKey(value[k])).join(',') + '}';
        return JSON.stringify(value === undefined ? null : value);
    }

    function difference(list, minusKeys) {
        const left = new Map();
        minusKeys.forEach(k => left.set(k, (left.get(k) || 0) + 1));
        return list.filter(x => {
            const k = payKey(x), n = left.get(k) || 0;
            if (n > 0) { left.set(k, n - 1); return false; }
            return true;
        });
    }

    /** baseKeys: pagos al abrir la ficha · mine: pagos en pantalla · server: pagos guardados ahora */
    function mergePayments(baseKeys, mine, server) {
        const mineKeys = mine.map(payKey);
        const removed = difference(baseKeys.map(k => ({ k })), []).map(x => x.k);
        mineKeys.forEach(k => { const i = removed.indexOf(k); if (i >= 0) removed.splice(i, 1); });
        return difference(server, removed).concat(difference(mine, baseKeys));
    }

    /** Foto de la ficha al abrirla: valores guardados (raw) y valores que muestra la pantalla (shown) */
    function snapshot(participant, shown) {
        const raw = {};
        FIELDS.forEach(f => { raw[f] = text(participant[f]); });
        return { raw, shown: { ...shown }, payKeys: (participant.pagos || []).map(payKey) };
    }

    /**
     * Devuelve los datos a escribir. `data` es la ficha en pantalla y `server` el documento actual.
     */
    function buildUpdate(base, data, server, total) {
        const out = { ...data };
        const serverPays = Array.isArray(server.pagos) ? server.pagos : [];
        out.pagos = mergePayments(base.payKeys, data.pagos || [], serverPays);

        FIELDS.forEach(f => {
            const changedHere = text(data[f]) !== text(base.shown[f]);
            const changedThere = text(server[f]) !== base.raw[f];
            const missingRef = f === 'paygoldRef' && !text(server[f]) && text(data[f]);
            if (!missingRef && (!changedHere || changedThere)) delete out[f];
        });

        // Resumen que escribe el servidor al cobrar: debe seguir al historial de pagos
        const paid = sum(out.pagos);
        if (paid !== sum(serverPays)) {
            if (server.fianzaPagada !== undefined) out.fianzaPagada = paid;
            if (typeof server.pagado === 'boolean') out.pagado = total > 0 && paid >= total;
            if (paid === 0 && !('paygoldStatus' in out) && PAID_STATES.includes(server.paygoldStatus))
                out.paygoldStatus = 'pendiente';
        }
        return out;
    }

    /** Estado que se muestra en la ficha, según lo cobrado de verdad */
    function displayStatus(status, paid, total) {
        const st = status || 'pendiente';
        if (st === 'pagado' || st === 'fianza_cobrada' || st === 'pago_parcial') {
            if (!(paid > 0)) return 'pendiente';
            return total > 0 && total - paid > 0.005 ? 'pago_parcial' : 'garantizado';
        }
        return st;
    }

    /** Intento de pago rechazado por el banco: no es un cobro */
    function isDenied(pay) {
        return !!pay && amountOf(pay) === 0 && /denegad/i.test(String(pay.method || ''));
    }

    const api = { payKey, mergePayments, snapshot, buildUpdate, displayStatus, isDenied, FIELDS };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.GEMerge = api;
})(typeof window !== 'undefined' ? window : globalThis);
