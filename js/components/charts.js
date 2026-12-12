/* Grafici (SVG/CSS puri, nessuna libreria: funzionano anche offline) */
(function () {
  const App = window.App;
  const { h, fmt, money, pct } = App.util;
  const NS = "http://www.w3.org/2000/svg";
  const COLORS = 8;
  let root,
    grid,
    catFilter = "",
    catSel;

  const svg = (tag, attrs, ...kids) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
    kids.forEach(
      (c) => c != null && e.append(c.nodeType ? c : document.createTextNode(c)),
    );
    return e;
  };
  const col = (i) => "var(--c" + (i % COLORS) + ")";

  function mount() {
    root = document.getElementById("tab-charts");
    catSel = App.util.chipBar((v) => {
      catFilter = v;
      refresh();
    }, "Categoria");
    root.replaceChildren(
      h(
        "div",
        { class: "filters" },
        catSel,
        h(
          "p",
          { class: "hint" },
          "I grafici si aggiornano da soli. Il filtro vale per i grafici delle singole voci.",
        ),
      ),
    );
    grid = h("div", { class: "chartgrid" });
    root.append(grid);
  }

  function card(title, sub, body) {
    return h(
      "div",
      { class: "card chart" },
      h("h2", null, title),
      sub ? h("p", { class: "hint" }, sub) : null,
      body,
    );
  }
  const empty = () =>
    h(
      "p",
      { class: "hint" },
      "Nessun dato da mostrare: attiva qualche voce nel Menu.",
    );

  /* Ciambella + legenda */
  function donut(data, fmtVal, centerTop, centerBottom) {
    const items = data.filter((d) => d.value > 0);
    const total = items.reduce((a, d) => a + d.value, 0);
    if (!total) return empty();
    const R = 70,
      C = 2 * Math.PI * R;
    let off = 0;
    const s = svg(
      "svg",
      { viewBox: "0 0 200 200", class: "donut", role: "img" },
      svg("circle", {
        cx: 100,
        cy: 100,
        r: R,
        fill: "none",
        stroke: "var(--line)",
        "stroke-width": 28,
      }),
    );
    items.forEach((d, i) => {
      const len = (d.value / total) * C;
      s.append(
        svg(
          "circle",
          {
            cx: 100,
            cy: 100,
            r: R,
            fill: "none",
            stroke: col(i),
            "stroke-width": 28,
            "stroke-dasharray": len + " " + (C - len),
            "stroke-dashoffset": -off,
            transform: "rotate(-90 100 100)",
          },
          svg(
            "title",
            null,
            d.label +
              ": " +
              fmtVal(d.value) +
              " (" +
              pct(d.value / total) +
              ")",
          ),
        ),
      );
      off += len;
    });
    s.append(
      svg(
        "text",
        { x: 100, y: 98, "text-anchor": "middle", class: "ct" },
        centerTop,
      ),
      svg(
        "text",
        { x: 100, y: 118, "text-anchor": "middle", class: "cs" },
        centerBottom,
      ),
    );
    const legend = h(
      "ul",
      { class: "legend" },
      items.map((d, i) =>
        h(
          "li",
          null,
          h("i", { style: "background:" + col(i) }),
          h("span", null, d.label),
          h("b", null, fmtVal(d.value)),
          h("em", null, pct(d.value / total)),
        ),
      ),
    );
    return h("div", { class: "donutwrap" }, s, legend);
  }

  /* Barre orizzontali */
  function bars(data, fmtVal, colorOf) {
    if (!data.length) return empty();
    const max = Math.max(...data.map((d) => d.value));
    return h(
      "div",
      { class: "bars" },
      data.map((d) =>
        h(
          "div",
          { class: "bar", title: d.label + ": " + fmtVal(d.value) },
          h(
            "div",
            { class: "lbl" },
            h("span", null, d.label),
            h("span", null, fmtVal(d.value)),
          ),
          h(
            "div",
            { class: "track" },
            h("div", {
              class: "fill solid",
              style:
                "width:" +
                (max ? (d.value / max) * 100 : 0) +
                "%;background:" +
                colorOf(d),
            }),
          ),
        ),
      ),
    );
  }

  /* Barra impilata singola: costo a persona per categoria */
  function stacked(data, fmtVal) {
    const items = data.filter((d) => d.value > 0),
      total = items.reduce((a, d) => a + d.value, 0);
    if (!total) return empty();
    return h(
      "div",
      null,
      h(
        "div",
        { class: "sbar" },
        items.map((d, i) =>
          h(
            "div",
            {
              style: "flex:" + d.value + ";background:" + col(i),
              title: d.label + ": " + fmtVal(d.value),
            },
            d.value / total > 0.09 ? pct(d.value / total) : "",
          ),
        ),
      ),
      h(
        "ul",
        { class: "legend inline" },
        items.map((d, i) =>
          h(
            "li",
            null,
            h("i", { style: "background:" + col(i) }),
            h("span", null, d.label),
            h("b", null, fmtVal(d.value)),
          ),
        ),
      ),
    );
  }

  /* Linea: costo totale al variare degli ospiti */
  function line(points, current) {
    const W = 560,
      H = 250,
      L = 56,
      Rr = 16,
      T = 14,
      B = 34;
    const xs = points.map((p) => p.x),
      ys = points.map((p) => p.y);
    const x0 = Math.min(...xs),
      x1 = Math.max(...xs),
      y1 = Math.max(...ys) * 1.08 || 1;
    const X = (v) => L + ((v - x0) / (x1 - x0 || 1)) * (W - L - Rr);
    const Y = (v) => T + (1 - v / y1) * (H - T - B);
    const s = svg("svg", {
      viewBox: "0 0 " + W + " " + H,
      class: "line",
      role: "img",
    });
    for (let i = 0; i <= 4; i++) {
      const v = (y1 / 4) * i,
        y = Y(v);
      s.append(
        svg("line", { x1: L, x2: W - Rr, y1: y, y2: y, class: "grid" }),
        svg(
          "text",
          { x: L - 8, y: y + 4, "text-anchor": "end", class: "ax" },
          fmt(v, 0) + " €",
        ),
      );
    }
    points.forEach((p, i) => {
      if (i % Math.ceil(points.length / 8) === 0)
        s.append(
          svg(
            "text",
            { x: X(p.x), y: H - 12, "text-anchor": "middle", class: "ax" },
            p.x,
          ),
        );
    });
    s.append(
      svg(
        "text",
        { x: W - Rr, y: H - 1, "text-anchor": "end", class: "ax" },
        "ospiti",
      ),
    );
    s.append(
      svg("path", {
        d: points
          .map((p, i) => (i ? "L" : "M") + X(p.x) + " " + Y(p.y))
          .join(" "),
        fill: "none",
        stroke: col(0),
        "stroke-width": 3,
        "stroke-linejoin": "round",
      }),
    );
    points.forEach((p) =>
      s.append(
        svg(
          "circle",
          {
            cx: X(p.x),
            cy: Y(p.y),
            r: p.x === current ? 6 : 3.5,
            fill: p.x === current ? col(1) : col(0),
          },
          svg(
            "title",
            null,
            p.x +
              " ospiti: " +
              money(p.y) +
              " (" +
              money(p.x ? p.y / p.x : 0) +
              " a testa)",
          ),
        ),
      ),
    );
    return s;
  }

  function sensitivity() {
    const S = App.state,
      cur = App.result.guestsTotal;
    if (!cur) return null;
    const pts = [];
    const step = Math.max(5, Math.round(cur / 8 / 5) * 5);
    const set = new Set([cur]);
    for (let n = step; n <= Math.max(cur * 2, step * 6); n += step) set.add(n);
    [...set]
      .sort((a, b) => a - b)
      .forEach((n) => {
        const k = n / cur,
          c = JSON.parse(JSON.stringify(S));
        c.guests.forEach((g) => (g.count = (+g.count || 0) * k));
        pts.push({ x: n, y: App.calc.compute(c).total });
      });
    return { pts, cur };
  }

  function refresh() {
    if (!root) return;
    const S = App.state,
      R = App.result;
    catSel.set(
      [
        { value: "", label: "Tutte le categorie" },
        ...R.cats.map((x) => ({ value: x, label: x })),
      ],
      catFilter,
    );
    catFilter = catSel.value;
    const on = R.rows.filter(
      (r) => r.on && (!catFilter || r.item.category === catFilter),
    );
    const catIdx = (name) => Math.max(0, R.cats.indexOf(name));
    const catData = R.byCategory.map((c) => ({ label: c.name, value: c.cost }));
    const cards = [];

    cards.push(
      card(
        "Costo per categoria",
        "Quanto pesa ogni categoria sul totale di " + money(R.total),
        donut(catData, money, money(R.total), "totale"),
      ),
    );

    cards.push(
      card(
        "Costo a persona per categoria",
        "Totale " + money(R.perPerson) + " a testa",
        stacked(
          catData.map((d) => ({
            label: d.label,
            value: R.guestsTotal ? d.value / R.guestsTotal : 0,
          })),
          money,
        ),
      ),
    );

    cards.push(
      card(
        "Costo di ogni voce",
        "Voci attive, dalla più cara alla più economica",
        h(
          "div",
          null,
          bars(
            on
              .filter((r) => r.cost > 0)
              .sort((a, b) => b.cost - a.cost)
              .map((r) => ({
                label: r.item.name,
                value: r.cost,
                cat: r.item.category,
              })),
            money,
            (d) => col(catIdx(d.cat)),
          ),
          h(
            "ul",
            { class: "legend inline" },
            R.cats.map((c, i) =>
              h(
                "li",
                null,
                h("i", { style: "background:" + col(i) }),
                h("span", null, c),
              ),
            ),
          ),
        ),
      ),
    );

    const liquid = on
      .filter((r) => r.item.unit === "ml" && r.need > 0)
      .map((r) => ({ label: r.item.name, value: r.need / 1000 }));
    cards.push(
      card(
        "Bevande: litri necessari",
        "Quantità totale da avere, margine incluso",
        bars(
          liquid.sort((a, b) => b.value - a.value),
          (v) => fmt(v, 1) + " L",
          () => col(1),
        ),
      ),
    );

    const solid = on
      .filter((r) => r.item.unit === "g" && r.need > 0)
      .map((r) => ({ label: r.item.name, value: r.need / 1000 }));
    cards.push(
      card(
        "Cibo e dolci: kg necessari",
        "Voci a peso, margine incluso",
        bars(
          solid.sort((a, b) => b.value - a.value),
          (v) => fmt(v, 2) + " kg",
          () => col(2),
        ),
      ),
    );

    const pcs = on
      .filter((r) => r.item.unit === "pezzi" && r.need > 0)
      .map((r) => ({ label: r.item.name, value: r.need }));
    cards.push(
      card(
        "Pezzi necessari",
        "Pizze, bicchieri, piatti, tovaglioli…",
        bars(
          pcs.sort((a, b) => b.value - a.value),
          (v) => fmt(v, 0) + " pz",
          () => col(3),
        ),
      ),
    );

    S.items.forEach((it) => {
      const sp = App.calc.splitItem(it.id);
      if (!sp || !sp.row || !sp.row.on || sp.total <= 0) return;
      const pz = it.unit === "pezzi";
      cards.push(
        card(
          "Gusti · " + it.name,
          App.calc.unitText(sp.total, it.unit) + " da ordinare",
          donut(
            sp.rows.map((r) => ({ label: r.f.name, value: r.n })),
            (v) => (pz ? v + " pz" : App.calc.unitText(v, it.unit)),
            pz ? String(sp.total) : App.calc.unitText(sp.total, it.unit),
            pz ? "pezzi" : "",
          ),
        ),
      );
    });

    cards.push(
      card(
        "Ospiti per gruppo",
        "Persone e porzioni equivalenti",
        donut(
          S.guests.map((g) => ({ label: g.name, value: +g.count || 0 })),
          (v) => fmt(v, 0),
          fmt(R.guestsTotal, 0),
          "ospiti",
        ),
      ),
    );

    if (S.budget > 0) {
      const used = R.total / S.budget,
        over = used > 1;
      cards.push(
        card(
          "Budget",
          over
            ? "Superato di " + money(R.total - S.budget)
            : "Ti restano " + money(S.budget - R.total),
          h(
            "div",
            null,
            h(
              "div",
              { class: "track big" },
              h("div", {
                class: "fill solid",
                style:
                  "width:" +
                  Math.min(100, used * 100) +
                  "%;background:" +
                  (over ? "var(--warn)" : "var(--ok)"),
              }),
            ),
            h(
              "p",
              { class: "hint" },
              money(R.total) +
                " su " +
                money(S.budget) +
                " (" +
                pct(used) +
                ")",
            ),
          ),
        ),
      );
    }

    const sens = sensitivity();
    if (sens) {
      const c = card(
        "Costo al variare degli ospiti",
        "Se gli invitati aumentano o diminuiscono (stessi gruppi in proporzione). Il punto rosa sei tu.",
        line(sens.pts, sens.cur),
      );
      c.classList.add("wide");
      cards.push(c);
    }
    grid.replaceChildren(...cards);
  }

  App.register({ mount, refresh });
})();
