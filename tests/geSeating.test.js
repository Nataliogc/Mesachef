const test = require('node:test');
const assert = require('node:assert');
const { applyLayout } = require('../js/ge-seating.js');

test('el número de mesa y las tronas salen del plano, no de la ficha', () => {
    const [a, b, c] = applyLayout(
        [{ id: 'a', mesa: '3' }, { id: 'b', mesa: '1' }, { id: 'c', mesa: '9' }],
        [{ type: 'salon', label: 'Alarcos' }, { label: '24', assignment: 'a', tronas: 1 },
            ...[2, 1, 3].map(n => ({ label: `1.${n}`, assignment: 'b', tronas: n === 2 ? 2 : undefined }))]);
    assert.deepStrictEqual([a.mesa, a.tronas], ['24', 1]);
    assert.deepStrictEqual([b.mesa, b.tronas], ['1.1 a 1.3', 2]);
    assert.deepStrictEqual([c.mesa, c.tronas], ['', 0]);
});

test('un grupo con mesas renumeradas sale separado por comas y en orden', () => {
    const [p] = applyLayout([{ id: 'a' }], ['20', '2.2', '2.1'].map(label => ({ label, assignment: 'a' })));
    assert.strictEqual(p.mesa, '2.1, 2.2, 20');
});

test('sin plano se conserva la mesa de la ficha', () => {
    assert.strictEqual(applyLayout([{ id: 'a', mesa: '7' }], undefined)[0].mesa, '7');
    assert.strictEqual(applyLayout([{ id: 'a', mesa: '7' }], [{ label: '1', assignment: null }])[0].mesa, '7');
});
