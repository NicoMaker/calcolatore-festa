/* Barra delle categorie: scegli cosa includere nel calcolo (tutte, solo una, solo alcune) */
(function () {
  const App = window.App;
  const { h, money } = App.util;
  let box;

  function mount() {
    box = document.getElementById("catbar");
  }

  function setOff(list) {
    App.state.catOff = list;
    App.change({ structure: true });
  }
  function toggle(c) {
    const off = new Set(App.state.catOff || []);
    off.has(c) ? off.delete(c) : off.add(c);
    // non lasciare tutto escluso per sbaglio: se succede resta comunque valido (totale 0)
    setOff([...off]);
  }

  function refresh() {
    if (!box) return;
    const cats = App.result.cats,
      off = new Set(App.state.catOff || []);
    const chips = cats.map((c) => {
      const on = !off.has(c);
      const cost = App.result.byCategory.find((x) => x.name === c);
      const n = App.state.items.filter(
        (i) => i.category === c && i.active,
      ).length;
      return h(
        "span",
        { class: "cchip" + (on ? " on" : "") },
        h(
          "button",
          {
            type: "button",
            class: "cmain",
            "aria-pressed": String(on),
            title: on ? "Escludi dal calcolo" : "Includi nel calcolo",
            onclick: () => toggle(c),
          },
          h("i", { class: "cbox" }, on ? "✔" : ""),
          h("span", null, c),
          h("em", null, on && cost ? money(cost.cost) : n + " voci"),
        ),
        h(
          "button",
          {
            type: "button",
            class: "csolo",
            title: "Solo " + c,
            "aria-label": "Solo " + c,
            onclick: () => setOff(cats.filter((x) => x !== c)),
          },
          "solo",
        ),
      );
    });
    const all = off.size === 0;
    box.replaceChildren(
      h("span", { class: "clabel" }, "Includi:"),
      h("div", { class: "cscroll" }, ...chips),
      h(
        "button",
        {
          type: "button",
          class: "btn ghost cbtn",
          disabled: all,
          onclick: () => setOff([]),
        },
        "Tutte",
      ),
    );
  }

  App.register({ mount, refresh });
})();
