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

    // Añade mesa y tronas a cada participante. Sin plano hecho, deja la mesa que tuviera.
    function applyLayout(participants, layout) {
        const placed = (Array.isArray(layout) ? layout : []).filter(t => t && t.assignment);
        return participants.map(p => {
            const own = placed.filter(t => t.assignment === p.id);
            return {
                ...p,
                ...(placed.length ? { mesa: formatMesas(own.map(t => t.label)) } : {}),
                tronas: own.reduce((n, t) => n + (parseInt(t.tronas) || 0), 0)
            };
        });
    }

    const api = { applyLayout, formatMesas, byNumber };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.GESeating = api;
})(typeof window !== 'undefined' ? window : globalThis);
