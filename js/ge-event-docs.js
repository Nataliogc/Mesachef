/**
 * MesaChef · Grandes Eventos · Documentos propios de cada evento
 * ─────────────────────────────────────────────────────────────────────────────
 * Cada evento guarda en su ficha (colección grandes_eventos):
 *   manualUrl          → botón "📖 Manual"
 *   menuPdfUrl         → botón "📄 <menuLabel>"
 *   menuLabel          → texto del botón del menú (por defecto "Menú (PDF)")
 *   menuWhatsappTexto  → texto para "📱 Menú WhatsApp"
 *                        (admite {evento} {menu} {adulto} {nino} {hotel})
 * Los botones solo aparecen si el evento los tiene. Se editan con "📎 Documentos del evento".
 * La Cena Fin de Año 2026 de Guadiana conserva sus documentos de siempre mientras no se cambien.
 */
(function () {
    'use strict';
    const $ = id => document.getElementById(id);
    let current = null;
    let currentId = null;

    const hotelName = ev => String(ev?.hotel || '').toLowerCase().includes('cumbria') ? 'Cumbria Spa & Hotel' : 'Sercotel Guadiana';
    const hasOwnDocs = ev => !!(ev && (ev.manualUrl || ev.menuPdfUrl || ev.menuWhatsappTexto || ev.menuLabel));

    // Evento original (Cena Fin de Año 2026 · Guadiana): mantiene sus enlaces de siempre
    function isLegacyNye(ev) {
        return !!ev && !hasOwnDocs(ev) && String(ev.hotel || '').toLowerCase().includes('guad') &&
            /fin de a/i.test(ev.nombre || '') && String(ev.fecha || '').startsWith('2026-12-31');
    }

    function docsOf(ev) {
        if (isLegacyNye(ev)) {
            return { manualUrl: 'manual-recepcion-paygold.html', menuPdfUrl: 'docs/Menu_Fin_de_Ano_Guadiana_2026.pdf',
                menuLabel: 'Menú Fin de Año (PDF)', menuWhatsappTexto: '', legacy: true };
        }
        return { manualUrl: ev?.manualUrl || '', menuPdfUrl: ev?.menuPdfUrl || '', menuLabel: ev?.menuLabel || 'Menú (PDF)',
            menuWhatsappTexto: ev?.menuWhatsappTexto || '', legacy: false };
    }

    function absUrl(u) {
        if (!u) return '';
        if (/^https?:\/\//i.test(u)) return u;
        return window.location.href.split('?')[0].replace(/[^/]*$/, '') + u.replace(/^\/+/, '');
    }

    // Solo enlaces web o rutas de la propia app (nunca "javascript:" ni similares)
    function cleanUrl(v) {
        const t = String(v || '').trim();
        if (!t) return '';
        if (/^https?:\/\/[^\s]+$/i.test(t) || /^[A-Za-z0-9_\-./]+$/.test(t)) return t;
        throw new Error('Enlace no válido: ' + t);
    }

    function setVisible(el, on) { if (el) el.style.display = on ? 'inline-flex' : 'none'; }

    function render() {
        const d = docsOf(current);
        const manual = $('btnLinkManualPaygold');
        if (manual) { manual.href = absUrl(d.manualUrl) || '#'; setVisible(manual, !!d.manualUrl); }
        const menu = $('btnLinkMenuFinAno');
        if (menu) {
            menu.href = absUrl(d.menuPdfUrl) || '#';
            const span = menu.querySelector('span');
            if (span) span.textContent = '📄 ' + d.menuLabel;
            menu.title = 'Abrir ' + d.menuLabel;
            setVisible(menu, !!d.menuPdfUrl);
        }
        setVisible($('btnSendMenuWhatsApp'), !!(d.menuPdfUrl || d.menuWhatsappTexto));
        if ($('geMenuWaTitle')) $('geMenuWaTitle').textContent = 'Enviar menú · ' + (current?.nombre || 'evento');
        if ($('geMenuWaSub')) $('geMenuWaSub').textContent = hotelName(current) + ' • Envío directo por WhatsApp';
        ensureDocsButton();
    }

    window.geApplyEventDocs = function (ev, id) { current = ev; currentId = id; render(); };

    // Texto del WhatsApp del menú para este evento (null = usar el texto original de la Cena Fin de Año)
    window.geEventMenuMessage = function (ev) {
        const d = docsOf(ev);
        if (d.legacy) return null;
        const fill = t => t.replace(/\{evento\}/g, ev?.nombre || '').replace(/\{menu\}/g, absUrl(d.menuPdfUrl))
            .replace(/\{adulto\}/g, String(ev?.precioAdulto ?? '')).replace(/\{nino\}/g, String(ev?.precioNino ?? ''))
            .replace(/\{hotel\}/g, hotelName(ev));
        if (d.menuWhatsappTexto) return fill(d.menuWhatsappTexto);
        let msg = `¡Hola! Le enviamos el menú de ${ev?.nombre || 'nuestro evento'} en ${hotelName(ev)}:\n\n`;
        if (d.menuPdfUrl) msg += `📄 Consulte el menú aquí:\n${absUrl(d.menuPdfUrl)}\n\n`;
        if (Number(ev?.precioAdulto) > 0) msg += `• Menú adulto: ${ev.precioAdulto} € (IVA inc.)\n`;
        if (Number(ev?.precioNino) > 0) msg += `• Menú infantil: ${ev.precioNino} € (IVA inc.)\n`;
        msg += `\nPara cualquier duda o confirmar su reserva, puede responder a este mensaje.`;
        return msg;
    };

    function ensureDocsButton() {
        if ($('btnEditEventDocs')) return;
        const anchor = $('btnSendMenuWhatsApp');
        if (!anchor || !anchor.parentNode) return;
        const b = document.createElement('button');
        b.type = 'button';
        b.id = 'btnEditEventDocs';
        b.className = 'inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold transition shadow-sm cursor-pointer';
        b.title = 'Manual, menú y texto de WhatsApp de este evento';
        b.textContent = '📎 Documentos del evento';
        b.addEventListener('click', openEditor);
        anchor.parentNode.insertBefore(b, anchor.nextSibling);
    }

    function openEditor() {
        if (!current || !currentId) { alert('Abre un evento primero.'); return; }
        const d = docsOf(current);
        let ov = $('geDocsOverlay');
        if (!ov) {
            ov = document.createElement('div');
            ov.id = 'geDocsOverlay';
            ov.className = 'modal-overlay';
            ov.innerHTML = `
              <div class="modal-content" style="max-width:560px;width:94%;padding:22px;border-radius:16px">
                <h3 style="margin:0 0 4px;font-size:16px;font-weight:800">📎 Documentos del evento</h3>
                <p style="margin:0 0 14px;font-size:12px;color:#64748b">Solo para este evento. Pega enlaces (https://…) o rutas de la app (docs/menu.pdf). Lo que dejes vacío no se muestra.</p>
                <label class="form-label">Manual de recepción (enlace)</label>
                <input id="geDocManual" class="form-input" placeholder="https://… o manual-recepcion.html">
                <label class="form-label" style="margin-top:10px">Menú en PDF (enlace)</label>
                <input id="geDocMenu" class="form-input" placeholder="https://… o docs/Menu_evento.pdf">
                <label class="form-label" style="margin-top:10px">Nombre del botón del menú</label>
                <input id="geDocMenuLabel" class="form-input" placeholder="Menú (PDF)">
                <label class="form-label" style="margin-top:10px">Texto para WhatsApp (opcional)</label>
                <textarea id="geDocWa" class="form-input" rows="5" placeholder="Vacío = texto automático. Puedes usar {evento} {menu} {adulto} {nino} {hotel}"></textarea>
                <div id="geDocErr" style="color:#b91c1c;font-size:12px;min-height:16px;margin-top:6px"></div>
                <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px">
                  <button type="button" id="geDocCancel" class="btn-secondary" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;cursor:pointer">Cancelar</button>
                  <button type="button" id="geDocSave" style="padding:8px 14px;border-radius:8px;border:0;background:#2563eb;color:#fff;font-weight:700;cursor:pointer">Guardar documentos</button>
                </div>
              </div>`;
            document.body.appendChild(ov);
            $('geDocCancel').addEventListener('click', () => ov.classList.add('hidden'));
            $('geDocSave').addEventListener('click', save);
        }
        $('geDocManual').value = d.manualUrl;
        $('geDocMenu').value = d.menuPdfUrl;
        $('geDocMenuLabel').value = d.menuPdfUrl ? d.menuLabel : '';
        $('geDocWa').value = d.menuWhatsappTexto;
        $('geDocErr').textContent = '';
        ov.classList.remove('hidden');
    }

    async function save() {
        const err = $('geDocErr');
        try {
            const updates = {
                manualUrl: cleanUrl($('geDocManual').value),
                menuPdfUrl: cleanUrl($('geDocMenu').value),
                menuLabel: String($('geDocMenuLabel').value || '').trim().slice(0, 60),
                menuWhatsappTexto: String($('geDocWa').value || '').slice(0, 2000)
            };
            const db = window.db || firebase.firestore();
            await db.collection('grandes_eventos').doc(currentId).update({
                ...updates, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            Object.assign(current, updates);
            render();
            $('geDocsOverlay').classList.add('hidden');
        } catch (e) {
            err.textContent = e.message || 'No se pudo guardar.';
        }
    }
})();
