const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../js/paygold-save-guard');
const p = { nombre:'A', estado:'pendiente', paygoldStatus:'enlace_enviado', paygoldLink:'L', cardLast4:'', cardExpiry:'', cardBrand:'Visa', paygoldAmount:10 };
test('ficha sin refrescar: no envía estado ni datos del cobro', () => {
  G.open('r1', { estado:'pendiente', paygoldStatus:'enlace_enviado' });
  assert.deepEqual(G.clean('r1', p), { nombre:'A', paygoldAmount:10 });
});
test('cambio de estado hecho por el usuario: se guarda', () => {
  G.open('r1', { estado:'pendiente' });
  assert.equal(G.clean('r1', { ...p, estado:'anulada' }).estado, 'anulada');
});
test('marcar cobrado a mano se guarda; si ya lo estaba, no se reenvía', () => {
  G.open('r1', { estado:'pendiente' });
  assert.equal(G.clean('r1', { ...p, paygoldStatus:'garantizado' }).paygoldStatus, 'garantizado');
  G.open('r1', { estado:'pendiente', paygoldStatus:'garantizado' });
  assert.equal('paygoldStatus' in G.clean('r1', { ...p, paygoldStatus:'garantizado' }), false);
});
test('sin estado guardado u otra reserva: el estado se envía', () => {
  G.open('r1', {});
  assert.equal(G.clean('r1', p).estado, 'pendiente');
  G.open('r2', { estado:'pendiente' });
  assert.equal(G.clean('r1', p).estado, 'pendiente');
});
