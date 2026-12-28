const test = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/ge-merge');
const shown = { paygoldRef:'GE-1', paygoldStatus:'enlace_enviado', paygoldLink:'L1', cardLast4:'', cardExpiry:'', cardBrand:'Visa' };
const doc = { paygoldRef:'GE-1', paygoldStatus:'enlace_enviado', paygoldLink:'L1', pagos:[{date:'2026-12-01',amount:20}] };
const redsys = { orderId:'1EVENT1', amount:1, date:'2026-12-28', method:'PayGold Redsys', autorizacion:'101351' };
const form = (x={}) => ({ titular:'A', pagos:doc.pagos, ...shown, ...x });

test('un cobro que entra con la ficha abierta no se borra', () => {
  const base = M.snapshot(doc, shown);
  const server = { ...doc, paygoldStatus:'fianza_cobrada', pagado:false, fianzaPagada:21, pagos:[...doc.pagos, redsys] };
  const u = M.buildUpdate(base, form({titular:'B'}), server, 120);
  assert.deepEqual(u.pagos, server.pagos);
  assert.equal(u.titular, 'B');
  assert.equal('paygoldStatus' in u, false);
  assert.equal('fianzaPagada' in u, false);
});
test('WhatsApp marca enviado, pero no pisa un cobro posterior', () => {
  const d = { ...doc, paygoldStatus:'pendiente' };
  const base = M.snapshot(d, { ...shown, paygoldStatus:'pendiente' });
  assert.equal(M.buildUpdate(base, form(), d, 120).paygoldStatus, 'enlace_enviado');
  assert.equal('paygoldStatus' in M.buildUpdate(base, form(), { ...d, paygoldStatus:'pagado' }, 120), false);
});
test('añadir y quitar pagos en pantalla se respeta, junto al cobro nuevo', () => {
  const base = M.snapshot(doc, shown);
  const add = {date:'2026-12-28',amount:5};
  const u = M.buildUpdate(base, form({pagos:[add]}), { ...doc, pagos:[...doc.pagos, redsys] }, 120);
  assert.deepEqual(u.pagos, [redsys, add]);
});
test('dos pagos iguales: quitar uno deja el otro', () => {
  const p = {date:'x',amount:5}, d = { pagos:[p,{...p}] };
  assert.equal(M.mergePayments(M.snapshot(d,{}).payKeys, [{amount:5,date:'x'}], d.pagos).length, 1);
});
test('tras una devolución, quitar el pago vuelve a dejarlo pendiente', () => {
  const d = { ...doc, paygoldStatus:'fianza_cobrada', pagado:false, fianzaPagada:1, pagos:[redsys] };
  const s = { ...shown, paygoldStatus:'pago_parcial' };
  const u = M.buildUpdate(M.snapshot(d, s), { ...s, pagos:[] }, d, 120);
  assert.deepEqual([u.pagos, u.paygoldStatus, u.fianzaPagada, u.pagado], [[], 'pendiente', 0, false]);
});
test('ficha antigua sin código GE-: se guarda el generado', () => {
  const d = { pagos:[] };
  assert.equal(M.buildUpdate(M.snapshot(d, shown), form({pagos:[]}), d, 120).paygoldRef, 'GE-1');
});
test('estado mostrado y denegados', () => {
  assert.equal(M.displayStatus('fianza_cobrada', 1, 120), 'pago_parcial');
  assert.equal(M.displayStatus('pagado', 120, 120), 'garantizado');
  assert.equal(M.displayStatus('pagado', 0, 120), 'pendiente');
  assert.equal(M.displayStatus('', 0, 120), 'pendiente');
  assert.equal(M.isDenied({amount:0, method:'PayGold Redsys (denegado)'}), true);
  assert.equal(M.isDenied(redsys), false);
});
