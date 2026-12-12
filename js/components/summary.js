/* Riepilogo: indicatori, costi per categoria, voci più costose */
(function () {
  const App = window.App;
  const { h, fmt, money, pct } = App.util;
  let root,
    kpis,
    cats,
    top,
    budgetBox,
    catSel,
    topCat = "",
    topN = 10,
    topTitle;

  function mount() {
    root = document.getElementById("tab-summary");
    root.replaceChildren();
    kpis = h("div", { class: "kpis" });
    budgetBox = h("div");
    cats = h("div", { class: "bars" });
    top = h("div", { class: "bars" });
    catSel = App.util.chipBar((v) => {
      topCat = v;
      refresh();
    }, "Categoria");
    root.append(
      kpis,
      budgetBox,
      h("div", { class: "card" }, h("h2", null, "Costo per categoria"), cats),
      h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "cardhead" },
          (topTitle = h("h2", null, "Le voci più costose")),
          h(
            "div",
            { class: "row wrap" },
            catSel,
            App.util.dropdown(
              "Quante voci",
              [
                ["5", "Prime 5"],
                ["10", "Prime 10"],
                ["20", "Prime 20"],
                ["999", "Tutte"],
              ],
              String(topN),
              (v) => {
                topN = +v;
                refresh();
              },
            ),
          ),
        ),
        top,
      ),
    );
  }

  const kpi = (label, value, sub, cls) =>
    h(
      "div",
      { class: "kpi " + (cls || "") },
      h("span", null, label),
      h("strong", null, value),
      sub ? h("small", null, sub) : null,
    );

  function bar(label, value, max, extra) {
    return h(
      "div",
      { class: "bar" },
      h(
        "div",
        { class: "lbl" },
        h("span", null, label),
        h(
          "span",
          null,
          money(value),
          extra ? h("em", null, " " + extra) : null,
        ),
      ),
      h(
        "div",
        { class: "track" },
        h("div", {
          class: "fill",
          style: "width:" + (max > 0 ? (value / max) * 100 : 0) + "%",
        }),
      ),
    );
  }

  function refresh() {
    if (!root) return;
    const R = App.result,
      S = App.state;
    kpis.replaceChildren(
      kpi("Ospiti totali", fmt(R.guestsTotal, 0)),
      kpi("Porzioni equivalenti", fmt(R.portions, 1)),
      kpi("Costo totale", money(R.total), null, "hero"),
      kpi("Costo a persona", money(R.perPerson)),
    );

    budgetBox.replaceChildren();
    if (S.budget > 0) {
      const diff = S.budget - R.total;
      budgetBox.append(
        h(
          "div",
          { class: "note " + (diff >= 0 ? "ok" : "warn") },
          diff >= 0
            ? "✔ Sei dentro il budget di " +
                money(S.budget) +
                ": ti restano " +
                money(diff)
            : "⚠ Superi il budget di " +
                money(S.budget) +
                " di " +
                money(-diff),
        ),
      );
    }

    const maxC = Math.max(0, ...R.byCategory.map((c) => c.cost));
    cats.replaceChildren(
      ...R.byCategory.map((c) =>
        bar(c.name, c.cost, maxC, R.total ? pct(c.cost / R.total) : "0%"),
      ),
      h(
        "div",
        { class: "bar totalrow" },
        h(
          "div",
          { class: "lbl" },
          h("span", null, "Totale"),
          h("span", null, money(R.total)),
        ),
      ),
    );

    catSel.set(
      [
        { value: "", label: "Tutte le categorie" },
        ...R.cats.map((x) => ({ value: x, label: x })),
      ],
      topCat,
    );
    topCat = catSel.value;
    const tops = R.rows
      .filter((r) => r.cost > 0 && (!topCat || r.item.category === topCat))
      .sort((a, b) => b.cost - a.cost)
      .slice(0, topN);
    topTitle.textContent =
      topN >= 999
        ? "Tutte le voci per costo"
        : "Le " + topN + " voci più costose";
    top.replaceChildren(
      ...(tops.length
        ? tops.map((r, i) =>
            bar(i + 1 + ". " + r.item.name, r.cost, tops[0].cost),
          )
        : [h("p", { class: "hint" }, "Nessuna voce attiva.")]),
    );
  }

  App.register({ mount, refresh });
})();
