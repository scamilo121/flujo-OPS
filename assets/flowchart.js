/* ============================================================
   flujo-OPS · Render del diagrama de flujo (SVG)
   Usado por la aplicación y por el generador de artefactos.
   ============================================================ */
(function () {
  const PAL = {
    paper: "#F5F1E8", panel: "#FFFCF6", tint: "#F8F3E9", ink: "#141920", ink2: "#4A5260",
    ink3: "#7C838F", line: "#DDD6C7", line2: "#E9E3D7", navy: "#183349", copper: "#A5662B",
    green: "#3D6A4D", panel2: "#F7F2E7"
  };
  const PRINT = {
    paper: "#ffffff", panel: "#ffffff", tint: "#FAFAFA", panel2: "#F4F4F4", line: "#C9C9C9",
    line2: "#E6E6E6", ink: "#111111", ink2: "#3C3C3C", ink3: "#6B6B6B", navy: "#183349",
    copper: "#A5662B", green: "#3D6A4D"
  };

  const esc = (s) =>
    String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const path = (pts) => pts.map((p, i) => (i ? "L" : "M") + p.x.toFixed(1) + " " + p.y.toFixed(1)).join(" ");

  function renderFlowchart(D, theme) {
    const P = theme === "print" ? PRINT : PAL;
    const { W, H } = D;
    const laneY = (r) => D.TOP + (r - 1) * D.ROW_H;
    const laneCy = (r) => laneY(r) + D.ROW_H / 2;
    const colX = (c) => D.GRID_X + (c - 1) * D.CW;
    const COLW = (c) => (c === 15 ? D.COLW_MAX : D.CW);
    const PAD = 13;

    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Diagrama de flujo del procedimiento propuesto" font-family="Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif">`;
    s += `<title>Diagrama de flujo del procedimiento GCOP-P-010 propuesto</title>`;
    s += `<rect width="${W}" height="${H}" fill="${P.paper}"/>`;

    /* cabecera */
    s += `<text x="${D.GRID_X}" y="34" font-size="10" font-weight="700" letter-spacing="2.1" fill="${P.copper}">AGENCIA NACIONAL DE INFRAESTRUCTURA · GCOP-P-010</text>`;
    s += `<text x="${D.GRID_X}" y="64" font-size="26" font-weight="700" letter-spacing="-0.5" fill="${P.navy}">Diagrama de flujo del procedimiento propuesto</text>`;
    s += `<text x="${D.GRID_X}" y="85" font-size="11.6" fill="${P.ink2}">Contratación directa de prestación de servicios profesionales y de apoyo a la gestión · secuencia v008</text>`;
    s += `<text x="${D.GRID_X}" y="104" font-size="9.8" fill="${P.ink3}">Flujo funcional por ejecutor: cada banda es un responsable y el sentido de lectura es de izquierda a derecha.</text>`;
    let cxp = W - 26;
    for (let i = D.chips.length - 1; i >= 0; i--) {
      const w = D.chipW[i];
      cxp -= w;
      s += `<rect x="${cxp}" y="20" width="${w}" height="19" rx="9.5" fill="${P.navy}"/>`;
      s += `<text x="${cxp + w / 2}" y="33" text-anchor="middle" font-size="9.4" font-weight="700" fill="#fff">${esc(D.chips[i])}</text>`;
      cxp -= 6;
    }

    /* bandas de fase */
    D.phases.forEach((ph) => {
      const x0 = colX(ph.c0), x1 = colX(ph.c1) + COLW(ph.c1);
      s += `<rect x="${x0}" y="${D.HEAD_H}" width="${x1 - x0 - 4}" height="${D.BAND_H - 8}" rx="6" fill="${ph.color}" opacity="${theme === "print" ? 0.1 : 0.13}"/>`;
      s += `<rect x="${x0}" y="${D.HEAD_H}" width="3" height="${D.BAND_H - 8}" fill="${ph.color}"/>`;
      s += `<text x="${x0 + 11}" y="${D.HEAD_H + 18}" font-size="9.2" font-weight="800" letter-spacing=".8" fill="${ph.color}">${ph.id} · ${ph.nombre.toUpperCase()}</text>`;
    });

    /* carriles */
    D.lanes.forEach((l, i) => {
      const y = laneY(i + 1);
      s += `<rect x="0" y="${y}" width="${W}" height="${D.ROW_H}" fill="${theme === "print" ? (i % 2 ? "#FBFBFB" : "#FFFFFF") : i % 2 ? P.tint : P.panel}"/>`;
      s += `<rect x="0" y="${y}" width="${D.LABEL_W}" height="${D.ROW_H}" fill="${theme === "print" ? (i % 2 ? "#F1F1F1" : "#F8F8F8") : i % 2 ? "#F1EBDD" : P.panel2}"/>`;
      s += `<rect x="${D.LABEL_W - 4}" y="${y}" width="4" height="${D.ROW_H}" fill="${l.color}"/>`;
      const nm = l.labelLines;
      nm.forEach((ln, k) => {
        s += `<text x="14" y="${y + D.ROW_H / 2 - (nm.length - 1) * 6 + k * 12.2 - 2}" font-size="10.1" font-weight="700" fill="${l.color}">${esc(ln)}</text>`;
      });
      (l.quienLines || []).forEach((ln, k) => {
        s += `<text x="14" y="${y + D.ROW_H / 2 + 12 + k * 10.4}" font-size="8.3" fill="${P.ink3}">${esc(ln)}</text>`;
      });
      s += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${P.line}" stroke-width="1"/>`;
    });
    s += `<line x1="0" y1="${D.BOTTOM}" x2="${W}" y2="${D.BOTTOM}" stroke="${P.line}" stroke-width="1"/>`;
    s += `<line x1="${D.LABEL_W}" y1="${D.TOP}" x2="${D.LABEL_W}" y2="${D.BOTTOM}" stroke="${P.line}" stroke-width="1"/>`;

    /* flechas */
    D.arrows.forEach((ar) => {
      const stroke = ar.dotted ? "#8C8067" : P.navy;
      const mk = ar.dotted ? "ard" : ar.copper ? "arc" : "arn";
      s += `<path d="${path(ar.pts)}" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"${ar.dotted ? ' stroke-dasharray="5 4"' : ""} marker-end="url(#${mk})"/>`;
    });
    D.arrows.forEach((ar) => (ar.junctions || []).forEach((j) => {
      s += `<circle cx="${j.x}" cy="${j.y}" r="2.6" fill="${ar.dotted ? "#8C8067" : P.navy}"/>`;
    }));

    /* etiquetas de flecha */
    D.arrows.filter((a) => a.label).forEach((ar) => {
      const lp = ar.labelPos;
      if (ar.badge) {
        const col = ar.label === "NO" ? P.copper : P.navy;
        s += `<circle cx="${lp.x}" cy="${lp.y}" r="9.5" fill="${P.panel}" stroke="${col}" stroke-width="1.3"/>`;
        s += `<text x="${lp.x}" y="${lp.y + 3.3}" text-anchor="middle" font-size="8.6" font-weight="800" fill="${col}">${esc(ar.label)}</text>`;
        return;
      }
      const w = ar.labelW;
      const bx = lp.anchor === "start" ? lp.x : lp.anchor === "end" ? lp.x - w : lp.x - w / 2;
      s += `<rect x="${bx}" y="${lp.y - 8.5}" width="${w}" height="13.5" rx="3" fill="${P.panel}" stroke="${P.line}" stroke-width=".7"/>`;
      s += `<text x="${bx + w / 2}" y="${lp.y + 1.2}" text-anchor="middle" font-size="8.6" font-weight="600" fill="${ar.label.indexOf("NO") === 0 ? P.copper : P.ink2}">${esc(ar.label)}</text>`;
    });

    /* nodos */
    D.nodes.forEach((n) => {
      const col = D.lanes[n.row - 1].color;
      if (n.kind === "start" || n.kind === "end") {
        s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${n.h / 2}" fill="${P.navy}"/>`;
        const lines = n.titleLines;
        lines.forEach((ln, i) => {
          s += `<text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 - (lines.length - 1) * 6 + i * 12 + 3.4}" text-anchor="middle" font-size="10.6" font-weight="600" fill="#fff">${esc(ln)}</text>`;
        });
        return;
      }
      if (n.kind === "decs") {
        const d = `M${n.x + n.w / 2} ${n.y} L${n.x + n.w} ${n.y + n.h / 2} L${n.x + n.w / 2} ${n.y + n.h} L${n.x} ${n.y + n.h / 2} Z`;
        s += `<path d="${d}" fill="${theme === "print" ? "#fff" : P.panel}" stroke="${P.copper}" stroke-width="1.5"/>`;
        s += `<text x="${n.x + n.w / 2}" y="${n.y + 19}" text-anchor="middle" font-size="7.6" font-weight="800" letter-spacing=".7" fill="${P.copper}">${esc(n.tag)}</text>`;
        n.titleLines.forEach((ln, i) => {
          s += `<text x="${n.x + n.w / 2}" y="${n.y + n.h / 2 - (n.titleLines.length - 1) * 6 + i * 12.3 + 1.5}" text-anchor="middle" font-size="${n.titleSize}" font-weight="700" fill="${P.navy}">${esc(ln)}</text>`;
        });
        if (n.subLines.length) s += `<text x="${n.x + n.w / 2}" y="${n.y + n.h - 14}" text-anchor="middle" font-size="8.4" fill="${P.ink3}">${esc(n.subLines[0])}</text>`;
        return;
      }
      if (n.kind === "note") {
        s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${P.panel}" stroke="${P.ink3}" stroke-width="1.1" stroke-dasharray="3 2.4"/>`;
        s += `<text x="${n.x + PAD}" y="${n.y + 17}" font-size="7.2" font-weight="800" letter-spacing=".8" fill="${P.copper}">${esc((n.tag || "excepción").toUpperCase())}</text>`;
        let ty = n.y + 33;
        n.titleLines.forEach((ln, i) => {
          s += `<text x="${n.x + PAD}" y="${ty + i * 13.2}" font-size="${n.titleSize}" font-weight="700" fill="${P.ink}">${esc(ln)}</text>`;
        });
        ty += (n.titleLines.length - 1) * 13.2 + 14;
        n.metaLines.forEach((ln, i) => {
          s += `<text x="${n.x + PAD}" y="${ty + i * 11}" font-size="8.6" fill="${P.ink3}">${esc(ln)}</text>`;
        });
        return;
      }
      /* actividad */
      s += `<rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="8" fill="${n.cond ? (theme === "print" ? "#fff" : "#FCF4E6") : P.panel}" stroke="${col}" stroke-width="1.25"${n.cond ? ' stroke-dasharray="5 3"' : ""}/>`;
      s += `<rect x="${n.x}" y="${n.y + 9}" width="3.4" height="${n.h - 18}" rx="1.7" fill="${col}"/>`;
      if (n.fase) {
        const w = 9 + n.fase.length * 5.6;
        s += `<rect x="${n.x + PAD}" y="${n.y + 7}" width="${w}" height="12.4" rx="2.6" fill="${col}" opacity=".14"/>`;
        s += `<text x="${n.x + PAD + w / 2}" y="${n.y + 16.2}" text-anchor="middle" font-size="7.2" font-weight="800" fill="${col}">${n.fase}</text>`;
        s += `<text x="${n.x + PAD + w + 7}" y="${n.y + 16.2}" font-size="7.5" font-weight="800" letter-spacing=".5" fill="${P.ink3}">${n.tag}</text>`;
        if (n.cond) s += `<text x="${n.x + n.w - 8}" y="${n.y + 16.2}" text-anchor="end" font-size="6.8" font-weight="800" fill="${P.copper}">SI APLICA</text>`;
      }
      let ty = n.y + 33;
      n.titleLines.forEach((ln, i) => {
        s += `<text x="${n.x + PAD}" y="${ty + i * 13.6}" font-size="${n.titleSize}" font-weight="600" fill="${P.ink}">${esc(ln)}</text>`;
      });
      ty += (n.titleLines.length - 1) * 13.6;
      if (n.metaLines.length) {
        ty += 13.6;
        n.metaLines.forEach((ln, i) => {
          s += `<text x="${n.x + PAD}" y="${ty + i * 11.2}" font-size="8.5" fill="${P.ink3}">${esc(ln)}</text>`;
        });
      }
      if (n.timeTxt) {
        s += `<line x1="${n.x + PAD}" y1="${n.y + n.h - 17}" x2="${n.x + n.w - PAD}" y2="${n.y + n.h - 17}" stroke="${P.line2}" stroke-width="1"/>`;
        s += `<text x="${n.x + PAD}" y="${n.y + n.h - 6}" font-size="8.4" font-weight="700" fill="${col}">${esc(n.timeTxt)}</text>`;
        s += `<text x="${n.x + n.w - PAD}" y="${n.y + n.h - 6}" text-anchor="end" font-size="8.4" fill="${P.ink3}">${esc(n.hh)}</text>`;
      }
    });

    s += `<defs>
  <marker id="arn" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${P.navy}"/></marker>
  <marker id="ard" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#8C8067"/></marker>
  <marker id="arc" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${P.copper}"/></marker>
  </defs>`;

    /* leyenda */
    const ly = D.BOTTOM + 20;
    s += `<text x="14" y="${ly + 9}" font-size="8.2" font-weight="800" letter-spacing="1.3" fill="${P.ink3}">LEYENDA</text>`;
    D.legend.forEach(([k, txt], i) => {
      const x = 14 + (i % 3) * 780, y = ly + 30 + Math.floor(i / 3) * 20;
      if (k === "term") s += `<rect x="${x}" y="${y - 8}" width="24" height="11" rx="5.5" fill="${P.navy}"/>`;
      if (k === "proc") s += `<rect x="${x}" y="${y - 8}" width="24" height="12" rx="3" fill="${P.panel}" stroke="${P.navy}" stroke-width="1.1"/><rect x="${x}" y="${y - 6}" width="2.4" height="8" fill="${P.navy}"/>`;
      if (k === "decs") s += `<path d="M${x + 12} ${y - 9} L${x + 22} ${y - 2.5} L${x + 12} ${y + 4} L${x + 2} ${y - 2.5} Z" fill="${P.panel}" stroke="${P.copper}" stroke-width="1.1"/>`;
      if (k === "cond") s += `<rect x="${x}" y="${y - 8}" width="24" height="12" rx="3" fill="#FCF4E6" stroke="${P.copper}" stroke-width="1.1" stroke-dasharray="4 2.5"/>`;
      if (k === "note") s += `<rect x="${x}" y="${y - 8}" width="24" height="12" rx="3" fill="${P.panel}" stroke="${P.ink3}" stroke-width="1" stroke-dasharray="2.5 2"/>`;
      if (k === "flow") s += `<path d="M${x} ${y - 2} h20" stroke="${P.navy}" stroke-width="1.4" marker-end="url(#arn)"/>`;
      s += `<text x="${x + 32}" y="${y + 1}" font-size="8.8" fill="${P.ink2}">${esc(txt)}</text>`;
    });
    D.footer.forEach((t, i) => {
      s += `<text x="${W - 26}" y="${ly + 30 + i * 16}" text-anchor="end" font-size="8.6" fill="${P.ink3}">${esc(t)}</text>`;
    });
    s += `</svg>`;
    return s;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = { renderFlowchart };
  if (typeof window !== "undefined") (window.OPSUI = window.OPSUI || {}).renderFlowchart = renderFlowchart;
})();
