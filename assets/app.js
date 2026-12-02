/* ============================================================
   flujo-OPS · Motor de la aplicación
   ============================================================ */
(function () {
  const O = window.OPS;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const num = (n, d = 1) =>
    Number(n).toLocaleString("es-CO", { minimumFractionDigits: d, maximumFractionDigits: d });
  const int = (n) => Number(n).toLocaleString("es-CO", { maximumFractionDigits: 0 });

  const TOBE_PHASES = [
    { id: "P1", nombre: "Preparación", desc: "Radicación única y expediente", color: "#183349", cadena: ["A01", "A02"] },
    { id: "P2", nombre: "Análisis", desc: "Concepto integral", color: "#A5662B", cadena: ["A03", "A04"] },
    { id: "P3", nombre: "Decisión y perfeccionamiento", desc: "Aprobación, SECOP y contrato", color: "#3A5B85", cadena: ["A05", "A06"] },
    { id: "P4", nombre: "Habilitación de ejecución", desc: "Suscripción, garantías y requisitos en paralelo", color: "#3D6A4D", cadena: [["A07", "A08", "A09"], "A10"] },
    { id: "P5", nombre: "Cierre y supervisión", desc: "Archivo y alertas", color: "#6A4E88", cadena: [["A11", "A12", "A13"]] }
  ];

  // Ciclo TO-BE = ruta crítica: suma de cadenas seriales y máximo de cada grupo paralelo
  const cicloTobe = TOBE_PHASES.reduce((total, f) => {
    return (
      total +
      f.cadena.reduce((t, g) => {
        if (typeof g === "string") {
          const it = O.tobe.find((x) => x.n === g);
          return t + (it ? it.dur + it.wait : 0);
        }
        const its = g.map((n) => O.tobe.find((x) => x.n === n)).filter(Boolean);
        return t + Math.max(...its.map((x) => x.dur + x.wait));
      }, 0)
    );
  }, 0);

  const ASIS = O.asis, TOBE = O.tobe;
  const sum = (arr, f) => arr.reduce((s, x) => s + (x[f] || 0), 0);
  const A = {
    acts: ASIS.length,
    work: sum(ASIS, "d"),
    wait: sum(ASIS, "q"),
    hours: sum(ASIS, "h"),
    dias: Math.round((sum(ASIS, "d") + sum(ASIS, "q")) * 100) / 100,
    personas: new Set(ASIS.map((x) => x.resp)).size,
    sistemas: 5
  };
  A.decisiones = O.asisDecisiones.length;

  const T = {
    acts: TOBE.filter((a) => !a.condicional).length,
    work: sum(TOBE.filter((a) => !a.condicional), "dur"),
    wait: sum(TOBE.filter((a) => !a.condicional), "wait"),
    hours: sum(TOBE.filter((a) => !a.condicional), "h"),
    dias: Math.round(cicloTobe * 100) / 100,
    sistemas: 3,
    personas: new Set(TOBE.map((x) => x.resp)).size,
    decisiones: O.tobeDecisiones.length
  };


  const pct = (a, b) => Math.round((1 - b / a) * 100);
  const tagOf = (t) => O.tagDefs[t] || { label: t, color: "#666" };
  const tagHtml = (t) => {
    const d = tagOf(t);
    return `<span class="tag" style="color:${d.color};border-color:${d.color}33;background:${d.color}0f">${d.label}</span>`;
  };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ------------------------------------------------------------
     Navegación
     ------------------------------------------------------------ */
  const VIEWS = ["resumen", "diagnostico", "flujograma", "flujo", "propuesta", "simulador", "implementacion", "documento"];
  function go(view) {
    if (!VIEWS.includes(view)) view = "resumen";
    $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + view));
    $$(".nav button").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    history.replaceState(null, "", "#" + view);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }
  $$(".nav button").forEach((b) => b.addEventListener("click", () => go(b.dataset.view)));
  $$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));

  /* ------------------------------------------------------------
     Bloque 1 · Resumen
     ------------------------------------------------------------ */
  function renderResumen() {
    $("#heroChips").innerHTML = [
      `<span class="chip"><b>${O.meta.codigo}</b> v007</span>`,
      `<span class="chip">${O.meta.entidad.split("—")[0].trim()}</span>`,
      `<span class="chip"><b>${A.acts}</b> actividades analizadas</span>`,
      `<span class="chip"><b>${O.problems.length}</b> hallazgos</span>`,
      `<span class="chip"><b>${O.normativa.length}</b> normas verificadas</span>`
    ].join("");

    $("#heroKpis").innerHTML = [
      { n: A.acts, s: "→ " + T.acts, l: "Actividades", d: pct(A.acts, T.acts) + " % menos" },
      { n: num(A.dias, 1), s: "→ " + num(T.dias, 1), l: "Días hábiles de ciclo", d: pct(A.dias, T.dias) + " % menos" },
      { n: num(A.hours, 1), s: "→ " + num(T.hours, 0), l: "Horas-hombre", d: pct(A.hours, T.hours) + " % menos" },
      { n: A.decisiones, s: "→ " + T.decisiones, l: "Puntos de decisión", d: pct(A.decisiones, T.decisiones) + " % menos" }
    ]
      .map(
        (k) => `<div class="kpi">
        <div class="kpi-num">${k.n}<small>${k.s}</small></div>
        <div class="kpi-lbl">${k.l}</div>
        <div class="delta">${k.d}</div>
      </div>`
      )
      .join("");

    $("#resumenProblemas").innerHTML = O.problems
      .slice(0, 4)
      .map(
        (p) => `<article class="card card-hover">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
          ${tagHtml(p.tipo)}
          <span class="badge navy">${p.id}</span>
        </div>
        <h3 style="font-size:17px;margin:12px 0 7px">${esc(p.titulo)}</h3>
        <p class="small" style="color:var(--ink-2)">${esc(p.impacto)}</p>
        <p class="tiny muted" style="margin:0">${esc(p.acts)}</p>
      </article>`
      )
      .join("");

    $("#resumenReglas").innerHTML = O.reglas
      .map(
        (r) => `<div class="rule">
        <div class="rule-n">0${r.n}</div>
        <div><b>${esc(r.titulo)}</b><p>${esc(r.texto)}</p></div>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------
     Bloque 2 · Diagnóstico
     ------------------------------------------------------------ */
  let diagFilter = "todos";

  function renderDiagnostico() {
    $("#metodo").innerHTML = O.metodo
      .map(
        (m) => `<div class="metodo-step">
        <div class="metodo-n">${m.n}</div>
        <b>${esc(m.titulo)}</b>
        <p>${esc(m.texto)}</p>
      </div>`
      )
      .join("");
    const total = ASIS.length;
    $("#diagChips").innerHTML =
      `<button class="fchip ${diagFilter === "todos" ? "active" : ""}" data-diag="todos">Todos los hallazgos<span>${total}</span></button>` +
      Object.entries(O.tagDefs)
      .map(([k, d]) => {
        const count = ASIS.filter((a) => a.tags.includes(k)).length;
        return `<button class="fchip ${diagFilter === k ? "active" : ""}" data-diag="${k}" style="${diagFilter === k ? "" : "border-color:" + d.color + "44"}">
          <span style="color:${diagFilter === k ? "inherit" : d.color}">●</span>${d.label}<span>${count}</span></button>`;
      })
      .join("");

    const all = diagFilter === "todos" ? ASIS : ASIS.filter((a) => a.tags.includes(diagFilter));
    $("#diagCount").textContent = `${all.length} de ${ASIS.length} actividades`;
    $("#actividades").innerHTML = all
      .map((a) => {
        const dim = diagFilter !== "todos" && !a.tags.includes(diagFilter) ? " dim" : "";
        return `<button class="act-row${dim}" data-act="${a.n}">
        <span class="num">${String(a.n).padStart(2, "0")}</span>
        <span><span class="txt">${esc(a.act)}</span></span>
        <span class="resp">${esc(a.resp)}</span>
        <span class="days">${num(a.d + a.q, 1)} d</span>
        <span class="tags">${a.tags.slice(0, 2).map(tagHtml).join("")}</span>
      </button>`;
      })
      .join("");
    $$("#diagChips .fchip").forEach((b) =>
      b.addEventListener("click", () => {
        diagFilter = b.dataset.diag;
        renderDiagnostico();
      })
    );
    $$("#actividades .act-row").forEach((b) =>
      b.addEventListener("click", () => openAct(Number(b.dataset.act)))
    );

    // Por fase
    const fases = ["F1", "F2", "F3", "F4", "F5"].map((id) => {
      const f = O.asisFases.find((x) => x.id === id);
      const items = ASIS.filter((a) => a.fase === id);
      return {
        ...f,
        n: items.length,
        dias: sum(items, "d") + sum(items, "q"),
        trabajo: sum(items, "d"),
        espera: sum(items, "q"),
        h: sum(items, "h"),
        cuellos: items.reduce((s, a) => s + a.tags.filter((t) => ["cuello", "reproceso"].includes(t)).length, 0)
      };
    });
    const maxFase = Math.max(...fases.map((f) => f.dias));
    $("#fasesBars").innerHTML = fases
      .map(
        (f) => `<div class="bar-row">
        <span title="${esc(f.rango)}"><b>${f.nombre}</b></span>
        <span class="bar-track"><span class="bar-fill" style="width:${(f.dias / maxFase) * 100}%"></span></span>
        <span class="bar-val">${num(f.dias, 1)} d</span>
      </div>`
      )
      .join("");
    $("#fasesTable").innerHTML = fases
      .map(
        (f) => `<tr>
        <td><b>${f.id}</b> · ${esc(f.nombre)}</td>
        <td class="num">${f.n}</td><td class="num">${num(f.trabajo, 1)}</td>
        <td class="num">${num(f.espera, 1)}</td><td class="num">${num(f.dias, 1)}</td>
        <td class="num">${num(f.h, 1)}</td><td class="num">${f.cuellos}</td>
      </tr>`
      )
      .join("");

    // Cuellos
    const maxC = Math.max(...O.cuellos.map((c) => c.dias));
    $("#cuellosBars").innerHTML = O.cuellos
      .map(
        (c) => `<div class="bar-row" style="margin-bottom:4px">
        <span style="font-size:12px">${esc(c.nombre)}</span>
        <span class="bar-track"><span class="bar-fill copper" style="width:${(c.dias / maxC) * 100}%"></span></span>
        <span class="bar-val">${num(c.dias, 1)} d</span>
      </div>`
      )
      .join("");
    $("#cuellosTable").innerHTML = O.cuellos
      .map(
        (c) => `<tr><td><b>${esc(c.nombre)}</b><br><span class="tiny muted">${esc(c.causa)}</span></td>
      <td>${esc(c.tipo)}</td><td class="num">${num(c.dias, 1)}</td><td>${esc(c.accion)}</td></tr>`
      )
      .join("");

    // Hallazgos
    $("#hallazgos").innerHTML = O.problems
      .map(
        (p) => `<div class="hallazgo" style="border-left-color:${tagOf(p.tipo).color}">
        <div class="meta">${tagHtml(p.tipo)}<span>${esc(p.id)}</span><span>${esc(p.acts)}</span></div>
        <h4>${esc(p.titulo)}</h4>
        <p>${esc(p.detalle)}</p>
        <p style="font-size:12px;color:var(--ink-3);margin-bottom:6px"><b style="color:var(--ink-2)">Impacto:</b> ${esc(p.impacto)}</p>
        <div class="fix">${esc(p.solucion)}</div>
      </div>`
      )
      .join("");

    // Dona de valor agregado: 32 actividades, 0 sin valor? Vamos a mostrar toques por documento
    $("#dotAsis").innerHTML = ASIS.map((a) => {
      const waste = a.tags.some((t) => ["reproceso", "duplicidad"].includes(t));
      return `<span class="dot ${waste ? "waste" : ""}" title="${a.n}. ${esc(a.act)}"></span>`;
    }).join("");

    // Cadena de valor documental
    const toques = [
      { doc: "Hoja de vida SIGEP", n: 5, acts: "1, 2, 4, 7, 8" },
      { doc: "Solicitud y estudio previo", n: 4, acts: "9, 11, 12, 13" },
      { doc: "Comité", n: 3, acts: "17, 18, 19" },
      { doc: "Expediente", n: 3, acts: "16, 31, 32" },
      { doc: "Garantías", n: 5, acts: "22, 23, 24, 25, 32" },
      { doc: "Acta de inicio", n: 4, acts: "26, 27, 28, 29" },
      { doc: "Registro del contrato", n: 3, acts: "20, 27, 30" }
    ];
    const maxT = 5;
    $("#toquesTable").innerHTML = toques
      .map(
        (t) => `<tr><td><b>${esc(t.doc)}</b></td>
      <td class="num">${t.acts}</td>
      <td><span class="bar-track" style="display:inline-flex;width:120px;vertical-align:middle"><span class="bar-fill red" style="width:${(t.n / maxT) * 100}%"></span></span> <span class="badge red" style="margin-left:4px">${t.n}</span></td>
      <td class="small muted">${t.n > 3 ? "Consolidar en un solo registro" : "Mantener con control automático"}</td></tr>`
      )
      .join("");
  }

  function openAct(n) {
    const a = ASIS.find((x) => x.n === n);
    if (!a) return;
    const fase = O.asisFases.find((f) => f.id === a.fase);
    $("#drawerHead").innerHTML = `
      <div>
        <div class="eyebrow" style="margin-bottom:8px">Actividad ${String(a.n).padStart(2, "0")} · ${fase.nombre}</div>
        <h3 style="font-size:20px;line-height:1.3">${esc(a.act)}</h3>
      </div>
      <button class="drawer-close" aria-label="Cerrar" onclick="OPSUI.closeDrawer()">✕</button>`;
    $("#drawerBody").innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">${a.tags.map(tagHtml).join("") || '<span class="tag" style="color:#3D6A4D">Valor agregado</span>'}</div>
      <dl class="dl">
        <dt>Responsable</dt><dd><b>${esc(a.resp)}</b></dd>
        <dt>Sistema</dt><dd>${esc(a.sys)}</dd>
        <dt>Tiempo</dt><dd><b>${num(a.d, 1)}</b> días hábiles de ejecución · <b>${num(a.q, 1)}</b> de espera entre áreas</dd>
        <dt>Carga</dt><dd><b>${num(a.h, 1)}</b> horas-hombre</dd>
        <dt>Fase</dt><dd>${fase.id} · ${fase.nombre} (${fase.rango})</dd>
      </dl>
      <div class="note" style="margin-top:6px"><b>Observación del analista.</b> ${esc(a.nota)}</div>
      <h4 style="margin:24px 0 10px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3)">A dónde pasa en la propuesta</h4>
      ${O.mapping
        .filter((m) => m.is.includes(a.n))
        .map(
          (m) => `<div style="border:1px solid var(--line);border-radius:10px;padding:12px 14px;background:var(--paper)">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="badge green">${m.to}</span><span class="tiny" style="text-transform:uppercase;letter-spacing:.08em;color:var(--copper);font-weight:800">${m.accion}</span>
          </div>
          <p class="small" style="margin:8px 0 0;color:var(--ink-2)">${esc(m.razon)}</p>
          <button class="btn ghost" style="margin-top:10px" onclick="OPSUI.closeDrawer();OPSUI.go('propuesta');setTimeout(()=>OPSUI.openTo('${m.to}'),350)">Ver actividad propuesta →</button>
        </div>`
        )
        .join("") || ""}
    `;
    openDrawer();
  }

  function openTo(n) {
    const a = TOBE.find((x) => x.n === n);
    if (!a) return;
    const fase = TOBE_PHASES.find((f) => f.id === a.fase);
    const reglas = a.reglas.map((r) => O.reglasDuras.find((x) => x.id === r)).filter(Boolean);
    $("#drawerHead").innerHTML = `<div>
      <div class="eyebrow" style="margin-bottom:8px">${a.n} · ${fase.nombre}</div>
      <h3 style="font-size:20px;line-height:1.3">${esc(a.act)}</h3></div>
      <button class="drawer-close" aria-label="Cerrar" onclick="OPSUI.closeDrawer()">✕</button>`;
    $("#drawerBody").innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px">
        <span class="tag" style="color:${a.aporta === "valor" ? "#3D6A4D" : "#183349"};border-color:${a.aporta === "valor" ? "#3D6A4D33" : "#18334933"};background:${a.aporta === "valor" ? "#3D6A4D0f" : "#1833490f"}">
        ${a.aporta === "valor" ? "Aporta valor" : "Control necesario"}</span>
        ${a.condicional ? `<span class="tag" style="color:#8A5A1E;border-color:#8A5A1E33;background:#8A5A1E0f">Solo ruta de excepción</span>` : ""}
        ${a.paralelo.length ? `<span class="tag" style="color:#3D6A4D">En paralelo con ${a.paralelo.join(", ")}</span>` : ""}
      </div>
      <dl class="dl">
        <dt>Responsable</dt><dd><b>${esc(a.resp)}</b></dd>
        <dt>Sistemas</dt><dd>${esc(a.sys)}</dd>
        <dt>Tiempo</dt><dd><b>${num(a.fin - a.ini, 2)}</b> d de ventana · <b>${num(a.dur, 2)}</b> d de trabajo · <b>${num(a.wait, 2)}</b> d de espera</dd>
        <dt>Ventana</dt><dd>día hábil <b>${num(a.ini, 2)}</b> a <b>${num(a.fin, 2)}</b> (${a.lane})</dd>
        <dt>Carga</dt><dd><b>${num(a.h, 1)}</b> h-hombre</dd>
      </dl>
      <div style="display:grid;gap:10px;margin:18px 0">
        <div><div class="panel-title" style="margin-bottom:3px">Entrada</div><p class="small" style="margin:0">${esc(a.entrada)}</p></div>
        <div><div class="panel-title" style="margin-bottom:3px">Salida</div><p class="small" style="margin:0">${esc(a.salida)}</p></div>
        <div><div class="panel-title" style="margin-bottom:3px">Control</div><p class="small" style="margin:0">${esc(a.control)}</p></div>
      </div>
      <div class="note green"><b>Por qué se diseñó así.</b> ${esc(a.nota)}</div>
      <h4 style="margin:24px 0 10px;font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-3)">Base normativa que exige o limita esta actividad</h4>
      ${reglas.map((r) => `<div style="display:grid;grid-template-columns:34px 1fr;gap:10px;padding:10px 0;border-bottom:1px solid var(--line-2)">
        <span class="badge copper">${r.id}</span>
        <div><b class="small">${esc(r.texto)}</b><p class="tiny" style="margin:2px 0 0;color:var(--ink-3)">${esc(r.regla)}</p></div>
      </div>`).join("") || '<p class="small muted">Actividad de gestión interna sin exigencia normativa específica.</p>'}
    `;
    openDrawer();
  }

  function openDrawer() {
    $("#drawer").classList.add("open");
    $("#drawerScrim").classList.add("open");
    $("#drawerBody").scrollTop = 0;
  }
  function closeDrawer() {
    $("#drawer").classList.remove("open");
    $("#drawerScrim").classList.remove("open");
  }

  /* ------------------------------------------------------------
     Bloque 3a · Flujograma de la propuesta
     ------------------------------------------------------------ */
  let dgmMode = "gantt";
  const laneOf = (id) => O.carriles.find((c) => c.id === id) || { nombre: id, color: "#666" };
  const faseOf = (id) => TOBE_PHASES.find((f) => f.id === id) || { nombre: id, color: "#666" };

  let flowZoom = 1;

  function renderFlowchart() {
    const host = $("#flowChart");
    if (!host || !window.OPS_FLOWCHART || !(window.OPSUI || {}).renderFlowchart) return;
    const D = window.OPS_FLOWCHART;
    host.innerHTML = window.OPSUI.renderFlowchart(D, "screen");
    bindFlowNodes(host);
    const docHost = $("#docFlow");
    if (docHost) docHost.innerHTML = window.OPSUI.renderFlowchart(D, "print");
    host.style.width = D.W + "px";
    applyFlowZoom();
  }

  const FLOW_TO_ACT = {
    A01: "A01", A02: "A02", A03: "A03", A04: "A04", A05: "A05", A06: "A06", A07: "A07",
    A08: "A08", A09: "A09", A10: "A10", A11: "A11", A12: "A12", A13: "A13", C1: "C1"
  };

  function bindFlowNodes(host) {
    const D = window.OPS_FLOWCHART;
    const svg = host.querySelector("svg");
    if (!svg || !D || typeof document.createElementNS !== "function" || typeof svg.appendChild !== "function") return;
    try {
      bindFlowNodesUnsafe(svg, D);
    } catch (e) {
      /* un DOM parcial no debe impedir que se pinte el diagrama */
    }
  }

  function bindFlowNodesUnsafe(svg, D) {
    // envuelve cada nodo en un grupo interactivo usando su caja
    D.nodes.forEach((n) => {
      if (!FLOW_TO_ACT[n.id]) return;
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "flow-hit");
      g.setAttribute("data-act", FLOW_TO_ACT[n.id]);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      const title = n.titleLines.join(" ");
      g.setAttribute("aria-label", `Ver la ficha de ${n.id}: ${title}`);
      const hit = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      hit.setAttribute("x", n.x - 2);
      hit.setAttribute("y", n.y - 2);
      hit.setAttribute("width", n.w + 4);
      hit.setAttribute("height", n.h + 4);
      hit.setAttribute("rx", "10");
      hit.setAttribute("fill", "transparent");
      g.appendChild(hit);
      svg.appendChild(g);
      g.addEventListener("click", () => openTo(FLOW_TO_ACT[n.id]));
      g.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTo(FLOW_TO_ACT[n.id]);
        }
      });
      g.addEventListener("mouseenter", () => hit.setAttribute("fill", "rgba(24,51,73,.06)"));
      g.addEventListener("mouseleave", () => hit.setAttribute("fill", "transparent"));
    });
  }

  function applyFlowZoom() {
    const host = $("#flowChart");
    if (!host) return;
    // zoom afecta la maquetación, así el desplazamiento y el ajuste funcionan dentro del marco
    host.style.zoom = flowZoom;
    const D = window.OPS_FLOWCHART;
    const box = $("#flowScroll");
    if (box && D) box.style.height = Math.max(320, Math.min(D.H * flowZoom + 28, 760)) + "px";
    const lbl = $("#flowZoomLabel");
    if (lbl) lbl.textContent = Math.round(flowZoom * 100) + " %";
  }

  function renderFlujograma() {
    const total = Math.max(...TOBE.map((a) => a.fin));
    const N = Math.ceil(total);
    const col = 100 / (N * O.carriles.length);

    $("#dgmGantt").classList.toggle("active", dgmMode === "gantt");
    $("#dgmFlow").classList.toggle("active", dgmMode === "flow");
    $("#dgmGanttWrap").style.display = dgmMode === "gantt" ? "" : "none";
    $("#dgmFlowWrap").style.display = dgmMode === "flow" ? "" : "none";

    /* Cabecera de fases */
    const fases = TOBE_PHASES.map((f) => {
      const items = TOBE.filter((a) => a.fase === f.id);
      return { ...f, ini: Math.min(...items.map((a) => a.ini)), fin: Math.max(...items.map((a) => a.fin)) };
    });
    let head = '<div class="dgm-row-phase">';
    head += '<div class="dgm-phase-label">Fase</div>';
    head += '<div class="dgm-phase-track">';
    fases.forEach((f) => {
      const w = ((f.fin - f.ini) / total) * 100;
      head += `<span class="dgm-phase-span" style="left:${(f.ini / total) * 100}%;width:${w}%;border-color:${f.color}55;background:${f.color}10;color:${f.color}">
        ${f.id} · ${f.nombre}<i>${num(f.fin - f.ini, 1)} d</i></span>`;
    });
    head += "</div></div>";

    /* Reticula de dias */
    let days = '<div class="dgm-row-days"><div class="dgm-days-label">Días hábiles</div><div class="dgm-days-track">';
    for (let d = 1; d <= N; d++) {
      days += `<span class="dgm-day"><b>${d}</b><i>${num(d - 1, 0)}–${num(d, 0)}</i></span>`;
    }
    days += "</div></div>";

    /* Filas por carril */
    let rows = "";
    let seq = 0;
    const orden = [...TOBE].sort((a, b) => a.ini - b.ini || a.fin - b.fin);
    O.carriles.forEach((c) => {
      const items = TOBE.filter((a) => a.lane === c.id).sort((a, b) => a.ini - b.ini);
      rows += `<div class="dgm-row">
        <div class="dgm-lane" style="border-left:3px solid ${c.color}">
          <b>${esc(c.nombre)}</b><span>${esc(c.sub)}</span>
          <i>${items.length} act. · ${num(sum(items, "h"), 1)} h-hombre</i>
        </div>
        <div class="dgm-track">`;
      // capa de días
      for (let d = 0; d < N; d++) rows += `<span class="dgm-cell"></span>`;
      // barras
      items.forEach((a) => {
        const i = orden.findIndex((x) => x.n === a.n);
        const izq = (a.ini / total) * 100;
        const ancho = ((a.fin - a.ini) / total) * 100;
        const espera = a.wait > 0 ? Math.min(60, (a.wait / (a.fin - a.ini)) * 100) : 0;
        const tIni = a.ini + a.dur;
        rows += `<button class="dgm-bar${a.condicional ? " alt" : ""}" data-to="${a.n}" title="${esc(a.n)} · ${esc(a.act)}&#10;${esc(a.resp)}&#10;${num(a.ini, 2)} a ${num(a.fin, 2)} d · ${num(a.fin - a.ini, 2)} d · ${num(a.h, 1)} h-hombre${a.condicional ? "&#10;RUTA DE EXCEPCIÓN" : ""}"
          style="left:${izq}%;width:${ancho}%;--c:${laneOf(a.lane).color}">
          <span class="dgm-bar-fill" style="width:${100 - espera}%"></span>
          <span class="dgm-bar-wait" style="width:${espera}%"></span>
          <span class="dgm-bar-tag">${a.n}</span>
        </button>`;
      });
      rows += `</div></div>`;
    });

    /* Compuertas como marcadores sobre el carril del G.I.T. */
    let comp = "";
    Object.entries(O.decisionesDiagrama).forEach(([k, d]) => {
      const izq = (d.ini / total) * 100;
      const ancho = Math.max(((d.fin - d.ini) / total) * 100, 3);
      comp += `<div class="dgm-row dgm-row-gate">
        <div class="dgm-lane" style="border-left:3px solid var(--copper)">
          <b>${k}</b><span>${esc(d.pregunta)}</span></div>
        <div class="dgm-track">
          <button class="dgm-gate-mark" data-gate="${k}" style="left:${izq}%;width:${ancho}%" title="${esc(d.pregunta)}">
            <span class="dgm-gate-diamond"></span><em>${k}</em>
          </button>
        </div></div>`;
    });

    const gridHtml = `<div class="dgm-grid">${head}${days}${rows}${comp}</div>`;
    $("#dgmGanttWrap").innerHTML = gridHtml;
    if ($("#docGantt")) $("#docGantt").innerHTML = gridHtml;

    $("#dgmLegend").innerHTML =
      O.carriles
        .map(
          (c) => `<span class="lg"><i style="background:${c.color}"></i>${esc(c.nombre)}</span>`
        )
        .join("") +
      `<span class="lg"><i class="dgm-swatch-wait"></i>Espera de tercero</span>` +
      `<span class="lg"><i class="dgm-swatch-gate"></i>Compuerta de decisión</span>`;

    $$("#dgmGanttWrap .dgm-bar").forEach((b) =>
      b.addEventListener("click", () => openTo(b.dataset.to))
    );
    $$("#dgmGanttWrap .dgm-gate-mark").forEach((g) => {
      const d = O.decisionesDiagrama[g.dataset.gate];
      g.addEventListener("click", () => showGate(g.dataset.gate, d));
    });

    /* Vista de secuencia */
    renderDgmFlow();

    /* Pie */
    $("#dgmFoot").innerHTML = `
      <div><span class="tiny" style="text-transform:uppercase;letter-spacing:.1em;color:var(--ink-3);font-weight:800">Ruta crítica</span>
        <b style="display:block;font-family:var(--serif);font-size:15px;margin-top:2px">A01 → A02 → A03 → A04 → A05 → A06 → [A07 ∥ A08 ∥ A09] → A10 → A11</b></div>
      <div style="text-align:right">
        <span class="tiny" style="text-transform:uppercase;letter-spacing:.1em;color:var(--ink-3);font-weight:800">Ciclo total</span>
        <b style="display:block;font-family:var(--serif);font-size:22px;line-height:1.1">${num(total, 1)} d</b>
      </div>`;

    renderSeq();
  }

  /* Vista de secuencia: tarjetas en zigzag por fase */
  function renderDgmFlow() {
    let html = "";
    O.flujoBandas.forEach((banda) => {
      const f = faseOf(banda.id);
      html += `<div class="dgm-band">
        <div class="dgm-band-head">
          <span class="phase-kicker" style="color:${f.color};background:${f.color}14">${f.id}</span>
          <b>${esc(f.nombre)}</b><span>${esc(f.desc)}</span>
        </div>
        <div class="dgm-band-body">`;
      banda.rows.forEach((row, ri) => {
        html += `<div class="dgm-band-row">`;
        row.forEach((cell) => {
          if (cell.d) {
            const d = O.decisionesDiagrama[cell.d];
            html += `<div class="dgm-gate" style="--c:${laneOf(cell.lane).color}">
              <span class="dgm-gate-lane">${laneOf(cell.lane).nombre}</span>
              <b>${d.pregunta}</b>
              <span class="dgm-gate-rule">${esc(d.regla)}</span>
            </div>`;
          } else {
            const a = TOBE.find((x) => x.n === cell.n);
            if (!a) return;
            html += `<button class="dgm-card${a.condicional ? " alt" : ""}" data-to="${a.n}" style="--c:${laneOf(a.lane).color}">
              <span class="dgm-card-lane">${laneOf(a.lane).nombre}${a.condicional ? " · excepción" : ""}</span>
              <span class="dgm-card-id">${a.n}</span>
              <b>${esc(a.act)}</b>
              <span class="dgm-card-time">${num(a.ini, 2)} → ${num(a.fin, 2)} d · <b>${num(a.fin - a.ini, 2)} d</b></span>
            </button>`;
          }
        });
        html += `</div>`;
        if (ri < banda.rows.length - 1)
          html += `<div class="dgm-arrow"><span>↓</span></div>`;
      });
      html += `</div></div>`;
    });
    $("#dgmFlowWrap").innerHTML = html;
    $$("#dgmFlowWrap [data-to]").forEach((b) =>
      b.addEventListener("click", () => openTo(b.dataset.to))
    );
  }

  function showGate(id, d) {
    $("#drawerHead").innerHTML = `<div>
      <div class="eyebrow" style="margin-bottom:8px">Compuerta ${id} · decisión del flujo</div>
      <h3 style="font-size:20px;line-height:1.3">${esc(d.pregunta)}</h3></div>
      <button class="drawer-close" aria-label="Cerrar" onclick="OPSUI.closeDrawer()">✕</button>`;
    $("#drawerBody").innerHTML = `
      <div class="note" style="margin-bottom:16px"><b>Regla de decisión.</b> ${esc(d.regla)}</div>
      <dl class="dl">
        <dt>Cuándo aparece</dt><dd>${esc(d.cuando || "Después de la actividad previa de la fase")}</dd>
        <dt>Salida afirmativa</dt><dd>${esc(d.si || "Continúa el curso normal")}</dd>
        <dt>Salida negativa</dt><dd>${esc(d.no || "Toma la ruta de excepción")}</dd>
      </dl>
      <p class="small" style="color:var(--ink-2)">Las decisiones no consumen tiempo propio: su duración es la de la
      verificación que exigen (revisión de la matriz de competencias o del estudio previo). En el flujograma se
      dibujan sobre el carril del G.I.T. de Contratación porque allí se verifica su cumplimiento.</p>`;
    openDrawer();
  }

  /* Tabla de secuencia */
  function renderSeq() {
    const orden = [...TOBE].sort((a, b) => a.ini - b.ini || a.fin - b.fin);
    const filasDoc = orden
      .map((a, i) => {
        const lane = laneOf(a.lane);
        const fase = faseOf(a.fase);
        return `<tr>
        <td class="num">${String(i + 1).padStart(2, "0")}</td>
        <td>${esc(lane.nombre)}</td>
        <td><b>${a.n}</b> · ${esc(a.act)}</td>
        <td>${fase.id}</td>
        <td class="num">${num(a.ini, 2)}</td>
        <td class="num">${num(a.fin, 2)}</td>
        <td class="num"><b>${num(a.fin - a.ini, 2)}</b></td>
        <td class="num">${num(a.h, 1)}</td>
        <td class="tiny" style="font-family:var(--mono);color:var(--ink-3)">${a.reglas.join(" · ")}</td>
      </tr>`;
      })
      .join("");

    const filasSeq = orden
      .map((a, i) => {
        const lane = laneOf(a.lane);
        const fase = faseOf(a.fase);
        const par = a.paralelo.length ? `<span class="tag" style="color:#3D6A4D;border-color:#3D6A4D33;background:#3D6A4D0f">Paralelo</span>` : "";
        const exc = a.condicional ? `<span class="tag" style="color:#8A5A1E;border-color:#8A5A1E33;background:#8A5A1E0f">Excepción</span>` : "";
        return `<tr data-to="${a.n}" tabindex="0" role="button" aria-label="Ver detalle de ${a.n}">
        <td class="num">${String(i + 1).padStart(2, "0")}</td>
        <td><span class="lane-pill"><i style="background:${lane.color}"></i>${esc(lane.nombre)}</span>
            <div class="tiny muted" style="margin-top:3px">${esc(a.resp)}</div></td>
        <td><b>${a.n}</b> · ${esc(a.act)}
            <div class="tiny muted" style="margin-top:3px">${esc(a.sys)} ${par}${exc}</div></td>
        <td><span class="tiny" style="font-weight:800;letter-spacing:.05em;color:${fase.color}">${fase.id}</span>
            <div class="tiny muted">${esc(fase.nombre)}</div></td>
        <td class="num">${num(a.ini, 2)}</td>
        <td class="num">${num(a.fin, 2)}</td>
        <td class="num"><b>${num(a.fin - a.ini, 2)}</b></td>
        <td class="num">${num(a.h, 1)}</td>
        <td class="small" style="max-width:280px;color:var(--ink-2)">${esc(a.control)}</td>
        <td class="tiny" style="font-family:var(--mono);color:var(--ink-3);white-space:nowrap">${a.reglas.join(" · ")}</td>
      </tr>`;
      })
      .join("");
    $("#seqTable").innerHTML = filasSeq;
    if ($("#docSeq")) $("#docSeq").innerHTML = filasDoc;
    $$("#seqTable tr").forEach((tr) => {
      tr.addEventListener("click", () => openTo(tr.dataset.to));
      tr.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTo(tr.dataset.to);
        }
      });
    });
    const footHtml = `<tr>
      <td colspan="6"><b>Total del procedimiento</b> · ruta crítica, no suma de actividades en paralelo</td>
      <td class="num"><b>${num(Math.max(...TOBE.map((a) => a.fin)), 1)}</b></td>
      <td class="num"><b>${num(sum(TOBE.filter((a) => !a.condicional), "h"), 1)}</b></td>
      <td colspan="2" class="tiny muted">13 actividades fijas + 1 condicional (C1: +2,0 h) · ${O.carriles.length} carriles · 5 fases</td>
    </tr>`;
    $("#seqFoot").innerHTML = footHtml;
    if ($("#docSeqFoot"))
      $("#docSeqFoot").innerHTML = `<tr>
        <td colspan="6"><b>Total · ruta crítica</b></td>
        <td class="num"><b>${num(Math.max(...TOBE.map((a) => a.fin)), 1)}</b></td>
        <td class="num"><b>${num(sum(TOBE.filter((a) => !a.condicional), "h"), 1)}</b></td>
        <td class="tiny muted">Ruta normal · +2,0 h si se activa C1</td>
      </tr>`;

    /* Ruta crítica */
    const crit = ["A01", "A02", "A03", "A04", "A05", "A06", "A07", "A10", "A11"];
    $("#critPath").innerHTML = crit
      .map((n, i) => {
        const a = TOBE.find((x) => x.n === n);
        return `<div class="crit-step">
          <span class="crit-n">${i + 1}</span>
          <div><b>${a.n} · ${esc(a.act)}</b>
          <span>${esc(laneOf(a.lane).nombre)} · ${num(a.fin - a.ini, 2)} d</span></div>
        </div>`;
      })
      .join("");

    /* Ventanas por fase */
    $("#faseVentana").innerHTML = TOBE_PHASES.map((f) => {
      const items = TOBE.filter((a) => a.fase === f.id);
      const ini = Math.min(...items.map((a) => a.ini));
      const fin = Math.max(...items.map((a) => a.fin));
      return `<tr><td><span class="tiny" style="font-weight:800;color:${f.color}">${f.id}</span> ${esc(f.nombre)}</td>
        <td class="num" style="font-family:var(--mono);font-size:11.5px">${num(ini, 2)} – ${num(fin, 2)}</td>
        <td class="num">${num(fin - ini, 2)}</td><td class="num">${items.length}</td></tr>`;
    }).join("");

    /* Carga por carril */
    $("#carrilCarga").innerHTML = O.carriles
      .map((c) => {
        const items = TOBE.filter((a) => a.lane === c.id);
        if (!items.length) return "";
        const dur = sum(items.filter((a) => !a.condicional), "h");
        return `<tr><td><span class="lane-pill"><i style="background:${c.color}"></i>${esc(c.nombre)}</span></td>
          <td class="num">${items.filter((a) => !a.condicional).length}${items.some((a) => a.condicional) ? " + " + items.filter((a) => a.condicional).length : ""}</td>
          <td class="num">${num(dur, 1)} h</td>
          <td class="num">${Math.round((dur / sum(TOBE.filter((x) => !x.condicional), "h")) * 100)} %</td></tr>`;
      })
      .join("");
  }

  /* ------------------------------------------------------------
     Bloque 3 · Flujo
     ------------------------------------------------------------ */
  let flowMode = "tobe";

  function renderFlow() {
    $("#flowAsisSwitch").classList.toggle("active", flowMode === "asis");
    $("#flowTobeSwitch").classList.toggle("active", flowMode === "tobe");
    $("#flowAsis").style.display = flowMode === "asis" ? "" : "none";
    $("#flowTobe").style.display = flowMode === "tobe" ? "" : "none";
    $("#flowLegend").innerHTML =
      flowMode === "asis"
        ? `<span class="pill">32 actividades · ${num(A.dias, 1)} días de ciclo</span><span class="pill">Haz clic en una actividad para ver el detalle</span>`
        : `<span class="pill dot-green">13 actividades · ${num(T.dias, 1)} días de ciclo</span><span class="pill">Las actividades en verde corren en paralelo</span>`;
  }

  function renderAsisFlow() {
    let html = "";
    O.asisFases.forEach((f) => {
      const items = ASIS.filter((a) => a.fase === f.id);
      html += `<div class="phase-block">
        <div class="phase-label">
          <span class="phase-kicker">${f.id}</span>
          <span class="phase-name">${f.nombre}</span>
          <span class="phase-line"></span>
          <span class="phase-days">${num(sum(items, "d") + sum(items, "q"), 1)} d</span>
        </div>`;
      items.forEach((a) => {
        html += `<div class="node-wrap">
          <div class="node-rail"><div class="node-dot" style="${a.tags.includes("cuello") ? "border-color:#8A6116;color:#8A6116" : ""}">${String(a.n).padStart(2, "0")}</div><div class="node-line"></div></div>
          <button class="node" data-asis="${a.n}">
            <div class="node-top"><span class="node-title">${esc(a.act)}</span>
              <span class="days tiny" style="font-family:var(--mono);white-space:nowrap;color:var(--ink-3)">${num(a.d + a.q, 1)} d</span></div>
            <div class="node-meta"><span>${esc(a.resp)}</span></div>
            <div class="node-badges">${a.tags.map(tagHtml).join("")}</div>
          </button></div>`;
      });
      html += `</div>`;
    });
    // Decisiones
    html += `<div class="phase-label"><span class="phase-kicker">D</span><span class="phase-name">Puntos de decisión</span><span class="phase-line"></span><span class="phase-days">${O.asisDecisiones.length} decisiones</span></div>`;
    O.asisDecisiones.forEach((d) => {
      html += `<div class="node-wrap">
        <div class="node-rail"><div class="node-dot" style="border-color:var(--copper);color:var(--copper)">${d.n}</div></div>
        <div class="node diamond"><div class="node-title">${esc(d.texto)}</div>
        <div class="node-meta"><span>${esc(d.efecto)}</span></div></div>
      </div>`;
    });
    $("#flowAsis").innerHTML = html;
    $$("#flowAsis .node[data-asis]").forEach((b) =>
      b.addEventListener("click", () => openAct(Number(b.dataset.asis)))
    );
  }

  function renderTobeFlow() {
    let html = "";
    TOBE_PHASES.forEach((f) => {
      const items = TOBE.filter((a) => a.fase === f.id);
      const diasFase = f.cadena.reduce((total, g) => {
        if (typeof g === "string") {
          const it = items.find((x) => x.n === g) || TOBE.find((x) => x.n === g);
          return total + (it ? it.dur + it.wait : 0);
        }
        const its = (Array.isArray(g) ? g : [g]).map((n) => TOBE.find((x) => x.n === n)).filter(Boolean);
        return total + (its.length ? Math.max(...its.map((x) => x.dur + x.wait)) : 0);
      }, 0);
      html += `<div class="phase-block">
        <div class="phase-label">
          <span class="phase-kicker" style="color:${f.color};background:${f.color}14">${f.id}</span>
          <span class="phase-name">${f.nombre} · ${f.desc}</span>
          <span class="phase-line"></span>
          <span class="phase-days">${num(diasFase, 2)} d</span>
        </div>`;
      const seen = new Set();
      // Recorrer el flujo según el orden real del proceso, no según el orden del arreglo
      const orden = f.cadena.flatMap((g) => (typeof g === "string" ? [g] : g));
      orden.forEach((n) => {
        const a = TOBE.find((x) => x.n === n);
        if (!a || seen.has(a.n)) return;
        if (a.grupo) {
          const grp = orden.filter((x) => {
            const it = TOBE.find((y) => y.n === x);
            return it && it.grupo === a.grupo;
          });
          grp.forEach((x) => seen.add(x));
          html += `<div class="parallel-note">Ejecución en paralelo · ${grp.join(" · ")}</div><div class="parallel-grid">`;
          grp.forEach((x) => {
            const it = TOBE.find((y) => y.n === x);
            if (it) html += nodeHtml(it, f, true);
          });
          html += `</div>`;
        } else {
          seen.add(a.n);
          html += nodeHtml(a, f);
        }
      });
      html += `</div>`;
    });
    html += `<div class="phase-label"><span class="phase-kicker">D</span><span class="phase-name">Decisiones del rediseño</span><span class="phase-line"></span><span class="phase-days">${O.tobeDecisiones.length} decisiones</span></div>`;
    O.tobeDecisiones.forEach((d) => {
      html += `<div class="node-wrap">
        <div class="node-rail"><div class="node-dot" style="border-color:var(--copper);color:var(--copper)">${d.n}</div></div>
        <div class="node diamond"><div class="node-title">${esc(d.texto)}</div>
        <div class="node-meta"><span><b>Sí:</b> ${esc(d.si)}</span><span><b>No:</b> ${esc(d.no)}</span></div></div>
      </div>`;
    });
    html += `<div class="parallel-note" style="margin-top:26px">Fin del procedimiento · ${num(T.dias, 1)} días hábiles</div>`;
    $("#flowTobe").innerHTML = html;
    $$("#flowTobe .node[data-tobe]").forEach((b) =>
      b.addEventListener("click", () => openTo(b.dataset.tobe))
    );
  }

  function nodeHtml(a, f, compact) {
    const color = a.aporta === "valor" ? "#3D6A4D" : "#183349";
    return `<div class="node-wrap">
      <div class="node-rail"><div class="node-dot" style="border-color:${color};color:${color}">${a.n.slice(1)}</div><div class="node-line"></div></div>
      <button class="node" data-tobe="${a.n}">
        <div class="node-top"><span class="node-title">${esc(a.act)}</span>
          <span class="tiny" style="font-family:var(--mono);white-space:nowrap;color:var(--ink-3)">${num(a.dur + a.wait, 2)} d</span></div>
        <div class="node-meta"><span>${esc(a.resp)}</span><span>·</span><span>${esc(a.sys)}</span></div>
        <div class="node-badges">
          <span class="tag" style="color:${color};border-color:${color}33;background:${color}0f">${a.aporta === "valor" ? "Valor" : "Control"}</span>
          ${a.paralelo.length ? `<span class="tag" style="color:#3D6A4D;border-color:#3D6A4D33;background:#3D6A4D0f">Paralelo · ${a.paralelo.join(" y ")}</span>` : ""}
          ${a.n === "A04" ? `<span class="tag" style="color:#A5662B;border-color:#A5662B33;background:#A5662B0f">Por excepción</span>` : ""}
        </div>
      </button></div>`;
  }

  /* ------------------------------------------------------------
     Bloque 4 · Propuesta
     ------------------------------------------------------------ */
  function renderPropuesta() {
    $("#reglasDuras").innerHTML = O.reglasDuras
      .map(
        (r) => `<tr><td><span class="badge copper">${r.id}</span></td>
      <td><b>${esc(r.texto)}</b></td><td class="small" style="color:var(--ink-2)">${esc(r.regla)}</td></tr>`
      )
      .join("");

    $("#mapping").innerHTML = O.mapping
      .map((m) => {
        const isTags = m.is.length
          ? m.is.map((n) => `<span class="badge navy" style="min-width:0;padding:0 6px;height:22px;font-size:10.5px">${String(n).padStart(2, "0")}</span>`).join(" ")
          : '<span class="tiny muted">nueva</span>';
        const accionColor = { Fusionar: "#A5662B", Automatizar: "#3A5B85", Rediseñar: "#6A4E88", Paralelizar: "#3D6A4D", Conservar: "#4A5260", Eliminar: "#A13A29", Agregar: "#3D6A4D" }[m.accion];
        return `<tr>
        <td style="max-width:190px;line-height:1.7">${isTags}</td>
        <td><span style="color:var(--ink-3)">→</span> <span class="badge green">${m.to}</span></td>
        <td><span class="tiny" style="font-weight:800;letter-spacing:.05em;text-transform:uppercase;color:${accionColor}">${m.accion}</span></td>
        <td class="small" style="color:var(--ink-2)">${esc(m.razon)}</td>
      </tr>`;
      })
      .join("");

    // Decisiones
    $("#decisionesTobe").innerHTML = O.tobeDecisiones
      .map(
        (d) => `<div class="card flat" style="padding:16px 18px">
        <div style="display:flex;gap:10px;align-items:flex-start">
          <span class="badge copper">${d.n}</span>
          <div style="flex:1">
            <b style="font-size:13.5px">${esc(d.texto)}</b>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:9px">
              <div class="tiny" style="color:var(--green);font-weight:700">SÍ → ${esc(d.si)}</div>
              <div class="tiny" style="color:var(--red);font-weight:700">NO → ${esc(d.no)}</div>
            </div>
          </div>
        </div>
      </div>`
      )
      .join("");

    // Cobertura normativa
    $("#cobertura").innerHTML = O.cobertura
      .map(
        (c) => `<tr><td><b class="small">${esc(c.req)}</b><div class="tiny muted" style="margin-top:3px">${esc(c.norma)}</div></td>
        <td><span class="badge green">${c.act}</span></td>
        <td class="small" style="color:var(--ink-2)">${esc(c.verifica)}</td></tr>`
      )
      .join("");

    // Rutas especiales
    $("#rutas").innerHTML = O.rutas
      .map(
        (r) => `<div class="card card-hover">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px">
          <h4>${esc(r.nombre)}</h4><span class="badge navy">${r.dias} d</span>
        </div>
        <p class="small" style="color:var(--ink-2);margin:8px 0 10px">${esc(r.cuando)}</p>
        <p class="tiny" style="color:var(--ink-3);margin-bottom:10px"><b style="color:var(--ink-2)">Norma:</b> ${esc(r.regla)}</p>
        <div class="note" style="padding:10px 12px;font-size:12px">${esc(r.ruta)}</div>
      </div>`
      )
      .join("");

    // Ahorro por palanca
    const lev = [
      { n: "Fusionar actividades", d: 16.5, h: 12.0 },
      { n: "Eliminar reprocesos y devoluciones", d: 8.0, h: 6.5 },
      { n: "Comité por excepción", d: 3.7, h: 2.0 },
      { n: "Paralelizar requisitos y suscripción", d: 6.5, h: 1.5 },
      { n: "Automatizar registros", d: 2.3, h: 4.0 },
      { n: "Cierre electrónico del expediente", d: 3.0, h: 2.5 }
    ];
    const maxL = Math.max(...lev.map((l) => l.d));
    $("#palancas").innerHTML = lev
      .map(
        (l) => `<div class="bar-row">
        <span style="font-size:12.5px">${esc(l.n)}</span>
        <span class="bar-track"><span class="bar-fill green" style="width:${(l.d / maxL) * 100}%"></span></span>
        <span class="bar-val">−${num(l.d, 1)} d</span>
      </div>`
      )
      .join("");
  }

  /* ------------------------------------------------------------
     Bloque 5 · Simulador
     ------------------------------------------------------------ */
  const SIM_DEFAULTS = {
    volumen: 120,
    completitud: 65,
    umbral: 15,
    integracion: 0,
    supervision: 20
  };
  let simState = { ...SIM_DEFAULTS };

  function renderSimulador() {
    const controls = [
      { k: "volumen", l: "Contratos de prestación de servicios por año", min: 20, max: 400, step: 10, fmt: (v) => int(v) + " contratos" },
      { k: "completitud", l: "Solicitudes que llegan completas al radicar", min: 0, max: 100, step: 5, fmt: (v) => v + " %" },
      { k: "umbral", l: "Casos que pasan al Comité por excepción", min: 0, max: 60, step: 5, fmt: (v) => v + " %" },
      { k: "integracion", l: "Integración automática entre plataformas", min: 0, max: 100, step: 10, fmt: (v) => v + " %" },
      { k: "supervision", l: "Contratos con alertas de supervisión", min: 0, max: 100, step: 10, fmt: (v) => v + " %" }
    ];
    $("#simControls").innerHTML = controls
      .map(
        (c) => `<div class="sim-control">
        <label for="sim-${c.k}">${c.l} <output id="out-${c.k}">${c.fmt(simState[c.k])}</output></label>
        <input type="range" id="sim-${c.k}" data-k="${c.k}" min="${c.min}" max="${c.max}" step="${c.step}" value="${simState[c.k]}" />
      </div>`
      )
      .join("");
    $$("#simControls input").forEach((inp) => {
      inp.addEventListener("input", () => {
        simState[inp.dataset.k] = Number(inp.value);
        const c = controls.find((x) => x.k === inp.dataset.k);
        $("#out-" + inp.dataset.k).textContent = c.fmt(Number(inp.value));
        computeSim();
      });
    });
    computeSim();
  }

  function computeSim() {
    const v = simState.volumen / 100;
    // Ciclo actual: 49,5 días base + efecto de solicitudes incompletas + comité
    const incompletas = (100 - simState.completitud) / 100;
    // Línea base: 49,5 días con 65 % de solicitudes completas; cada punto de incompletitud suma 0,13 d
    const cicloAjustado = 49.5 + (incompletas - 0.35) * 13;
    // Ciclo propuesto: 13,0 días en el escenario base; la integración y la completitud lo reducen
    // El costo de un Comité por sesión (2,2 d) se pondera por la fracción de casos que efectivamente pasa
    // Escenario base: 10,5 días con 65 % de solicitudes completas, 15 % al Comité y 0 % de integración
    const cicloTobe =
      9.0 +
      (simState.umbral / 100) * 2.0 +
      (incompletas - 0.35) * 5.0 +
      (1 - simState.integracion / 100) * 1.2;
    const reduccion = cicloAjustado - cicloTobe;
    const ahorroDias = reduccion * v;
    const ahorroHoras = (42.5 - 16) * v * (0.85 + (simState.integracion / 100) * 0.15);
    const valorDia = 520000; // costo día-paso del trámite (referencial)
    const ahorroCosto = (ahorroDias * valorDia + ahorroHoras * 38000) / 1000000;
    const alertas = Math.round(v * 100 * (simState.supervision / 100) * 0.6);
    const sinAlerta = Math.round(v * 100 * (1 - simState.supervision / 100) * 0.22);

    $("#simBig").textContent = num(cicloTobe, 1) + " d";
    $("#simBigLabel").textContent = "Ciclo propuesto (días hábiles por contrato)";
    $("#simRows").innerHTML = [
      ["Ciclo actual estimado", num(cicloAjustado, 1) + " d"],
      ["Reducción por contrato", "−" + num(reduccion, 1) + " d"],
      ["Días-paso liberados al año", int(Math.round(ahorroDias))],
      ["Horas-hombre liberadas al año", int(Math.round(ahorroHoras))],
      ["Ahorro estimado al año", "$" + num(ahorroCosto, 0) + " M COP"],
      ["Riesgos de supervisión prevenidos", int(alertas)],
      ["Contratos sin seguimiento oportuno", int(sinAlerta)]
    ]
      .map(([a, b]) => `<div class="row"><span>${a}</span><b>${b}</b></div>`)
      .join("");
    $("#simVerdict").textContent =
      reduccion > 0
        ? `Con ${simState.completitud} % de solicitudes completas, ${simState.umbral} % de casos al Comité y ${simState.integracion} % de integración, el trámite baja de ${num(cicloAjustado, 1)} a ${num(cicloTobe, 1)} días: ${Math.round((1 - cicloTobe / cicloAjustado) * 100)} % menos.`
        : "El escenario conserva el ciclo actual: sin completitud ni integración, el rediseño no produce efecto.";
    // pequeña barra comparativa
    const w1 = 100;
    const w2 = Math.max(8, (cicloTobe / cicloAjustado) * 100);
    $("#simBars").innerHTML = `
      <div class="compare-bar" style="margin-top:4px">
        <div class="cbar old" style="width:${w1}%">Hoy · ${num(cicloAjustado, 1)} d</div>
        <div class="cbar new" style="width:${w2}%">${num(cicloTobe, 1)} d</div>
      </div>`;
  }

  /* ------------------------------------------------------------
     Bloque 6 · Implementación
     ------------------------------------------------------------ */
  function renderImplementacion() {
    $("#plan").innerHTML = O.implementacion
      .map(
        (p) => `<div class="tl-item"><div class="tl-when">${esc(p.f)}</div>
      <div class="tl-title">${esc(p.t)}</div>
      <div class="tl-text">Entregable: ${esc(p.e)}</div></div>`
      )
      .join("");

    $("#indicadores").innerHTML = O.indicadores
      .map(
        (k) => `<tr><td><b>${esc(k.kpi)}</b></td><td class="num" style="font-family:var(--mono)">${esc(k.meta)}</td>
      <td>${esc(k.fuente)}</td><td>${esc(k.frecuencia)}</td></tr>`
      )
      .join("");

    $("#riesgos").innerHTML = O.riesgos
      .map((r) => {
        const pc = { Alta: "#A13A29", Media: "#8A6116", Baja: "#3D6A4D" }[r.prob];
        const ic = { Alta: "#A13A29", Media: "#8A6116", Baja: "#3D6A4D" }[r.imp];
        return `<tr><td><b>${esc(r.riesgo)}</b></td>
        <td><span class="tag" style="color:${pc};border-color:${pc}33;background:${pc}0f">${r.prob}</span></td>
        <td><span class="tag" style="color:${ic};border-color:${ic}33;background:${ic}0f">${r.imp}</span></td>
        <td class="small" style="color:var(--ink-2)">${esc(r.mit)}</td></tr>`;
      })
      .join("");

    $("#normativa").innerHTML = O.normativa
      .map(
        (n) => `<tr><td><b>${esc(n.norma)}</b></td><td class="small" style="color:var(--ink-2)">${esc(n.art)}</td>
      <td class="small" style="color:var(--ink-2)">${esc(n.uso)}</td></tr>`
      )
      .join("");
  }

  /* ------------------------------------------------------------
     Bloque 7 · Documento
     ------------------------------------------------------------ */
  function renderDocumento() {
    const today = new Date().toLocaleDateString("es-CO", { day: "2-digit", month: "long", year: "numeric" });
    $("#docDate").textContent = today;
    $("#docResumen").innerHTML = `
      <p>El procedimiento <b>${O.meta.codigo}</b>, versión 007 del 13 de junio de 2024, regula el trámite interno de los contratos de prestación de servicios profesionales y de apoyo a la gestión de la Agencia Nacional de Infraestructura. El presente análisis lo descompone, lo contrasta con la normativa vigente y propone una secuencia simplificada que conserva todos los controles legales y reduce el ciclo de ${num(A.dias, 1)} a ${num(T.dias, 1)} días hábiles.</p>
      <p>La versión vigente ejecuta <b>${A.acts} actividades</b> y <b>${A.decisiones} decisiones</b>, con <b>${num(A.hours, 1)} horas-hombre</b> de carga interna por contrato y hasta <b>${O.metricas.asis.handoffs} entregas entre responsables</b>. Solo dos de las treinta y dos actividades —el radicado inicial y la numeración del proceso— no concentran desperdicio por sí mismas; las demás incorporan al menos una espera, una duplicidad o un reproceso. El trámite pierde días en tres puntos: el ciclo de revisión y ajustes del estudio previo, la convocatoria y sesión del Comité de Contratación, y la verificación en serie de los requisitos de ejecución.</p>
      <p>La secuencia propuesta reorganiza el procedimiento en cinco fases y <b>${T.acts} actividades</b>, con cuatro decisiones y un expediente único digital. El ahorro no proviene de suprimir controles legales, sino de eliminar reprocesos, paralelizar lo que la norma no exige en serie, automatizar los registros repetidos y reservar las instancias colegiadas para los casos que realmente las requieren. El resultado esperado es un ciclo de <b>${num(T.dias, 1)} días hábiles</b> con la misma cobertura normativa.</p>`;

    $("#docHallazgos").innerHTML = O.problems
      .map(
        (p, i) => `<div style="margin:0 0 14px"><b style="font-size:13.5px">${i + 1}. ${esc(p.titulo)}</b>
      <p style="margin:3px 0 0">${esc(p.detalle)} <i style="color:var(--ink-3)">Impacto: ${esc(p.impacto)}.</i></p></div>`
      )
      .join("");

    $("#docTobe").innerHTML = TOBE_PHASES.map((f) => {
      const items = TOBE.filter((a) => a.fase === f.id);
      return `<div class="avoid" style="margin-bottom:16px">
        <h3>${f.id} · ${f.nombre}</h3>
        ${items
          .map(
            (a) => `<p style="margin:0 0 6px"><b>${a.n}</b> — ${esc(a.act)}. <span style="color:var(--ink-3)">Responsable: ${esc(a.resp)}. Tiempo: ${num(a.dur, 2)} d${a.wait ? " + " + num(a.wait, 2) + " d de espera" : ""}.</span> Control: ${esc(a.control)}</p>`
          )
          .join("")}
      </div>`;
    }).join("");

    $("#docMetricas").innerHTML = [
      ["Actividades", A.acts, T.acts],
      ["Puntos de decisión", A.decisiones, T.decisiones],
      ["Entregas entre responsables", O.metricas.asis.handoffs, O.metricas.tobe.handoffs],
      ["Días hábiles de ciclo", num(A.dias, 1), num(T.dias, 1)],
      ["Días de trabajo efectivo", num(A.work, 1), num(T.work, 2)],
      ["Horas-hombre internas", num(A.hours, 1), num(T.hours, 1)],
      ["Plataformas con digitación manual", 5, 3],
      ["Toques al expediente", 3, 1],
      ["Firmas o aprobaciones separadas", 6, 2],
      ["Correos con los que se gestiona el trámite", 9, 1]
    ]
      .map(
        (r, i) => `<tr><td>${r[0]}</td><td class="num">${r[1]}</td><td class="num">${r[2]}</td>
      <td class="num" style="color:${Number(String(r[1]).replace(",", ".")) > Number(String(r[2]).replace(",", ".")) ? "#3D6A4D" : "var(--ink-2)"};font-weight:700">${
          String(r[1]).replace(",", ".") != String(r[2]).replace(",", ".") ? "−" + pct(Number(String(r[1]).replace(",", ".")), Number(String(r[2]).replace(",", "."))) + " %" : "—"
        }</td></tr>`
      )
      .join("");

    $("#docNormas").innerHTML = O.normativa.map((n) => `<li><b>${esc(n.norma)}.</b> ${esc(n.uso)}</li>`).join("");
    $("#docRiesgos").innerHTML = O.riesgos
      .map((r) => `<li><b>${esc(r.riesgo)}</b> (probabilidad ${r.prob}, impacto ${r.imp}). Mitigación: ${esc(r.mit)}</li>`)
      .join("");
    $("#docPlan").innerHTML = O.implementacion
      .map((p) => `<li><b>${esc(p.f)}.</b> ${esc(p.t)} Entregable: ${esc(p.e)}</li>`)
      .join("");
    $("#docCobertura").innerHTML = O.cobertura
      .map((c) => `<tr><td>${esc(c.req)}</td><td class="small">${esc(c.norma)}</td><td class="num" style="font-family:var(--mono);font-size:11px">${esc(c.act)}</td></tr>`)
      .join("");
  }

  /* ------------------------------------------------------------
     Botones globales
     ------------------------------------------------------------ */
  function initGlobal() {
    $("#drawerScrim").addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeDrawer();
    });
    $("#printBtn").addEventListener("click", () => {
      const active = $(".view.active").id.replace("view-", "");
      if (active !== "documento") {
        go("documento");
        setTimeout(() => window.print(), 250);
      } else window.print();
    });
    const zoomIn = $("#flowZoomIn"), zoomOut = $("#flowZoomOut"), fit = $("#flowFit");
    if (zoomIn) zoomIn.addEventListener("click", () => { flowZoom = Math.min(2.4, flowZoom + 0.15); applyFlowZoom(); });
    if (zoomOut) zoomOut.addEventListener("click", () => { flowZoom = Math.max(0.35, flowZoom - 0.15); applyFlowZoom(); });
    if (fit) fit.addEventListener("click", () => {
      const box = $("#flowScroll");
      const D = window.OPS_FLOWCHART;
      if (box && D) flowZoom = Math.max(0.3, Math.min(1, (box.clientWidth - 4) / D.W));
      applyFlowZoom();
    });
    $("#dgmGantt").addEventListener("click", () => {
      dgmMode = "gantt";
      renderFlujograma();
    });
    $("#dgmFlow").addEventListener("click", () => {
      dgmMode = "flow";
      renderFlujograma();
    });
    $("#flowAsisSwitch").addEventListener("click", () => {
      flowMode = "asis";
      renderFlow();
    });
    $("#flowTobeSwitch").addEventListener("click", () => {
      flowMode = "tobe";
      renderFlow();
    });
    $$(".acc-head").forEach((h) =>
      h.addEventListener("click", () => h.closest(".accordion").classList.toggle("open"))
    );
    $("#simReset").addEventListener("click", () => {
      simState = { ...SIM_DEFAULTS };
      renderSimulador();
    });
  }

  /* ------------------------------------------------------------
     Arranque
     ------------------------------------------------------------ */
  window.OPSUI = Object.assign(window.OPSUI || {}, { go, openTo, closeDrawer, renderFlowchart: (window.OPSUI || {}).renderFlowchart });
  document.addEventListener("DOMContentLoaded", () => {
    renderResumen();
    renderDiagnostico();
    renderFlujograma();
    renderFlowchart();
    renderAsisFlow();
    renderTobeFlow();
    renderFlow();
    renderPropuesta();
    renderSimulador();
    renderImplementacion();
    renderDocumento();
    initGlobal();
    const initial = location.hash.replace("#", "") || "resumen";
    go(initial);
  });

  // Resaltar animación de barras al entrar
  const obs = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          $$(".bar-fill", en.target).forEach((b) => {
            const w = b.style.width;
            b.style.width = "0%";
            requestAnimationFrame(() => (b.style.width = w));
          });
          obs.unobserve(en.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  window.addEventListener("load", () => $$(".view").forEach((v) => obs.observe(v)));
})();
