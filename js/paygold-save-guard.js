/**
 * MesaChef · Restaurante y Salones · Guardar sin pisar un cobro de Redsys
 * ─────────────────────────────────────────────────────────────────────────────
 * El estado PayGold, el enlace y la tarjeta los escribe el servidor. Al guardar una
 * reserva que ya existe no se envían los valores de la pantalla, porque pueden ser
 * anteriores a un cobro. Lo mismo con el estado de la reserva (el cobro la confirma)
 * si nadie lo ha cambiado en la ficha.
 */
(function (root) {
    'use strict';
    const SERVER_FIELDS = ['paygoldStatus', 'paygoldLink', 'cardLast4', 'cardExpiry', 'cardBrand'];
    let opened = { id: '', estado: '', paygoldStatus: '' };

    /** Al abrir una reserva: qué estaba guardado */
    function open(id, data) {
        opened = { id: String(id || ''), estado: String((data && data.estado) || ''), paygoldStatus: String((data && data.paygoldStatus) || '') };
    }
    function estadoUntouched(id, estado) {
        return !!id && opened.id === String(id) && !!opened.estado && opened.estado === String(estado || '');
    }
    /** Copia de los datos sin lo que no se ha cambiado en pantalla */
    function clean(id, payload) {
        const out = { ...payload };
        // Marcar a mano como cobrado (botón) sí es un cambio del usuario
        const manualPaid = payload.paygoldStatus === 'garantizado' && !(opened.id === String(id) && opened.paygoldStatus === 'garantizado');
        SERVER_FIELDS.forEach(f => { if (!(f === 'paygoldStatus' && manualPaid)) delete out[f]; });
        if (estadoUntouched(id, payload.estado)) delete out.estado;
        return out;
    }
    const api = { open, clean, estadoUntouched };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.PaygoldSaveGuard = api;
})(typeof window !== 'undefined' ? window : globalThis);
