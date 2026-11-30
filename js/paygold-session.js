// ─────────────────────────────────────────────────────────────────────────────
// MesaChef · SESIÓN PARA PAGOS (PayGold Cumbria)
// Las pantallas siguen igual; solo se pide iniciar sesión al generar un enlace.
// Cualquiera puede registrarse, pero solo envía enlaces quien autorice el
// propietario en Control Total (Nexus).
// window.ensurePayGoldSession() -> Promise<idToken>
// ─────────────────────────────────────────────────────────────────────────────
(function mesaChefPayGoldSession() {
    if (window.__mcPayGoldSession) return;
    window.__mcPayGoldSession = true;
    if (typeof firebase === 'undefined' || typeof firebase.auth !== 'function' || !firebase.apps.length) return;

    // Instancia separada: no toca la sesión anónima que usan las pantallas de MesaChef
    const pgApp = firebase.apps.find(a => a.name === 'paygold-session')
        || firebase.initializeApp(firebase.app().options, 'paygold-session');
    const auth = pgApp.auth();
    let pending = null;

    auth.onAuthStateChanged((user) => {
        renderChip(user);
    });

    // Reenvía el correo de confirmación (como máximo una vez cada 2 minutos)
    let lastVerifySent = 0;
    window.resendPayGoldEmailVerification = async function () {
        if (!auth.currentUser || auth.currentUser.emailVerified || Date.now() - lastVerifySent < 120000) return false;
        lastVerifySent = Date.now();
        try { await auth.currentUser.sendEmailVerification(); return true; } catch (_) { return false; }
    };
    window.getPayGoldIdToken = async () => (auth.currentUser ? auth.currentUser.getIdToken() : null);
    window.payGoldLogout = () => auth.signOut();

    window.ensurePayGoldSession = async function () {
        if (auth.currentUser) {
            // Refresca por si acaba de confirmar su email (el servidor lo comprueba)
            if (!auth.currentUser.emailVerified) { try { await auth.currentUser.reload(); } catch (_) {} }
            return auth.currentUser.getIdToken(!auth.currentUser.emailVerified);
        }
        if (pending) return pending;
        pending = new Promise((resolve, reject) => openModal(resolve, reject))
            .finally(() => { pending = null; });
        return pending;
    };

    function injectStyle() {
        if (document.getElementById('mc-pg-auth-style')) return;
        const st = document.createElement('style');
        st.id = 'mc-pg-auth-style';
        st.textContent = `
          #mc-pg-auth { position: fixed; inset: 0; z-index: 2147483000; display: flex; align-items: center; justify-content: center;
            background: rgba(15,23,42,.65); font-family: system-ui, -apple-system, Segoe UI, Roboto, sans-serif; }
          #mc-pg-auth .box { background: #fff; width: min(92vw, 380px); border-radius: 16px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,.35); }
          #mc-pg-auth h2 { margin: 0 0 4px; font-size: 18px; color: #0f172a; }
          #mc-pg-auth p.sub { margin: 0 0 14px; font-size: 13px; color: #64748b; }
          #mc-pg-auth label { display: block; font-size: 12px; font-weight: 600; color: #334155; margin: 10px 0 4px; }
          #mc-pg-auth input { width: 100%; box-sizing: border-box; padding: 9px 11px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 14px; }
          #mc-pg-auth .row { display: flex; gap: 8px; margin-top: 16px; }
          #mc-pg-auth button { flex: 1; padding: 10px; border: 0; border-radius: 8px; font-weight: 700; font-size: 14px; cursor: pointer; }
          #mc-pg-auth button.main { background: #0f766e; color: #fff; } #mc-pg-auth button.sec { background: #e2e8f0; color: #334155; }
          #mc-pg-auth button:disabled { opacity: .6; cursor: wait; }
          #mc-pg-auth .msg { min-height: 18px; margin-top: 10px; font-size: 13px; }
          #mc-pg-auth .msg.err { color: #b91c1c; } #mc-pg-auth .msg.ok { color: #047857; }
          #mc-pg-auth .links { margin-top: 8px; display: flex; justify-content: space-between; }
          #mc-pg-auth a { font-size: 12px; color: #0f766e; cursor: pointer; text-decoration: underline; }
          #mc-pg-auth .only-reg { display: none; } #mc-pg-auth.reg .only-reg { display: block; }
          #pg-user-chip { position: fixed; right: 12px; bottom: 12px; z-index: 2147482000; background: #0f172a; color: #fff; font: 12px system-ui, sans-serif;
            padding: 6px 10px; border-radius: 999px; box-shadow: 0 4px 12px rgba(0,0,0,.25); display: flex; gap: 8px; align-items: center; opacity: .85; }
          #pg-user-chip button { background: #ef4444; color: #fff; border: 0; border-radius: 999px; padding: 2px 8px; font-size: 11px; cursor: pointer; }`;
        document.head.appendChild(st);
    }

    function renderChip(user) {
        const draw = () => {
            injectStyle();
            let chip = document.getElementById('pg-user-chip');
            if (!user) { chip?.remove(); return; }
            if (!chip) {
                chip = document.createElement('div');
                chip.id = 'pg-user-chip';
                chip.innerHTML = '<span>💳 <span class="n"></span></span><button type="button" title="Cerrar sesión de pagos">Salir</button>';
                chip.querySelector('button').addEventListener('click', window.payGoldLogout);
                document.body.appendChild(chip);
            }
            chip.querySelector('.n').textContent = user.displayName || user.email;
        };
        if (document.body) draw(); else document.addEventListener('DOMContentLoaded', draw, { once: true });
    }

    function openModal(resolve, reject) {
        injectStyle();
        const ov = document.createElement('div');
        ov.id = 'mc-pg-auth';
        ov.innerHTML = `
          <form class="box" autocomplete="on">
            <h2 class="t">Sesión para enviar enlaces de pago</h2>
            <p class="sub">Solo el personal autorizado puede generar enlaces PayGold de MesaChef.</p>
            <div class="only-reg"><label for="mc-pg-name">Nombre y apellidos</label><input id="mc-pg-name" type="text" autocomplete="name"></div>
            <label for="mc-pg-email">Email</label>
            <input id="mc-pg-email" type="email" autocomplete="username" required>
            <label for="mc-pg-pass">Contraseña</label>
            <input id="mc-pg-pass" type="password" autocomplete="current-password" minlength="8" required>
            <div class="row"><button type="button" class="sec">Cancelar</button><button type="submit" class="main">Entrar</button></div>
            <div class="msg"></div>
            <div class="links"><a class="toggle">Registrarme</a><a class="reset">¿Has olvidado la contraseña?</a></div>
          </form>`;
        document.body.appendChild(ov);
        const $ = (q) => ov.querySelector(q);
        const setMsg = (t, err = true) => { $('.msg').textContent = t; $('.msg').className = 'msg ' + (err ? 'err' : 'ok'); };
        let registering = false;
        const close = () => ov.remove();

        $('.toggle').addEventListener('click', () => {
            registering = !registering;
            ov.classList.toggle('reg', registering);
            $('.t').textContent = registering ? 'Registro para enviar enlaces de pago' : 'Sesión para enviar enlaces de pago';
            $('button.main').textContent = registering ? 'Registrarme' : 'Entrar';
            $('.toggle').textContent = registering ? 'Ya tengo cuenta' : 'Registrarme';
            $('#mc-pg-pass').autocomplete = registering ? 'new-password' : 'current-password';
            setMsg('');
        });
        $('.reset').addEventListener('click', async () => {
            const email = $('#mc-pg-email').value.trim();
            if (!email) return setMsg('Escribe tu email y vuelve a pulsar.');
            try { await auth.sendPasswordResetEmail(email); } catch (_) { /* no revelar si existe */ }
            setMsg('Si el email está registrado, recibirás un enlace para cambiar la contraseña.', false);
        });
        $('button.sec').addEventListener('click', () => { close(); reject(new Error('Generación cancelada: no se ha iniciado sesión.')); });
        ov.querySelector('form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = $('#mc-pg-email').value.trim();
            const pass = $('#mc-pg-pass').value;
            $('button.main').disabled = true;
            setMsg('Comprobando...', false);
            try {
                if (registering) {
                    const name = $('#mc-pg-name').value.trim();
                    if (name.length < 3) throw { code: 'local/name' };
                    const cred = await auth.createUserWithEmailAndPassword(email, pass);
                    await cred.user.updateProfile({ displayName: name });
                    try { await cred.user.sendEmailVerification(); } catch (_) { /* se reintenta al generar */ }
                    await cred.user.getIdToken(true);
                } else {
                    await auth.signInWithEmailAndPassword(email, pass);
                }
                close();
                resolve(await auth.currentUser.getIdToken());
            } catch (err) {
                $('button.main').disabled = false;
                const msgs = {
                    'local/name': 'Escribe tu nombre y apellidos.',
                    'auth/email-already-in-use': 'Ese email ya está registrado. Pulsa "Ya tengo cuenta".',
                    'auth/weak-password': 'La contraseña debe tener al menos 8 caracteres.',
                    'auth/invalid-email': 'El email no es válido.',
                    'auth/too-many-requests': 'Demasiados intentos. Espera unos minutos.',
                    'auth/operation-not-allowed': 'El acceso con email no está activado todavía. Avisa a dirección.'
                };
                setMsg(msgs[err.code] || (registering ? 'No se pudo completar el registro.' : 'Email o contraseña incorrectos.'));
            }
        });
        $('#mc-pg-email').focus();
    }
})();
