/**
 * Logic for Seating Plan Window (v2 + Smart AI + Split Logic)
 */
(function () {
    db = firebase.firestore(); // Use global db or assign it
    const eventosRef = db.collection("grandes_eventos");
    const participantesRef = db.collection("participantes_eventos");

    let currentEventId = null;
    let currentEvent = null;
    let currentParticipants = [];
    let mapTables = [];
    let salonConfigData = null; // Store fetched config

    // Drag State
    let dragTarget = null;
    let dragOffset = { x: 0, y: 0 };
    let isDraggingTable = false;

    // Search filter
    let unassignedFilter = "";

    document.addEventListener("DOMContentLoaded", async () => {
        const params = new URLSearchParams(window.location.search);
        currentEventId = params.get("id");

        if (!currentEventId) {
            document.body.innerHTML = "<h1>Error: No se especificó el evento.</h1>";
            return;
        }

        initUI();
        try {
            await ensureAuth();
        } catch (e) {
            console.error("Plano: error de autenticación:", e);
            alert("No se pudo iniciar sesión para cargar el plano: " + e.message);
            return;
        }
        await loadData();

        const printMode = params.get("imprimir");
        if (printMode && currentEvent) {
            if (!mapTables.some(t => t.assignment)) {
                alert("Este evento todavía no tiene las mesas colocadas. Colócalas y pulsa Guardar.");
                return;
            }
            printPlan({ forClients: printMode === "clientes", sameWindow: true });
        }
    });

    // Las reglas de Firestore exigen sesión: reutiliza la que haya o abre una anónima
    async function ensureAuth() {
        const auth = firebase.auth();
        const user = await new Promise((resolve, reject) => {
            const unsubscribe = auth.onAuthStateChanged(u => { unsubscribe(); resolve(u); }, reject);
        });
        if (!user) await auth.signInAnonymously();
    }

    async function loadData() {
        try {
            // Load Event
            const doc = await eventosRef.doc(currentEventId).get();
            if (!doc.exists) {
                alert("Evento no encontrado");
                window.close();
                return;
            }
            currentEvent = { id: doc.id, ...doc.data() };

            const dateStr = currentEvent.fecha || "";
            document.getElementById("evtTitle").textContent = currentEvent.nombre || "Sin nombre";
            document.getElementById("evtSubtitle").textContent = dateStr;

            // Load Existing Map
            mapTables = currentEvent.layout || [];
            mapTables.forEach(t => { if (t.assignment === undefined) delete t.assignment; });

            setSalon(mapTables.find(t => t.type === "salon")?.salon);

            // Load Participants
            const snap = await participantesRef.where("eventoId", "==", currentEventId).get();
            currentParticipants = [];
            snap.forEach(d => {
                const p = d.data();
                p.id = d.id;
                // [FIX] Exclude cancelled participants from seating plan
                if (!p.estado || !p.estado.startsWith('anulado')) {
                    currentParticipants.push(p);
                }
            });

            // Load Salon Dimensions
            await loadSalonDimensions(currentEvent.salonId);

            // Initial Render
            refreshAll();
            applyZoom(false);

        } catch (e) {
            console.error(e);
            alert("Error cargando datos: " + e.message);
        }
    }

    async function loadSalonDimensions(salonId) {
        if (!salonId) return;
        try {
            const configDoc = await db.collection("master_data").doc("CONFIG_SALONES").get();
            if (configDoc.exists) {
                salonConfigData = configDoc.data();
                // Find visible salon match
                let found = null;
                let hotelName = "";
                // Normalize search
                const search = (salonId || "").trim();

                // salonConfigData structure: { HotelName: [ { nombre: "X", m2: 123 }, ... ] }
                Object.keys(salonConfigData).forEach(hotel => {
                    const salons = salonConfigData[hotel] || [];
                    // Match by name exact or included? Often salonId IS the name.
                    const match = salons.find(s => s.nombre === search);
                    if (match) {
                        found = match;
                        hotelName = hotel;
                    }
                });

                if (found) {
                    const m2 = found.m2 || found.metros || "N/A";
                    const paxCap = found.pax || found.capacidad || "N/A";
                    document.getElementById("evtSubtitle").textContent += ` | ${hotelName} - ${found.nombre} [${m2} m² | Max ${paxCap} pax]`;
                }
            }
        } catch (e) {
            console.warn("Failed to load salon config", e);
        }
    }

    function initUI() {
        document.getElementById("btnAddRound")?.addEventListener("click", () => addTable("round"));
        document.getElementById("btnAddSquare")?.addEventListener("click", () => addTable("square"));
        document.getElementById("btnAddRect")?.addEventListener("click", () => addTable("rect"));
        document.getElementById("btnAutoLayout")?.addEventListener("click", autoGenerateLayout);
        const fileInput = document.getElementById("filePlano");
        const selSalon = document.getElementById("selSalon");
        if (selSalon) {
            Object.entries(SALONES).forEach(([id, s]) => selSalon.add(new Option(s.nombre, id)));
            selSalon.addEventListener("change", () => { setSalon(selSalon.value); refreshAll(); applyZoom(false); });
        }
        document.getElementById("btnZoom")?.addEventListener("click", () => applyZoom(zoom === 1));
        document.getElementById("btnPrintPlan")?.addEventListener("click", () => printPlan());
        document.getElementById("btnLoadPlan")?.addEventListener("click", () => fileInput?.click());
        fileInput?.addEventListener("change", loadPlanFile);
        document.getElementById("btnSaveMap")?.addEventListener("click", saveMap);

        document.getElementById("searchUnassigned")?.addEventListener("input", (e) => {
            unassignedFilter = e.target.value.toLowerCase();
            renderSidebar();
        });

        const canvas = document.getElementById("mapCanvas");
        if (canvas) {
            canvas.addEventListener("mousedown", mapDragStart);
            canvas.addEventListener("mousemove", mapDragMove);
            canvas.addEventListener("mouseup", mapDragEnd);
            canvas.addEventListener("mouseleave", mapDragEnd);
            canvas.addEventListener("dragover", e => e.preventDefault());
        }
    }

    // --- Salón de fondo (js/salones-guadiana.js, medidas en metros) ---
    const SALONES = window.SALONES_GUADIANA || {};
    const PX_M = 48;     // píxeles por metro
    const BORDE_M = 1;   // margen alrededor del salón, donde se ven puertas y pasillos
    let zoom = 1;

    // Medidas reales de las mesas en metros (del plano en papel de Fin de Año 2026)
    const rectLength = pax => pax <= 5 ? 2.1 : pax <= 8 ? 2.7 : pax <= 11 ? 3.4 : 4.2;
    function realSize(type, pax) {
        const [w, h] = type === "round" ? [1.8, 1.8] : type === "square" ? [0.8, 0.8] : [rectLength(pax), 1.6];
        return { customWidth: Math.round(w * PX_M), customHeight: Math.round(h * PX_M), real: true };
    }

    const isDecor = t => t.type === "zona" || t.type === "salon";
    const currentSalon = () => mapTables.find(t => t.type === "salon" && SALONES[t.salon]);

    function getLayer() {
        const canvas = document.getElementById("mapCanvas");
        let layer = document.getElementById("mapLayer");
        if (!layer) {
            layer = document.createElement("div");
            layer.id = "mapLayer";
            layer.style.cssText = "position:absolute; left:0; top:0; transform-origin:0 0;";
            canvas.innerHTML = "";
            canvas.appendChild(layer);
        }
        return layer;
    }

    // Cada salón tiene su fondo: sale del salón elegido en el evento
    function eventSalon() {
        if (/cumbria/i.test(currentEvent?.hotel || "")) return "";
        const name = String(currentEvent?.salonId || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const KEYS = { alarcos: /alarcos/, toledo: /toledo/, granada: /granada/, calatrava: /calatrava/, carmen: /carmen/, ciruela: /ciruela/, santamaria: /(santa|sta\.?)\s*maria/ };
        const hits = Object.keys(KEYS).filter(k => SALONES[k] && KEYS[k].test(name));
        return hits.length === 1 ? hits[0] : "";
    }

    function setSalon(id) {
        id = eventSalon() || id;
        const fixed = (SALONES[id]?.fijos || []).map(f => f.texto);
        mapTables = mapTables.filter(t => t.type !== "salon" && !(t.type === "zona" && fixed.includes(t.label)));
        if (SALONES[id]) mapTables.unshift({ id: "salon_fondo", type: "salon", salon: id, label: SALONES[id].nombre, x: 0, y: 0, seats: 0 });
    }

    function salonSize(s) {
        return { w: Math.round((s.ancho + BORDE_M * 2) * PX_M), h: Math.round((s.alto + BORDE_M * 2) * PX_M) };
    }

    function salonSvg(s) {
        const { w, h } = salonSize(s);
        return `<svg width="${w}" height="${h}" viewBox="${s.x0 - BORDE_M} ${s.y0 - BORDE_M} ${s.ancho + BORDE_M * 2} ${s.alto + BORDE_M * 2}" style="display:block">
            <polygon points="${s.planta.map(p => p.join(",")).join(" ")}" fill="#fff"/>
            <path d="${s.d}" fill="none" stroke="#475569" stroke-width="0.05"/>
            ${s.columnas.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#475569"/>`).join("")}
            ${(s.fijos || []).map(fixedSvg).join("")}
        </svg>`;
    }

    // Barra, puertas y salidas: parte fija del salón
    function fixedSvg(f) {
        const color = { barra: "#92400e", salida: "#15803d", escenario: "#1e293b" }[f.tipo] || "#334155";
        const text = (x, y, size, extra = "") => `<text x="${x}" y="${y}" fill="#fff" font-size="${size}" font-weight="700" text-anchor="middle" dominant-baseline="central" ${extra}>${f.texto}</text>`;
        if (f.puntos) return `<polygon points="${f.puntos.map(p => p.join(",")).join(" ")}" fill="${color}"/>${text(f.rotulo[0], f.rotulo[1], 0.28)}`;
        const [x, y, w, h] = f.caja, cx = x + w / 2, cy = y + h / 2;
        return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="0.06" fill="${color}"/>${text(cx, cy, f.tipo === "escenario" ? 0.45 : 0.25, h > w ? `transform="rotate(-90 ${cx} ${cy})"` : "")}`;
    }

    // Lo que rodea al salón (cocina, pasillos, aseos...): solo se ve con "Ver todo"
    function surroundSvg(s) {
        const [x0, y0, x1, y1] = s.vista, w = x1 - x0, h = y1 - y0;
        return `<svg class="salon-entorno" width="${Math.round(w * PX_M)}" height="${Math.round(h * PX_M)}" viewBox="${x0} ${y0} ${w} ${h}"
            style="left:${Math.round((x0 - s.x0 + BORDE_M) * PX_M)}px; top:${Math.round((y0 - s.y0 + BORDE_M) * PX_M)}px">
            <path d="${s.entorno}" fill="none" stroke="#94a3b8" stroke-width="0.06"/>
            ${s.rotulos.map(([x, y, t]) => `<text x="${x}" y="${y}" font-size="0.85" font-weight="600" fill="#166534" stroke="#f1f5f9" stroke-width="0.25" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${t}</text>`).join("")}
        </svg>`;
    }

    // Tamaño real de todo lo dibujado, sin zoom
    function contentSize() {
        const s = currentSalon();
        const base = s ? salonSize(SALONES[s.salon]) : { w: 0, h: 0 };
        mapTables.filter(t => t.type !== "salon").forEach(t => {
            base.w = Math.max(base.w, t.x + (t.customWidth || 120) + 10);
            base.h = Math.max(base.h, t.y + (t.customHeight || 80) + 10);
        });
        return base;
    }

    function applyZoom(fit) {
        const canvas = document.getElementById("mapCanvas");
        const s = fit && currentSalon() && SALONES[currentSalon().salon];
        let size = contentSize(), offX = 0, offY = 0;
        if (s && s.vista) {
            const [x0, y0, x1, y1] = s.vista;
            size = { w: (x1 - x0) * PX_M, h: (y1 - y0) * PX_M };
            offX = (s.x0 - BORDE_M - x0) * PX_M;
            offY = (s.y0 - BORDE_M - y0) * PX_M;
        }
        getLayer().classList.toggle("con-entorno", !!(s && s.vista));
        zoom = fit && size.w ? Math.min(1, (canvas.clientWidth - 4) / size.w, (canvas.clientHeight - 4) / size.h) : 1;
        const layer = getLayer();
        layer.style.transform = `scale(${zoom})`;
        layer.style.left = (currentSalon() ? Math.max(0, Math.floor((canvas.clientWidth - size.w * zoom) / 2)) : 0) + Math.round(offX * zoom) + "px";
        layer.style.top = Math.round(offY * zoom) + "px";
        const btn = document.getElementById("btnZoom");
        if (btn) btn.textContent = zoom < 1 ? "🔍 Tamaño normal" : "🔍 Ver todo";
    }

    // forClients: solo números de mesa, sin nombres. sameWindow: abierto desde el menú Imprimir del evento
    function printPlan({ forClients = false, sameWindow = false } = {}) {
        if (!mapTables.length) { alert("No hay nada que imprimir todavía."); return; }
        const { w, h } = contentSize();
        const landscape = w > h;
        const a3 = confirm("¿En qué papel vas a imprimir?\n\nAceptar = A3 (se leen mejor los nombres)\nCancelar = A4");
        // Hoja con márgenes de 10 mm, menos el título
        const [pw, ph] = a3 ? (landscape ? [1500, 980] : [1040, 1440]) : (landscape ? [1040, 640] : [710, 965]);
        const scale = Math.min(pw / w, ph / h);
        const win = sameWindow ? window : window.open("", "_blank");
        if (!win) { alert("El navegador ha bloqueado la ventana de impresión. Permite las ventanas emergentes."); return; }
        // Copia los estilos ya cargados para no depender de una descarga antes de imprimir
        const css = [...document.styleSheets].filter(x => /grandes-eventos-map/.test(x.href || ""))
            .flatMap(x => [...x.cssRules].map(r => r.cssText)).join("\n");
        const title = document.getElementById("evtTitle").textContent;
        const s = currentSalon();
        const layer = getLayer().cloneNode(true);   // antes de escribir: puede ser esta misma ventana
        const subtitle = [currentEvent?.fecha?.split("-").reverse().join("/"), s && `Salón ${SALONES[s.salon].nombre}`].filter(Boolean).join(" · ");
        win.document.write(`<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title></title>
            <style>${css}</style>
            <style>
                @page { size: ${a3 ? "A3" : "A4"} ${landscape ? "landscape" : "portrait"}; margin: 10mm; }
                body { margin: 0; font-family: 'Segoe UI', system-ui, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
                h1 { font-size: 17px; margin: 0; } p { font-size: 12px; margin: 2px 0 8px; color: #475569; }
                .hoja { position: relative; width: ${Math.floor(w * scale)}px; height: ${Math.floor(h * scale)}px; overflow: hidden; margin: 0 auto; }
                .map-table { box-shadow: none; }
            </style></head><body><h1></h1><p></p><div class="hoja"></div></body></html>`);
        win.document.close();
        win.document.title = `Plano - ${title}`;
        win.document.querySelector("h1").textContent = title;
        win.document.querySelector("p").textContent = forClients ? "Busque en el plano el número de su mesa" : subtitle;
        const copy = win.document.importNode(layer, true);
        copy.style.transform = `scale(${scale})`;
        copy.style.left = "0";
        copy.style.top = "0";
        copy.classList.remove("con-entorno");
        if (forClients) {
            copy.classList.add("para-clientes");
            copy.querySelectorAll(".mt-name, .mt-tag, .mt-pax").forEach(x => x.remove());
            copy.querySelectorAll("[title]").forEach(x => x.removeAttribute("title"));
            win.document.body.style.textAlign = "center";
            win.document.querySelector("h1").style.cssText = "font-size:28px; font-weight:700;";
            win.document.querySelector("p").style.cssText = "font-size:17px; margin:4px 0 10px;";
        }
        win.document.querySelector(".hoja").appendChild(copy);
        setTimeout(() => { win.focus(); win.print(); }, 700);
    }

    function refreshAll() {
        const sel = document.getElementById("selSalon");
        if (sel) {
            sel.value = currentSalon()?.salon || "";
            sel.style.display = eventSalon() ? "none" : ""; // solo se elige si el evento no tiene un salón conocido
        }
        renderMap();
        renderSidebar();
    }

    // --- Sidebar Logic ---
    function renderSidebar() {
        const container = document.getElementById("unassignedList");
        if (!container) return;
        container.innerHTML = "";

        // Find Unassigned (Participant Logic needs to account for SPLIT assignments)
        // If p.id is assigned to ANY table, they are considered assigned?
        // Yes, even if split. If a participant ID is in mapTables, they are placed.
        const assignedIds = mapTables.map(t => t.assignment).filter(x => x);
        const unassigned = currentParticipants.filter(p => !assignedIds.includes(p.id));

        const filtered = unassigned.filter(p =>
            (p.titular || "").toLowerCase().includes(unassignedFilter) ||
            (p.referencia || p.paygoldRef || "").toLowerCase().includes(unassignedFilter)
        );

        if (filtered.length === 0) {
            container.innerHTML = `<div style="text-align:center; color:#94a3b8; font-size:12px; margin-top:20px;">No hay participantes sin mesa.</div>`;
            return;
        }

        filtered.forEach(p => {
            const el = document.createElement("div");
            el.className = "booking-card";
            el.draggable = true;
            el.style.cssText = `
                background: white; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; cursor: grab;
                box-shadow: 0 1px 2px rgba(0,0,0,0.05); transition: transform 0.1s;
            `;

            const totalPax = (p.adultos || 0) + (p.ninos || 0);

            el.innerHTML = `
                <div style="font-weight:600; font-size:13px; color:#334155; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    ${p.titular}
                </div>
                <div style="display:flex; justify-content:space-between; margin-top:4px; font-size:11px; color:#64748b;">
                    <span>${p.referencia || p.paygoldRef ? `Ref: ${p.referencia || p.paygoldRef}` : ''}</span>
                    <span style="background:#e0f2fe; color:#0369a1; padding:1px 4px; border-radius:4px; font-weight:bold;">${totalPax} pax</span>
                </div>
            `;

            el.addEventListener("dragstart", (e) => {
                e.dataTransfer.setData("application/json", JSON.stringify(p));
                e.dataTransfer.effectAllowed = "copy";
                el.style.opacity = "0.5";
            });
            el.addEventListener("dragend", () => { el.style.opacity = "1"; });

            container.appendChild(el);
        });
    }

    // --- Map Logic ---
    function renderMap() {
        getLayer().innerHTML = "";
        mapTables.forEach(t => renderTableElement(t));
    }

    function addTable(type) {
        const id = "tbl_" + Date.now();
        const t = {
            id,
            type,
            x: 50,
            y: 50,
            label: (mapTables.filter(m => !isDecor(m)).length + 1).toString(),
            seats: type === 'rect' ? 12 : (type === 'round' ? 10 : 4),
            assignment: null
        };
        if (currentSalon()) Object.assign(t, realSize(type, t.seats));
        mapTables.push(t);
        renderTableElement(t);
    }

    function renderTableElement(t) {
        const canvas = getLayer();
        const el = document.createElement("div");
        if (t.type === "salon") {
            if (!SALONES[t.salon]) return;
            el.className = "salon-fondo";
            el.innerHTML = surroundSvg(SALONES[t.salon]) + salonSvg(SALONES[t.salon]);
            canvas.prepend(el);
            return;
        }
        el.id = t.id;
        el.className = `map-table ${t.type}`;

        const p = t.assignment ? currentParticipants.find(x => x.id === t.assignment) : null;
        const currentPax = p ? ((p.adultos || 0) + (p.ninos || 0)) : 0;

        // t.pax: personas de esta mesa cuando un grupo ocupa varias
        const isSplit = t.label.includes(".");
        const tablePax = p ? (t.pax || (isSplit ? t.seats : currentPax)) : 0;
        const isOver = tablePax > t.seats;

        const DEFAULT_SIZE = { rect: [120, 60], square: [70, 70], round: [80, 80] };
        const [defW, defH] = DEFAULT_SIZE[t.type] || DEFAULT_SIZE.round;
        el.style.width = (t.customWidth || defW) + "px";
        el.style.height = (t.customHeight || defH) + "px";
        el.style.left = t.x + "px";
        el.style.top = t.y + "px";
        el.dataset.id = t.id;

        if (t.type === "zona") {
            if ((t.customHeight || 0) > (t.customWidth || 0)) el.classList.add("is-vertical");
            if (t.tono === "salida") el.classList.add("is-salida");
            el.textContent = t.label;
            el.addEventListener("dblclick", (e) => {
                e.stopPropagation();
                if (confirm(`¿Quitar "${t.label}" del plano?`)) { mapTables = mapTables.filter(x => x.id !== t.id); refreshAll(); }
            });
            canvas.appendChild(el);
            return;
        }

        if (t.customHeight >= 76 && t.customWidth >= 90) el.classList.add("is-large");
        if (t.customHeight > t.customWidth * 1.15) el.classList.add("is-tall");
        if (t.customWidth >= 140) el.classList.add("is-wide");
        if (!p) el.classList.add("is-empty");
        if (isOver) el.classList.add("is-over");
        if (p && isSplit) el.classList.add("group-" + ((parseInt(t.label) || 0) % 2));

        if (p) {
            const ninos = parseInt(p.ninos) || 0;
            const paxText = isOver
                ? `${tablePax} en ${t.seats} plazas`
                : `${tablePax} pax${ninos && !isSplit ? ` · ${ninos} niñ.` : ""}`;
            el.innerHTML = `
                <div class="mt-num">${t.label}</div>
                <div class="mt-name">${p.titular}</div>
                <div class="mt-pax">${paxText}</div>
            `;
            if (t.real && t.type === "square") {
                // Mesa pequeña a escala: número y personas dentro, nombre debajo
                el.innerHTML = `
                    <div class="mt-num">${t.label}</div>
                    <div class="mt-pax">${isOver ? `${tablePax}/${t.seats}` : `${tablePax} pax`}</div>
                    <div class="mt-tag">${p.titular}</div>
                `;
            }
            el.title = `Mesa ${t.label} · ${p.titular} (${p.adultos || 0} adultos, ${ninos} niños)`;
        } else {
            el.innerHTML = `
                <div class="mt-num">${t.label}</div>
                <div class="mt-pax">${t.seats} pax</div>
            `;
        }

        if (t.real && t.type === "square") {
            el.classList.add("is-real");
            if (t.giro) el.classList.add("is-giro");
            if (t.arriba) el.classList.add("is-tag-arriba");
            const shape = document.createElement("div");
            shape.className = "mt-shape";
            el.prepend(shape);
        }

        // Handlers
        el.addEventListener("dragover", (e) => { e.preventDefault(); el.style.transform = "scale(1.05)"; });
        el.addEventListener("dragleave", (e) => { el.style.transform = "scale(1)"; });
        el.addEventListener("drop", (e) => {
            e.preventDefault();
            el.style.transform = "scale(1)";
            const data = e.dataTransfer.getData("application/json");
            try {
                const droppedP = JSON.parse(data);
                if (droppedP && droppedP.id) assignParticipant(t.id, droppedP.id);
            } catch (err) { }
        });
        el.addEventListener("dblclick", (e) => {
            e.stopPropagation();
            const action = prompt(`Mesa ${t.label}\n\n1. Editar Nombre\n2. Editar Capacidad\n3. Desasignar`, "1");
            if (action === "1") {
                const newName = prompt("Nuevo nombre:", t.label);
                if (newName) { t.label = newName; refreshAll(); }
            } else if (action === "2") {
                const newSeats = prompt("Capacidad:", t.seats);
                const n = parseInt(newSeats);
                if (!isNaN(n) && n > 0) { t.seats = n; refreshAll(); }
            } else if (action === "3") {
                // Remove logic
                if (t.assignment) {
                    if (confirm("¿Desasignar?")) { t.assignment = null; refreshAll(); }
                } else {
                    if (confirm("¿Borrar mesa?")) { mapTables = mapTables.filter(x => x.id !== t.id); refreshAll(); }
                }
            }
        });

        canvas.appendChild(el);
    }

    function assignParticipant(tableId, pId) {
        // If manual drop, assume single table assignment for now
        // Clear previous single table assignment
        const existing = mapTables.find(mt => mt.assignment === pId && !mt.label.includes("."));
        if (existing) existing.assignment = null;

        const table = mapTables.find(t => t.id === tableId);
        if (table) {
            table.assignment = pId;
            refreshAll();
        }
    }

    function mapDragStart(e) {
        const target = e.target.closest(".map-table");
        if (target) {
            isDraggingTable = true;
            dragTarget = target;
            const rect = dragTarget.getBoundingClientRect();
            dragOffset.x = e.clientX - rect.left;
            dragOffset.y = e.clientY - rect.top;
            dragTarget.classList.add("selected");
            e.preventDefault();
        }
    }

    function mapDragMove(e) {
        if (!isDraggingTable || !dragTarget) return;
        const layerRect = getLayer().getBoundingClientRect();
        // Cuenta el desplazamiento y el zoom del lienzo y ajusta a una rejilla de 10 px para alinear
        let x = (e.clientX - layerRect.left - dragOffset.x) / zoom;
        let y = (e.clientY - layerRect.top - dragOffset.y) / zoom;
        const grid = currentSalon() ? 5 : 10; // con salón, 10 cm
        x = Math.max(0, Math.round(x / grid) * grid);
        y = Math.max(0, Math.round(y / grid) * grid);
        dragTarget.style.left = x + "px";
        dragTarget.style.top = y + "px";
        const t = mapTables.find(m => m.id === dragTarget.dataset.id);
        if (t) { t.x = x; t.y = y; }
    }

    function mapDragEnd(e) {
        if (isDraggingTable && dragTarget) {
            dragTarget.classList.remove("selected");
            isDraggingTable = false;
            dragTarget = null;
        }
    }

    // ["1.1".."1.5"] -> "1.1 a 1.5"; si no son correlativas, separadas por comas
    function formatMesas(labels) {
        const sorted = labels.map(String).sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
        const parts = sorted.map(l => l.match(/^(\d+)\.(\d+)$/));
        const isRange = sorted.length > 2 && parts.every((m, i) =>
            m && m[1] === parts[0][1] && Number(m[2]) === Number(parts[0][2]) + i);
        return isRange ? `${sorted[0]} a ${sorted[sorted.length - 1]}` : sorted.join(", ");
    }

    async function saveMap() {
        if (!currentEventId) return;
        if (!currentEvent) {
            // Sin datos cargados, guardar borraría el plano existente
            alert("El plano todavía no se ha cargado. No se ha guardado nada.");
            return;
        }
        try {
            const cleanLayout = JSON.parse(JSON.stringify(mapTables));
            await eventosRef.doc(currentEventId).update({ layout: cleanLayout });

            // Sync mesa assignments to participants
            const batch = db.batch();

            // Cada participante recibe su mesa, o todas si el grupo ocupa varias
            currentParticipants.forEach(p => {
                const labels = mapTables.filter(t => t.assignment === p.id).map(t => t.label);
                batch.update(participantesRef.doc(p.id), { mesa: formatMesas(labels) });
            });

            await batch.commit();

            alert("Plano guardado correctamente.");
            try {
                if (window.opener && !window.opener.closed && window.opener.onMapSaved) {
                    window.opener.onMapSaved();
                }
            } catch (ex) { console.warn(ex); }
        } catch (e) {
            console.error(e);
            alert("Error al guardar plano: " + e.message);
        }
    }

    // --- Cargar un plano desde archivo ---
    // { "tipo": "mesachef-plano", "zonas": [{ "texto", "puesto": [x, y, ancho, alto] }], "mesas": [{ "titular", "forma", "puestos": [[x, y, ancho, alto], ...] }] }
    // Varios puestos = un grupo repartido en varias mesas. El archivo no va en el repositorio (nombres de clientes).
    async function loadPlanFile(e) {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        if (!currentEvent) { alert("Espera a que se cargue el evento."); return; }
        let plan;
        try { plan = JSON.parse(await file.text()); } catch (err) { plan = null; }
        if (!plan || plan.tipo !== "mesachef-plano" || !Array.isArray(plan.mesas)) {
            alert("Ese archivo no es un plano de MesaChef.");
            return;
        }
        if (mapTables.length && !confirm("Esto sustituye las mesas que hay ahora en pantalla. ¿Continuar?")) return;

        // Con "unidad": "m", los puestos van en metros desde la esquina superior izquierda del salón
        if (plan.unidad === "m") {
            const toPx = ([x, y, w, h]) => [(x + BORDE_M) * PX_M, (y + BORDE_M) * PX_M, w * PX_M, h * PX_M].map(Math.round);
            [...plan.mesas.map(m => m.puestos || []), ...(plan.zonas || []).map(z => [z.puesto])].forEach(list =>
                list.forEach(s => { if (Array.isArray(s)) s.splice(0, 4, ...toPx(s)); }));
        }
        const { tables, notInEvent, notInPlan } = buildFromPlan(plan.mesas, currentParticipants);
        // Referencias de la sala (escenario, puerta, ventanas): se mueven como una mesa, sin plazas
        const fixed = (SALONES[eventSalon() || plan.salon]?.fijos || []).map(f => f.texto);
        const zones = (Array.isArray(plan.zonas) ? plan.zonas : [])
            .filter(z => z && !fixed.includes(z.texto)) // lo que ya lleva dibujado el salón no se repite
            .filter(z => z && Array.isArray(z.puesto) && z.puesto.length >= 4 && z.puesto.every(Number.isFinite))
            .map((z, i) => ({
                id: `zona_${i + 1}_${Date.now()}`, type: "zona", label: String(z.texto || "").slice(0, 40),
                x: z.puesto[0], y: z.puesto[1], customWidth: z.puesto[2], customHeight: z.puesto[3], seats: 0,
                ...(z.tono === "salida" ? { tono: "salida" } : {}),
            }));
        const keepSalon = plan.salon || currentSalon()?.salon;
        mapTables = [...zones, ...tables];
        setSalon(keepSalon);
        refreshAll();
        applyZoom(false);
        const msg = ["Plano cargado. Mueve las mesas que quieras y pulsa Guardar."];
        if (notInPlan.length) msg.push("Sin mesa (están a la izquierda):\n- " + notInPlan.join("\n- "));
        if (notInEvent.length) msg.push("Están en el plano, pero no en el evento:\n- " + notInEvent.join("\n- "));
        alert(msg.join("\n\n"));
    }

    function buildFromPlan(entries, participants) {
        const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .toUpperCase().replace(/[^A-Z0-9]+/g, " ").trim();
        const used = new Set();
        const found = new Map();
        const take = (entry, test) => {
            const hits = participants.filter(p => !used.has(p.id) && test(norm(p.titular)));
            if (hits.length !== 1) return;
            used.add(hits[0].id);
            found.set(entry, hits[0]);
        };
        // Primero los nombres idénticos; después los que empiezan igual (p. ej. "ANA RUIZ" y "ANA RUIZ/LUIS GIL")
        entries.forEach(en => { const n = norm(en.titular); take(en, x => x === n); });
        entries.filter(en => !found.has(en)).forEach(en => {
            const n = norm(en.titular);
            if (n) take(en, x => x && (x.startsWith(n + " ") || n.startsWith(x + " ")));
        });

        const stamp = Date.now();
        const tables = [];
        const notInEvent = [];
        let number = 0;
        entries.forEach(en => {
            const p = found.get(en);
            if (!p) { notInEvent.push(String(en.titular)); return; }
            const type = ["round", "square", "rect"].includes(en.forma) ? en.forma : "rect";
            const total = (parseInt(p.adultos) || 0) + (parseInt(p.ninos) || 0);
            const spots = (en.puestos || []).filter(s => Array.isArray(s) && s.length >= 4 && s.every(Number.isFinite));
            if (!spots.length) { used.delete(p.id); return; }
            number++;
            spots.forEach(([x, y, w, h], i) => {
                const split = spots.length > 1;
                const pax = Math.floor(total / spots.length) + (i < total % spots.length ? 1 : 0);
                const t = {
                    id: `plan_${number}_${i + 1}_${stamp}`, type, x, y, customWidth: w, customHeight: h,
                    label: split ? `${number}.${i + 1}` : String(number),
                    seats: type === "round" ? Math.max(10, pax) : (type === "square" ? Math.max(4, pax) : pax),
                    assignment: p.id
                };
                if (split) t.pax = pax;
                if (en.real) t.real = true;
                if (en.giro) t.giro = true;
                if (en.arriba) t.arriba = true;
                tables.push(t);
            });
        });
        const notInPlan = participants.filter(p => !used.has(p.id)).map(p => p.titular || "Sin nombre");
        return { tables, notInEvent, notInPlan };
    }

    // Reparte la sala como el plano en papel: grupos grandes (buses) en columnas de redondas
    // a la izquierda; a la derecha las rectangulares arriba y las cuadradas abajo.
    // Hasta 4 personas -> cuadrada; de 5 a 16 -> una rectangular; más de 16 -> redondas de 10.
    function buildAutoLayout(paxList, canvas) {
        const cell = canvas.cell || { round: 92, large: 170, medium: 130, small: 98, row: 0 };
        const MARGIN = 16, GAP = 10, ROUND = cell.round, ZONE_GAP = 28;
        const W = canvas.clientWidth - MARGIN * 2;
        const H = canvas.clientHeight - MARGIN * 2;
        const stamp = Date.now();
        const tables = [];
        const people = p => (parseInt(p.adultos) || 0) + (parseInt(p.ninos) || 0);
        const add = (t) => tables.push({ id: `gen_${t.label}_${stamp}`, ...t });

        const big = paxList.filter(p => people(p) > 16);
        const rest = paxList.filter(p => people(p) <= 16);
        let number = 1;

        // 1) Grupos grandes: una columna por grupo (o filas a todo el ancho si no caben)
        const rowsPerCol = Math.max(5, Math.floor((H + GAP) / (ROUND + GAP)));
        const colsNeeded = big.reduce((n, p) => n + Math.ceil(Math.ceil(people(p) / 10) / rowsPerCol), 0);
        const inColumns = colsNeeded * (ROUND + GAP) <= W * 0.4;
        let left = MARGIN, top = MARGIN;
        let col = 0, row = 0;
        const perRow = Math.floor((W + GAP) / (ROUND + GAP));

        big.forEach(p => {
            const total = people(p);
            const count = Math.ceil(total / 10);
            for (let i = 0; i < count; i++) {
                if (inColumns ? (row >= rowsPerCol) : (col >= perRow)) {
                    if (inColumns) { row = 0; col++; } else { col = 0; row++; }
                }
                add({
                    type: "round", label: `${number}.${i + 1}`, seats: 10, assignment: p.id,
                    pax: Math.floor(total / count) + (i < total % count ? 1 : 0),
                    x: MARGIN + col * (ROUND + GAP), y: MARGIN + row * (ROUND + GAP),
                    customWidth: ROUND, customHeight: ROUND
                });
                if (inColumns) row++; else col++;
            }
            if (inColumns) { col++; row = 0; }
            number++;
        });
        if (big.length) {
            if (inColumns) left = MARGIN + col * (ROUND + GAP) + ZONE_GAP;
            else top = MARGIN + (row + 1) * (ROUND + GAP) + ZONE_GAP;
        }

        // 2) Resto: bloques alineados que llenan el ancho disponible
        const zoneW = MARGIN + W - left;
        const colsFor = minWidth => Math.max(1, Math.floor((zoneW + GAP) / (minWidth + GAP)));
        const large = rest.filter(p => people(p) > 8);
        const medium = rest.filter(p => people(p) > 4 && people(p) <= 8);
        const small = rest.filter(p => people(p) <= 4);
        // Alto de fila ajustado para que quepa toda la sala sin bajar, sin perder legibilidad
        const totalRows = Math.ceil(large.length / colsFor(cell.large)) + Math.ceil(medium.length / colsFor(cell.medium)) + Math.ceil(small.length / colsFor(cell.small));
        const rowHeight = cell.row || Math.min(84, Math.max(66, Math.floor((MARGIN + H - top - 20) / Math.max(1, totalRows)) - GAP));
        const placeBlock = (list, type, minWidth, height) => {
            if (!list.length) return;
            const cols = colsFor(minWidth);
            const width = Math.floor((zoneW - GAP * (cols - 1)) / cols);
            list.forEach((p, i) => add({
                type, label: String(number++), assignment: p.id,
                seats: type === "square" ? 4 : people(p),
                x: left + (i % cols) * (width + GAP),
                y: top + Math.floor(i / cols) * (height + GAP),
                customWidth: width, customHeight: height
            }));
            top += Math.ceil(list.length / cols) * (height + GAP) + 10;
        };
        placeBlock(large, "rect", cell.large, rowHeight);
        placeBlock(medium, "rect", cell.medium, rowHeight);
        placeBlock(small, "square", cell.small, rowHeight);
        return tables;
    }

    // Montaje en calles, como el plano en papel del Salón Puerta de Alarcos: rectangulares a lo largo,
    // de la fachada hacia el escenario; cuadradas en rombo a continuación; grupos grandes en columnas de
    // redondas. Medidas en metros. Devuelve null si no caben, y entonces se usa el reparto normal.
    function buildLanes(paxList, salon) {
        const c = salon.calles, stamp = Date.now();
        const GAP = 0.8, ROUND = 1.8, ROUND_STEP = 2.35, SQUARE = 0.8, HALF_DIAG = 0.57;
        const people = p => (parseInt(p.adultos) || 0) + (parseInt(p.ninos) || 0);
        const px = m => Math.round(m * PX_M);
        const make = (p, type, cx, cy, w, h, more) => ({
            type, assignment: p.id, x: px(cx - w / 2 - salon.x0 + BORDE_M), y: px(cy - h / 2 - salon.y0 + BORDE_M),
            customWidth: px(w), customHeight: px(h), real: true, ...more
        });

        const big = paxList.filter(p => people(p) > 16);
        const large = paxList.filter(p => people(p) > 8 && people(p) <= 16);
        const medium = paxList.filter(p => people(p) > 4 && people(p) <= 8);
        const small = paxList.filter(p => people(p) <= 4);
        const groups = [];   // [{ order, tables }], un grupo por participante

        // Grupos grandes: cada uno en un bloque de 4 redondas de 12, juntas, si caben así.
        // Si no, en columnas de redondas de 10: cada grupo en la suya si se puede; si no, seguidas.
        const blocks = c.bloques || [];
        const inBlocks = big.length <= blocks.length && big.every(p => people(p) <= 48);
        const ys = [];
        for (let y = c.fondo - 1.6; y >= c.tope + 1.2; y -= ROUND_STEP) ys.push(y);
        const count = p => Math.ceil(people(p) / 10);
        const ownColumn = big.length <= c.redondas.length && big.every(p => count(p) <= ys.length);
        let slot = 0;
        for (const [i, p] of big.entries()) {
            if (inBlocks) {
                const total = people(p), n = Math.ceil(total / 12);
                groups.push({ order: -1000 + i, tables: blocks[i].slice(0, n).map(([x, y], k) =>
                    make(p, "round", x, y, ROUND, ROUND, { seats: 12, pax: Math.floor(total / n) + (k < total % n ? 1 : 0) })) });
                continue;
            }
            if (ownColumn) slot = i * ys.length;
            const n = count(p), total = people(p), list = [];
            for (let k = 0; k < n; k++, slot++) {
                const x = c.redondas[Math.floor(slot / ys.length)];
                if (x === undefined) return null;
                list.push(make(p, "round", x, ys[slot % ys.length], ROUND, ROUND, { seats: 10, pax: Math.floor(total / n) + (k < total % n ? 1 : 0) }));
            }
            groups.push({ order: -1000 + i, tables: list });
        }

        // Resto: cada calle se llena desde la fachada; "free" es hasta dónde queda libre
        const lanes = c.mesas.map((x, i) => ({ x, i, free: c.fondo, blocked: c.libres.filter(b => b[0] === i) }));
        const start = (lane, length) => {
            let y = lane.free;
            for (const [, from, to] of lane.blocked) if (y > from && y - length < to) y = from;
            return y;
        };
        const freest = (length, list) => list.reduce((a, b) => start(b, length) > start(a, length) + 0.01 ? b : a);
        const putRect = (p, lane) => {
            const length = rectLength(people(p)), y = start(lane, length);
            groups.push({ order: lane.i * 100 - y, tables: [make(p, "rect", lane.x, y - length / 2, 1.6, length, { seats: people(p) })] });
            lane.free = y - length - GAP;
        };
        medium.slice(0, lanes.length).forEach((p, i) => putRect(p, lanes[i]));
        const open = lanes.filter(l => !l.blocked.length);
        large.forEach(p => putRect(p, freest(rectLength(people(p)), open.length ? open : lanes)));
        medium.slice(lanes.length).forEach(p => putRect(p, freest(rectLength(people(p)), lanes)));
        small.forEach(p => {
            const lane = freest(1.6, lanes), y = start(lane, 1.6);
            const cy = y - 0.4 - HALF_DIAG;   // el nombre va debajo de la mesa
            groups.push({ order: lane.i * 100 - y, tables: [make(p, "square", lane.x, cy, SQUARE, SQUARE, { seats: 4, giro: true })] });
            lane.free = cy - HALF_DIAG - 0.25;
        });
        if (lanes.some(l => l.free < c.tope)) return null;

        return groups.sort((a, b) => a.order - b.order).flatMap((g, i) => g.tables.map((t, k) => {
            const label = g.tables.length > 1 ? `${i + 1}.${k + 1}` : String(i + 1);
            return { id: `gen_${label}_${stamp}`, label, ...t };
        }));
    }

    // Baja cada fila que pise una columna, y con ella las siguientes
    function avoidColumns(tables, cols) {
        [tables.filter(t => t.type === "round"), tables.filter(t => t.type !== "round")].forEach(zone => {
            let shift = 0;
            [...new Set(zone.map(t => t.y))].sort((a, b) => a - b).forEach(rowY => {
                const row = zone.filter(t => t.y === rowY && !t._ok);
                let hit;
                do {
                    hit = cols.find(c => row.some(t => c.x + c.r > t.x && c.x - c.r < t.x + t.customWidth
                        && c.y + c.r > rowY + shift && c.y - c.r < rowY + shift + t.customHeight));
                    if (hit) shift = Math.ceil(hit.y + hit.r - rowY) + 2;
                } while (hit);
                row.forEach(t => { t.y = rowY + shift; t._ok = true; });
            });
        });
        tables.forEach(t => delete t._ok);
    }

    // --- SMART AI WITH SPLITTING ---
    function autoGenerateLayout() {
        if (!confirm("⚠️ Esto borrará el plano actual y generará uno nuevo. ¿Continuar?")) return;

        const paxList = currentParticipants.filter(p => ((p.adultos || 0) + (p.ninos || 0)) > 0);
        // Sort: Large groups first to prioritize their placement (since they take space)
        paxList.sort((a, b) => ((b.adultos || 0) + (b.ninos || 0)) - ((a.adultos || 0) + (a.ninos || 0)));

        if (paxList.length === 0) {
            alert("No hay participantes.");
            return;
        }

        const decor = mapTables.filter(isDecor);
        const salon = currentSalon() && SALONES[currentSalon().salon];
        let tables = salon?.calles ? buildLanes(paxList, salon) : null;
        if (tables) {
            // Montaje en calles, ya a tamaño real
        } else if (salon) {
            // Dentro del salón: deja libre el paso de las puertas laterales y esquiva las columnas
            const side = 1.2 * PX_M;
            tables = buildAutoLayout(paxList, { clientWidth: salon.ancho * PX_M - side, clientHeight: salon.alto * PX_M,
                cell: { round: 124, large: 232, medium: 160, small: 80, row: 96 } }); // hueco de cada mesa con sus sillas
            const free = decor.filter(z => z.type === "zona" && /escenario/i.test(z.label)).reduce((m, z) => Math.max(m, z.y + z.customHeight), BORDE_M * PX_M);
            tables.forEach(t => { t.x = Math.round(t.x + BORDE_M * PX_M + side); t.y = Math.round(t.y + free); });
            let cols = salon.columnas.map(([x, y, r]) => ({
                x: (x - salon.x0 + BORDE_M) * PX_M, y: (y - salon.y0 + BORDE_M) * PX_M, r: r * PX_M + 4
            }));
            avoidColumns(tables, cols);
            // Cada mesa, a su tamaño real y centrada en su hueco (la cuadrada, arriba: el nombre va debajo)
            tables.forEach(t => {
                const size = realSize(t.type, t.type === "round" ? 10 : t.seats);
                t.x = Math.round(t.x + (t.customWidth - size.customWidth) / 2);
                t.y = Math.round(t.y + (t.type === "square" ? 12 : (t.customHeight - size.customHeight) / 2));
                Object.assign(t, size);
            });
        } else {
            const canvas = document.getElementById("mapCanvas");
            tables = buildAutoLayout(paxList, { clientWidth: Math.max(700, canvas.clientWidth || 1000), clientHeight: Math.max(480, canvas.clientHeight || 560) });
        }
        mapTables = [...decor, ...tables];
        refreshAll();
        applyZoom(false);
    }

})();
