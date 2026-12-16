/**
 * Panel de pagos PayGold reutilizable (Salones, Grandes Eventos...).
 * Muestra estado, total/cobrado/pendiente, enlaces enviados y cobros recibidos.
 * Los datos los escribe el servidor en la reserva (paygoldEnvios, pagos, paygoldStatus, paygoldLastResult).
 */
(function () {
  const STATES = {
    pendiente: ['Sin enlace', 'bg-slate-50 border-slate-200 text-slate-600'],
    enlace_enviado: ['⏳ Enlace enviado · pendiente de pago', 'bg-amber-50 border-amber-300 text-amber-800'],
    fianza_cobrada: ['✅ Señal cobrada', 'bg-emerald-50 border-emerald-300 text-emerald-800'],
    garantizado: ['✅ Señal cobrada', 'bg-emerald-50 border-emerald-300 text-emerald-800'],
    pago_parcial: ['✅ Pago parcial recibido', 'bg-emerald-50 border-emerald-300 text-emerald-800'],
    pagado: ['✅ Pagado', 'bg-emerald-50 border-emerald-300 text-emerald-800'],
    rechazado: ['❌ Pago denegado por el banco', 'bg-red-50 border-red-300 text-red-700'],
    caducado: ['⌛ Enlace caducado', 'bg-slate-50 border-slate-300 text-slate-600'],
    incidencia: ['⚠️ Incidencia en el pago', 'bg-red-50 border-red-300 text-red-700']
  };
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const eur = (n) => (Number(n) || 0).toFixed(2).replace('.', ',') + ' €';
  const fmt = (iso) => { if (!iso) return ''; try { return new Date(iso).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };

  window.renderPaygoldPanel = function (boxId, data, opts) {
    const box = document.getElementById(boxId);
    if (!box) return;
    const o = opts || {};
    if (!data || o.hide) { box.className = 'hidden'; box.innerHTML = ''; box.dataset.cobrado = '0'; return; }
    const d = data;
    const st = d.paygoldStatus || 'pendiente';
    let ui = STATES[st] || [st, 'bg-slate-50 border-slate-200 text-slate-600'];
    const pagos = Array.isArray(d.pagos) ? d.pagos.filter(p => p && (p.orderId || p.importe)) : [];
    const lr = d.paygoldLastResult || null;
    const deniedOrder = (d.paygoldLastError && lr && Number(lr.code) >= 100) ? String(lr.order || '') : '';
    const cobros = pagos.filter(p => !(deniedOrder && String(p.orderId) === deniedOrder));
    const cobrado = Math.max(Number(o.cobrado || 0), cobros.reduce((a, p) => a + (Number(p.importe) || 0), 0));
    const total = Number(o.total || 0);
    // Si la reserva se ha ampliado después de cobrar, ya no está pagada del todo
    if (['pagado','fianza_cobrada','garantizado'].includes(st) && total > 0 && cobrado > 0 && total - cobrado > 0.005) ui = STATES.pago_parcial;
    let envios = Array.isArray(d.paygoldEnvios) ? d.paygoldEnvios.slice() : [];
    if (!envios.length && d.paygoldLastSent) envios = [d.paygoldLastSent];
    const byDateDesc = (k) => (a, b) => String((b && b[k]) || '').localeCompare(String((a && a[k]) || ''));
    envios.sort(byDateDesc('sentAt'));
    const cobrosOrd = cobros.slice().sort(byDateDesc('fecha'));
    const card = (p) => String(p.tarjeta || p.metodo || '').replace(/\(\s*\)/g, '').replace(/[•\s]+$/, '').trim();
    const estadoEnvio = (e) => {
      const p = pagos.find(x => String(x.orderId) === String(e.order));
      if (!p) return (e.expiresAt && Date.parse(e.expiresAt) < Date.now())
        ? '<span class="text-slate-500 font-bold">Caducado</span>'
        : '<span class="text-amber-700 font-bold">Pendiente de pago</span>';
      if (deniedOrder && String(e.order) === deniedOrder) return '<span class="text-red-700 font-bold">Denegado</span>';
      return '<span class="text-emerald-700 font-bold">Pagado</span>';
    };
    const rowsEnv = envios.map(e => `<tr><td class="whitespace-nowrap pr-3">${esc(fmt(e.sentAt))}</td><td class="whitespace-nowrap pr-3 font-mono">${esc(e.order)}</td><td class="whitespace-nowrap pr-3 text-right">${eur(e.amount)}</td><td class="whitespace-nowrap pr-3 opacity-80" title="Caducidad del enlace">${e.expiresAt ? 'Caduca ' + esc(new Date(e.expiresAt).toLocaleString('es-ES', {day:'2-digit',month:'2-digit',year:'2-digit',hour:'2-digit',minute:'2-digit',timeZone:'UTC'})) : ''}</td><td class="whitespace-nowrap">${estadoEnvio(e)}</td></tr>`).join('');
    const rowsCob = cobrosOrd.map(p => `<tr><td class="whitespace-nowrap pr-3">${esc(fmt(p.fecha))}</td><td class="whitespace-nowrap pr-3 font-mono">${esc(p.orderId || '')}</td><td class="whitespace-nowrap pr-3 text-right">${eur(p.importe)}</td><td class="whitespace-nowrap">${esc(card(p))}</td></tr>`).join('');
    box.className = 'mb-2 rounded-lg border text-[11px] ' + ui[1];
    box.dataset.cobrado = String(cobrado);
    box.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
        <div class="font-bold">💳 Pagos · ${esc(ui[0])}</div>
        <div class="flex flex-wrap gap-3">
          ${total ? `<span>Total <b>${eur(total)}</b></span>` : ''}
          <span>Cobrado <b>${eur(cobrado)}</b></span>
          ${total ? `<span>Pendiente <b>${eur(Math.max(0, total - cobrado))}</b></span>` : ''}
          ${d.paygoldLink ? `<button type="button" data-pg-copy class="underline font-bold">Copiar último enlace</button>` : ''}
        </div>
      </div>
      <div class="px-2 py-1.5 grid md:grid-cols-5 gap-3 bg-white/60 border-t border-black/5">
        <div class="md:col-span-3"><div class="font-bold uppercase text-[9px] opacity-70 mb-0.5" style="text-transform:uppercase">Enlaces enviados</div>
          ${rowsEnv ? `<table class="w-full"><tbody>${rowsEnv}</tbody></table>` : '<div class="opacity-60">Ningún enlace enviado.</div>'}</div>
        <div class="md:col-span-2"><div class="font-bold uppercase text-[9px] opacity-70 mb-0.5" style="text-transform:uppercase">Cobros recibidos</div>
          ${rowsCob ? `<table class="w-full"><tbody>${rowsCob}</tbody></table>` : '<div class="opacity-60">Sin cobros registrados.</div>'}</div>
      </div>`;
    const btn = box.querySelector('[data-pg-copy]');
    if (btn) btn.onclick = () => navigator.clipboard.writeText(d.paygoldLink).then(() => { btn.textContent = '✓ Copiado'; setTimeout(() => btn.textContent = 'Copiar último enlace', 1500); });
  };
})();
