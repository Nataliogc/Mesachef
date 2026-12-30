/**
 * Avisa si el mismo plano de mesas está abierto en otro sitio, y si alguien lo guarda mientras tanto.
 * Un documento por evento en "presencia_planos": { editores: { equipo: { nombre, desde, visto } }, guardado: { equipo, nombre, hora } }
 * Coste: una escritura cada 3 minutos con el plano a la vista. Es solo un aviso: si falla, el plano sigue funcionando.
 */
(function (root) {
    const BEAT = 3 * 60000;    // cada cuánto dice "sigo aquí"
    const ALIVE = 7 * 60000;   // sin noticias en este tiempo, se da por cerrado
    const FORGET = 24 * 3600000;

    // Quién más tiene el plano abierto ahora, sin contar este equipo
    function othersIn(data, me, now) {
        return Object.entries((data && data.editores) || {})
            .filter(([id, e]) => id !== me && e && now - e.visto < ALIVE)
            .map(([, e]) => ({ nombre: e.nombre || 'Otra persona', desde: e.desde }))
            .sort((a, b) => a.desde - b.desde);
    }

    function start({ db, eventId }) {
        const FieldValue = root.firebase.firestore.FieldValue;
        const ref = db.collection('presencia_planos').doc(eventId);
        const store = (key, value) => { try { if (value !== undefined) localStorage.setItem(key, value); return localStorage.getItem(key); } catch (e) { return value || null; } };
        const me = store('mesaChef_equipo') || store('mesaChef_equipo', 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
        const opened = Date.now();
        const hour = ms => new Date(ms).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        let name = store('mesaChef_nombre') || '';
        let data = null, first = true, sameDevice = false, otherSave = null;

        function askName() {
            const answer = prompt('¿Quién eres?\n\nTu nombre lo verán los demás si abren el plano a la vez que tú (por ejemplo: Ana, o Recepción).', name);
            if (answer && answer.trim()) { name = answer.trim().slice(0, 30); store('mesaChef_nombre', name); }
        }

        const beat = () => ref.set({ editores: { [me]: { nombre: name, desde: opened, visto: Date.now() } } }, { merge: true })
            .catch(e => console.warn('Plano: no se ha podido avisar a los demás', e));

        function paint() {
            const bar = document.getElementById('presenceBar');
            if (!bar) return;
            const others = othersIn(data, me, Date.now());
            const lines = [];
            if (otherSave) lines.push(`🔴 ${otherSave.nombre || 'Otra persona'} ha guardado cambios a las ${hour(otherSave.hora)}. Lo que ves aquí ya no está al día: recarga la página antes de seguir.`);
            if (others.length) lines.push(`⚠️ También tienen abierto este plano: ${others.map(o => `${o.nombre} (desde las ${hour(o.desde)})`).join(', ')}. Poneos de acuerdo: se queda el plano del último que guarde.`);
            if (sameDevice) lines.push('⚠️ Tienes este mismo plano abierto en otra pestaña de este ordenador. Usa solo una.');
            bar.textContent = '';
            lines.forEach(text => { const line = document.createElement('div'); line.textContent = text; bar.appendChild(line); });
            if (otherSave) {
                const button = document.createElement('button');
                button.textContent = '🔄 Recargar';
                button.addEventListener('click', () => location.reload());
                bar.firstChild.appendChild(button);
            }
            bar.className = 'presence-bar' + (otherSave ? ' is-saved' : '');
            bar.style.display = lines.length ? '' : 'none';
            const who = document.getElementById('presenceName');
            if (who) who.textContent = `✏️ ${name || 'Pon tu nombre'}`;
        }

        if (!name) askName();
        document.getElementById('presenceName')?.addEventListener('click', () => { askName(); beat(); paint(); });
        beat();
        paint();

        ref.onSnapshot(snap => {
            if (snap.metadata && snap.metadata.fromCache) return;   // solo cuenta lo que dice el servidor
            data = snap.data() || {};
            const save = data.guardado;
            if (save && save.equipo !== me && save.hora > opened) otherSave = save;
            paint();
            if (!first) return;
            first = false;
            const others = othersIn(data, me, Date.now());
            if (others.length) setTimeout(() => alert(`⚠️ ESTE PLANO YA ESTÁ ABIERTO\n\n${others.map(o => `${o.nombre}, desde las ${hour(o.desde)}`).join('\n')}\n\nPuedes consultarlo, pero no lo cambiéis los dos a la vez: se queda el plano del último que guarde.`), 50);
            // Limpia los equipos de otros días
            const old = Object.entries(data.editores || {}).filter(([id, e]) => id !== me && Date.now() - (e?.visto || 0) > FORGET);
            if (old.length) ref.set({ editores: Object.fromEntries(old.map(([id]) => [id, FieldValue.delete()])) }, { merge: true }).catch(() => { });
        }, e => console.warn('Plano: no se puede saber si hay alguien más', e));

        setInterval(() => { if (!document.hidden) beat(); paint(); }, BEAT);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) { const mine = data?.editores?.[me]; if (!mine || Date.now() - mine.visto > BEAT) beat(); paint(); } });

        // Otra pestaña de este mismo navegador: se avisan entre ellas, sin pasar por Firebase
        if (root.BroadcastChannel) {
            const channel = new BroadcastChannel('mesachef-plano');
            channel.onmessage = ({ data: msg }) => {
                if (msg.eventId !== eventId) return;
                if (msg.type === 'saved') otherSave = { nombre: 'La otra pestaña', hora: Date.now() };
                else sameDevice = msg.type !== 'bye';
                if (msg.type === 'hello') channel.postMessage({ eventId, type: 'here' });
                paint();
            };
            channel.postMessage({ eventId, type: 'hello' });
            window.addEventListener('pagehide', () => {
                channel.postMessage({ eventId, type: 'bye' });
                if (!sameDevice) ref.set({ editores: { [me]: FieldValue.delete() } }, { merge: true }).catch(() => { });
            });
            start.channel = channel;
        }

        // Al guardar: lo saben los demás, y lo de esta pantalla vuelve a ser lo último
        return {
            saved() {
                otherSave = null;
                start.channel?.postMessage({ eventId, type: 'saved' });
                ref.set({ guardado: { equipo: me, nombre: name, hora: Date.now() } }, { merge: true }).catch(() => { });
                paint();
            }
        };
    }

    const api = { start, othersIn };
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
    root.PlanoPresencia = api;
})(typeof window !== 'undefined' ? window : globalThis);
