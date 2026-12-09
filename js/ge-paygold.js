/**
 * MesaChef · Grandes Eventos · PayGold con el sistema nuevo (TPV central)
 * ─────────────────────────────────────────────────────────────────────────────
 * - Participantes a los que ya se envió un enlace con el sistema antiguo
 *   (enlace manual de Eurocaja 168355840 y su receptor antiguo): no se toca nada.
 *     · Cumbria: con enlace y creados antes del 30/11/2026.
 *     · Guadiana: con enlace manual o estado "Enlace enviado"/"Pagado" sin enlaces
 *       del sistema nuevo (desde v10.7.32, 09/12/2026).
 * - El resto (nuevos, o antiguos a los que no se envió enlace): botón
 *   "Generar enlace Redsys", igual que restaurante y salones.
 * - Guadiana mientras Redsys lo tenga en PRUEBAS: el servidor solo deja generar
 *   enlaces al propietario (y emails de prueba); al resto le sale "modo pruebas".
 *   Pedido Redsys con la reserva delante: GE-953375 -> 953375MESA01.
 */
(function () {
    'use strict';

    // Fecha desde la que todo participante nuevo usa el sistema nuevo
    const NEW_SYSTEM_SINCE = new Date(2026, 10, 30); // 30/11/2026
    const NEW_FUC = { cumbria: '168271567-001', guadiana: '168381036-001' };
    // Hoteles con el sistema nuevo en Grandes Eventos.
    // (Para probar en Guadiana: añadir ?paygoldTest=1 a la dirección.)
    const GE_NEW_SYSTEM = { cumbria: true, guadiana: true };
    const testMode = () => { try { return /[?&]paygoldTest=1\b/.test(window.location.search); } catch (_) { return false; } };
    const $ = id => document.getElementById(id);

    function hotelKey() {
        const raw = String(localStorage.getItem('mesaChef_hotel') || 'Guadiana').toLowerCase();
        return raw.includes('cumbria') ? 'cumbria' : 'guadiana';
    }

    // "26/11/2026, 20:05" -> Date ; null si no hay fecha válida
    function parseCreatedAt(text) {
        const m = /(\d{1,2})\/(\d{1,2})\/(\d{4})/.exec(String(text || ''));
        return m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
    }

    function isLegacyParticipant() {
        // Ya tiene enlaces generados con el sistema nuevo -> sistema nuevo
        if ($('modalParticipant')?.dataset.paygoldNew === '1') return false;
        const link = ($('pPaygoldLink')?.value || '').trim();
        if (hotelKey() === 'guadiana') {
            // Enviado con el sistema antiguo (enlace manual de Eurocaja) -> no se toca
            const status = $('pPaygoldStatus')?.value || '';
            return !!link || status === 'enlace_enviado' || status === 'garantizado';
        }
        if (!link) return false;                         // sin enlace -> sistema nuevo
        const created = parseCreatedAt($('pCreatedAt')?.value);
        if (!created) return true;                       // con enlace y sin fecha clara -> no tocar
        return created < NEW_SYSTEM_SINCE;               // creado antes del cambio -> antiguo
    }

    const show = (el, on) => { if (el) el.style.display = on ? '' : 'none'; };

    function applyMode() {
        if (!$('sectionGuadianaPaygold')) return;
        const hk = hotelKey();
        const legacy = !(GE_NEW_SYSTEM[hk] || testMode()) || isLegacyParticipant();
        show($('geLegacyHelpers'), legacy);
        show($('geLegacyWebhook'), legacy);
        show($('geLegacyTpvLink'), legacy);
        show($('btnGenerarPaygoldGE'), !legacy);
        if ($('geHdrTitle')) $('geHdrTitle').textContent = legacy
            ? 'Garantía y Pago PayGold (Eurocaja Rural)'
            : `Pago PayGold Redsys (${hk === 'cumbria' ? 'Cumbria Spa & Hotel' : 'Sercotel Guadiana'})`;
        if ($('geHdrFuc')) $('geHdrFuc').textContent = legacy ? '168355840-001' : NEW_FUC[hk];
        if ($('geLinkLabel')) $('geLinkLabel').textContent = legacy ? 'Enlace PayGold generado en Eurocaja' : 'Enlace de pago PayGold Redsys';
    }

    function generate() {
        if (!window.PayGoldService) { alert('No se pudo cargar el servicio de pagos. Recarga la página.'); return; }
        // El servidor comprueba el importe contra el participante guardado
        if (!$('pId')?.value) { alert('Guarda la ficha del participante antes de generar el enlace de pago.'); return; }
        const ref = ($('pPaygoldRef')?.value || '').trim();
        if (!/^GE-/i.test(ref)) { alert('El participante necesita un código de pedido GE-… guardado en la ficha.'); return; }
        // El código del participante debe estar guardado (si se ha pulsado "Nuevo Cód.", guardar antes)
        if (ref !== ($('modalParticipant')?.dataset.savedRef || ref)) {
            alert('Has cambiado el código de pedido: guarda la ficha antes de generar el enlace.'); return;
        }
        const pending = parseFloat($('pPendingCalc')?.value) || 0;
        const total = parseFloat($('pTotalCalc')?.value) || 0;
        if (pending <= 0) { alert('Este participante no tiene importe pendiente.'); return; }

        window.PayGoldService.openGeneratorModal({
            hotel: hotelKey() === 'cumbria' ? 'Cumbria' : 'Guadiana',
            customerName: ($('pName')?.value || '').trim() || 'Cliente',
            customerMobile: ($('pPhone')?.value || '').trim(),
            customerEmail: ($('pEmail')?.value || '').trim(),
            referenceId: ref,
            // Ficha del participante (no la del evento): el pago se aplica a este participante
            reservationDocId: $('pId')?.value || '',
            amount: pending,
            total: total || pending,
            onSuccess: (res) => {
                if ($('modalParticipant')) $('modalParticipant').dataset.paygoldNew = '1';
                if ($('pPaygoldLink') && res.paymentUrl) $('pPaygoldLink').value = res.paymentUrl;
                const st = $('pPaygoldStatus');
                if (st && [...st.options].some(o => o.value === 'enlace_enviado')) st.value = 'enlace_enviado';
                applyMode();
            }
        });
    }

    function init() {
        const modal = $('modalParticipant');
        if (!modal) return;
        $('btnGenerarPaygoldGE')?.addEventListener('click', generate);
        // Cada vez que se abre la ficha (se quita la clase "hidden"), aplicar el modo correcto
        new MutationObserver(() => {
            if (!modal.classList.contains('hidden')) setTimeout(() => {
                modal.dataset.savedRef = ($('pPaygoldRef')?.value || '').trim(); // código tal como se abrió (guardado)
                applyMode();
            }, 0);
        }).observe(modal, { attributes: true, attributeFilter: ['class'] });
        $('pPaygoldLink')?.addEventListener('input', applyMode);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
