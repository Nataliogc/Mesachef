const test = require('node:test');
const assert = require('node:assert/strict');
const { othersIn } = require('../js/plano-presencia.js');
const MIN = 60000, now = 1e12;

test('cuenta a los demás equipos con el plano abierto, no a este ni a los que ya cerraron', () => {
    const data = { editores: {
        yo: { nombre: 'Natalio', desde: now, visto: now },
        ana: { nombre: 'Ana', desde: now - 30 * MIN, visto: now - 2 * MIN },
        luis: { nombre: 'Luis', desde: now - 90 * MIN, visto: now - 20 * MIN },
        sin: { nombre: '', desde: now - 40 * MIN, visto: now }
    } };
    assert.deepEqual(othersIn(data, 'yo', now).map(o => o.nombre), ['Otra persona', 'Ana']);
    assert.deepEqual(othersIn(undefined, 'yo', now), []);
});
