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

test('detecta alergias y dietas en las observaciones, y no se confunde si no hay', () => {
    const { isImportant } = require('../js/ge-seating.js');
    ['1 PAX INTOLERANTE LACTOSA Fra 270138', '1 ADULTO: ALERGIA MARISCO', 'niña celíaca', 'menú SIN GLUTEN', 'sin alergias salvo 1 vegano', 'Silla de ruedas']
        .forEach(t => assert.ok(isImportant(t), t));
    ['VENDRA A PAGAR', 'GRUPO PARALELO', 'Sin alergias', 'no tienen ninguna alergia', 'no hay intolerancias', '', undefined]
        .forEach(t => assert.ok(!isImportant(t), String(t)));
});

test('los avisos escritos en el plano llegan al listado', () => {
    const [a, b] = applyLayout([{ id: 'a' }, { id: 'b' }], [{ label: '4', assignment: 'a', aviso: 'Tarta' },
        { label: '1.1', assignment: 'b' }, { label: '1.2', assignment: 'b', aviso: 'Celíaco' }]);
    assert.deepStrictEqual([a.aviso, b.aviso], ['Tarta', 'Mesa 1.2: Celíaco']);
});

test('copias del plano: guarda el anterior, sin repetir, sin vacíos y con un máximo de 10', () => {
    const { addCopy } = require('../js/ge-seating.js');
    const plan = n => [{ label: String(n), assignment: 'a' }];
    let copies = [];
    for (let n = 0; n < 15; n++) copies = addCopy(copies, plan(n), plan(n + 1), 'f' + n);
    assert.strictEqual(copies.length, 10);
    assert.strictEqual(copies[0].layout[0].label, '14');
    assert.strictEqual(addCopy(copies, plan(1), [{ assignment: 'a', label: '1' }], 'x'), copies);
    assert.strictEqual(addCopy(copies, [], plan(1), 'x'), copies);
    assert.strictEqual(addCopy(undefined, [{ label: '1', assignment: null }], [], 'x').length, 0);
});

test('fecha larga en español', () => {
    const { longDate } = require('../js/ge-seating.js');
    assert.strictEqual(longDate('2026-12-31'), 'Jueves, 31 de Diciembre de 2026');
    assert.strictEqual(longDate(''), '');
});

test('propone como aviso solo la parte de la alergia', () => {
    const { importantPart } = require('../js/ge-seating.js');
    assert.strictEqual(importantPart('Sitio para niño de 2 años no cena, 1 ADULTO: ALERGIA MARISCO\nHacen transferencia'), '1 ADULTO: ALERGIA MARISCO');
    assert.strictEqual(importantPart('1 PAX INTOLERANTE LACTOSA\nFra 270138'), '1 PAX INTOLERANTE LACTOSA');
    assert.strictEqual(importantPart('VENDRA A PAGAR'), '');
});
