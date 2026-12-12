/* Lista della spesa: ricerca, filtri a tendina, ordinamento, spunte, copia e stampa */
(function () {
  const App = window.App;
  const { h, money, copy, toast, icon, chipBar, dropdown } = App.util;
  let root,
    list,
    foot,
    bar,
    catSel,
    search = "",
    cat = "",
    state = "all",
    sort = "cat";

  function mount() {
    root = document.getElementById("tab-shopping");
    root.replaceChildren();
    list = h("div");
    foot = h("div", { class: "shopfoot" });
    bar = h("div", { class: "progress" });
    catSel = chipBar((v) => {
      cat = v;
      refresh();
    }, "Categoria");
    root.append(
      h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "cardhead" },
          h(
            "div",
            null,
            h("h2", null, "Lista della spesa"),
            h(
              "p",
              { class: "hint" },
              "Solo le voci attive da comprare. Spunta quello che hai già preso.",
            ),
          ),
          h(
            "div",
            { class: "row wrap noprint" },
            h(
              "button",
              { class: "btn", type: "button", onclick: copyList },
              icon("copy"),
              "Copia lista",
            ),
            h(
              "button",
              { class: "btn", type: "button", onclick: () => window.print() },
              icon("printer"),
              "Stampa",
            ),
          ),
        ),
        h(
          "div",
          { class: "filters noprint" },
          h(
            "label",
            { class: "searchbox" },
            icon("search"),
            h("input", {
              type: "search",
              placeholder: "Cerca nella lista…",
              "aria-label": "Cerca",
              oninput: (e) => {
                search = e.target.value.toLowerCase().trim();
                refresh();
              },
            }),
          ),
          catSel,
          dropdown(
            "Stato",
            [
              ["all", "Tutte"],
              ["todo", "Da comprare"],
              ["done", "Già comprate"],
            ],
            state,
            (v) => {
              state = v;
              refresh();
            },
          ),
          dropdown(
            "Ordina",
            [
              ["cat", "Per categoria"],
              ["name", "Nome A → Z"],
              ["cost-desc", "Costo: più alto"],
              ["cost-asc", "Costo: più basso"],
            ],
            sort,
            (v) => {
              sort = v;
              refresh();
            },
          ),
          h(
            "button",
            {
              class: "btn ghost",
              type: "button",
              onclick: () => {
                App.state.checked = {};
                App.change();
              },
            },
            "Togli tutte le spunte",
          ),
        ),
        bar,
        list,
        foot,
      ),
    );
  }

  const buyRows = () => App.result.rows.filter((r) => r.packs > 0);
  const shown = () => {
    const S = App.state;
    let rs = buyRows().filter(
      (r) =>
        (!cat || r.item.category === cat) &&
        (!search ||
          (r.item.name + " " + r.item.category + " " + r.item.note)
            .toLowerCase()
            .includes(search)) &&
        (state === "all" || (state === "done") === !!S.checked[r.id]),
    );
    const cats = App.result.cats,
      idx = (r) => App.state.items.indexOf(r.item);
    const by = {
      cat: (a, b) =>
        cats.indexOf(a.item.category) - cats.indexOf(b.item.category) ||
        idx(a) - idx(b),
      name: (a, b) => a.item.name.localeCompare(b.item.name, "it"),
      "cost-desc": (a, b) => b.cost - a.cost,
      "cost-asc": (a, b) => a.cost - b.cost,
    };
    return rs.sort(by[sort]);
  };

  function copyList() {
    const lines = ["Spesa – " + (App.state.event.name || "Festa")];
    const rs = shown();
    App.result.cats.forEach((c) => {
      const x = rs.filter((r) => r.item.category === c);
      if (!x.length) return;
      lines.push("", c.toUpperCase());
      x.forEach((r) => {
        lines.push(
          (App.state.checked[r.id] ? "☑ " : "☐ ") +
            r.item.name +
            ": " +
            r.packs +
            " × " +
            r.item.packName +
            " (" +
            money(r.cost) +
            ")",
        );
        const ft = App.calc.flavorText(r.id);
        if (ft) lines.push("    " + ft);
      });
    });
    lines.push("", "Totale: " + money(rs.reduce((a, r) => a + r.cost, 0)));
    copy(lines.join("\n")).then((ok) =>
      toast(ok ? "Lista copiata" : "Copia non riuscita"),
    );
  }

  const row = (r) =>
    h(
      "label",
      { class: "shop" + (App.state.checked[r.id] ? " done" : "") },
      h("input", {
        type: "checkbox",
        checked: !!App.state.checked[r.id],
        onchange: (e) => {
          App.state.checked[r.id] = e.target.checked;
          App.change();
        },
      }),
      h(
        "span",
        { class: "n" },
        r.item.name,
        r.item.note ? h("small", null, r.item.note) : null,
        App.calc.flavorText(r.id)
          ? h("small", { class: "fl" }, "🍕 " + App.calc.flavorText(r.id))
          : null,
      ),
      h("span", { class: "q" }, r.packs + " × " + (r.item.packName || "conf.")),
      h("span", { class: "c" }, money(r.cost)),
    );

  function refresh() {
    if (!root) return;
    const S = App.state,
      all = buyRows(),
      rs = shown();
    const base = (r) => true;
    catSel.set(
      [
        { value: "", label: "Tutte le categorie", count: all.length },
        ...App.result.cats.map((c) => ({
          value: c,
          label: c,
          count: all.filter((r) => r.item.category === c).length,
        })),
      ],
      cat,
    );
    cat = catSel.value;

    list.replaceChildren();
    if (sort === "cat") {
      App.result.cats.forEach((c) => {
        const x = rs.filter((r) => r.item.category === c);
        if (x.length) list.append(h("h3", null, c), ...x.map(row));
      });
    } else list.append(...rs.map(row));
    if (!rs.length)
      list.append(
        h(
          "div",
          { class: "empty" },
          h(
            "strong",
            null,
            all.length ? "Nessuna voce trovata" : "Niente da comprare",
          ),
          h(
            "p",
            null,
            all.length
              ? "Cambia la ricerca o i filtri."
              : "Attiva qualche voce nel Menu per vederla qui.",
          ),
        ),
      );

    const done = all.filter((r) => S.checked[r.id]).length;
    bar.replaceChildren(
      h(
        "div",
        { class: "track" },
        h("div", {
          class: "fill solid",
          style: "width:" + (all.length ? (done / all.length) * 100 : 0) + "%",
        }),
      ),
    );
    const left = all
      .filter((r) => !S.checked[r.id])
      .reduce((a, r) => a + r.cost, 0);
    foot.replaceChildren(
      h(
        "span",
        null,
        done +
          " / " +
          all.length +
          " comprate · ancora da spendere " +
          money(left),
      ),
      h("strong", null, "Totale " + money(App.result.total)),
    );
  }

  App.register({ mount, refresh });
})();
