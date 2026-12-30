/**
 * Mesas y tronas de cada participante según el plano guardado en el evento (campo layout).
 * El plano manda: los listados salen siempre con sus números de mesa.
 */
(function (root) {
    const byNumber = (a, b) => String(a || '').localeCompare(String(b || ''), 'es', { numeric: true });

    // ["1.1".."1.5"] -> "1.1 a 1.5"; si no son correlativas, separadas por comas
    function formatMesas(labels) {
        const sorted = labels.map(String).sort(byNumber);
        const parts = sorted.map(l => l.match(/^(\d+)\.(\d+)$/));
        const isRange = sorted.length > 2 && parts.every((m, i) =>
            m && m[1] === parts[0][1] && Number(m[2]) === Number(parts[0][2]) + i);
        return isRange ? `${sorted[0]} a ${sorted[sorted.length - 1]}` : sorted.join(', ');
    }

    // Observaciones que sala y cocina no pueden pasar por alto: alergias, dietas y movilidad
    const IMPORTANT = /alerg|alerj|intoleran|celiac|gluten|lactosa|frutos? secos?|anafila|vegetarian|vegan|halal|kosher|diabet|embaraz|silla de ruedas|movilidad reducida|minusval|discapaci/;
    const NOTHING = /\b(sin|no|ningun[ao]?)\s+(hay\s+|tienen?\s+|consta[n]?\s+)?(ningun[ao]?\s+)?(alergi|intoleranci)[a-z]*/g;
    function isImportant(text) {
        const plain = String(text || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(NOTHING, ' ');
        return IMPORTANT.test(plain);
    }

    // De unas observaciones, solo la parte que habla de la alergia, para proponerla como aviso
    function importantPart(text) {
        return String(text || '').split(/[\n,;/]+|\.\s+/).map(s => s.trim()).filter(isImportant).join(' · ').slice(0, 200);
    }

    // Añade mesa y tronas a cada participante. Sin plano hecho, deja la mesa que tuviera.
    function applyLayout(participants, layout) {
        const placed = (Array.isArray(layout) ? layout : []).filter(t => t && t.assignment);
        return participants.map(p => {
            const own = placed.filter(t => t.assignment === p.id);
            return {
                ...p,
                ...(placed.length ? { mesa: formatMesas(own.map(t => t.label)) } : {}),
                tronas: own.reduce((n, t) => n + (parseInt(t.tronas) || 0), 0),
                // Avisos escritos a mano en el plano; en un grupo, con el número de su mesa
                aviso: own.filter(t => t.aviso).map(t => own.length > 1 ? `Mesa ${t.label}: ${t.aviso}` : t.aviso).join(' · ')
            };
        });
    }

    // Mismo texto para dos planos iguales, sin importar el orden de los campos
    function layoutKey(value) {
        if (Array.isArray(value)) return '[' + value.map(layoutKey).join(',') + ']';
        if (value && typeof value === 'object') return '{' + Object.keys(value).filter(k => value[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + layoutKey(value[k])).join(',') + '}';
        return JSON.stringify(value === undefined ? null : value);
    }

    const COPIES = 10;
    const hasClients = layout => (layout || []).some(t => t && t.assignment);
    // Al guardar, el plano que se sustituye pasa a la lista de copias (la más reciente primero)
    function addCopy(copies, oldLayout, newLayout, date) {
        const list = Array.isArray(copies) ? copies : [];
        if (!hasClients(oldLayout) || layoutKey(oldLayout) === layoutKey(newLayout)) return list;
        const rest = list.filter(c => c && layoutKey(c.layout) !== layoutKey(oldLayout));
        return [{ fecha: date, layout: oldLayout }, ...rest].slice(0, COPIES);
    }

    // "2026-12-31" -> "Jueves, 31 de Diciembre de 2026"
    function longDate(iso) {
        const m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!m) return String(iso || '');
        const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        const name = options => { const s = date.toLocaleDateString('es-ES', options); return s[0].toUpperCase() + s.slice(1); };
        return `${name({ weekday: 'long' })}, ${date.getDate()} de ${name({ month: 'long' })} de ${date.getFullYear()}`;
    }

    const api = { applyLayout, isImportant, importantPart, layoutKey, addCopy, hasClients, longDate, formatMesas, byNumber };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.GESeating = api;
})(typeof window !== 'undefined' ? window : globalThis);
