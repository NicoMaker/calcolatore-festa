/* Evento, gruppi di ospiti, parametri generali, categorie */
(function () {
  const App = window.App;
  const { h, fmt, num, uid, icon } = App.util;
  let root, guestBody, totals, catBox;

  function mount() {
    root = document.getElementById("tab-settings");
    root.replaceChildren();
    const S = App.state;

    // ---- Evento
    const ev = h(
      "div",
      { class: "card" },
      h("h2", null, "Evento"),
      h(
        "div",
        { class: "grid3" },
        field(
          "Nome festa",
          h("input", {
            type: "text",
            value: S.event.name,
            oninput: (e) => {
              S.event.name = e.target.value;
              App.change();
            },
          }),
        ),
        field(
          "Data",
          h("input", {
            type: "date",
            value: S.event.date,
            oninput: (e) => {
              S.event.date = e.target.value;
              App.change();
            },
          }),
        ),
        field(
          "Luogo",
          h("input", {
            type: "text",
            value: S.event.place,
            placeholder: "es. Casa / Sala feste",
            oninput: (e) => {
              S.event.place = e.target.value;
              App.change();
            },
          }),
        ),
      ),
      h(
        "label",
        { class: "switch" },
        h("input", {
          type: "checkbox",
          checked: S.event.alcoholFree,
          onchange: (e) => {
            S.event.alcoholFree = e.target.checked;
            App.change();
          },
        }),
        h(
          "span",
          null,
          "Festa senza alcol (il menu contiene solo bevande analcoliche)",
        ),
      ),
    );

    // ---- Ospiti
    guestBody = h("tbody");
    totals = h("tr", { class: "total" });
    const guests = h(
      "div",
      { class: "card" },
      h("h2", null, "Gruppi di ospiti"),
      h(
        "p",
        { class: "hint" },
        "Il fattore porzione dà meno cibo ai bambini (0,6) o più a chi mangia tanto (1,2). Porzioni equivalenti = numero × fattore.",
      ),
      h(
        "div",
        { class: "tablewrap" },
        h(
          "table",
          { class: "tbl rtable" },
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              [
                "Gruppo",
                "Numero",
                "Fattore porzione",
                "Porzioni equivalenti",
                "",
              ].map((t) => h("th", null, t)),
            ),
          ),
          guestBody,
          h("tfoot", null, totals),
        ),
      ),
      h(
        "button",
        {
          class: "btn",
          type: "button",
          onclick: () => {
            S.guests.push({
              id: uid(),
              name: "Nuovo gruppo",
              count: 0,
              factor: 1,
            });
            drawGuests();
            App.change();
          },
        },
        icon("plus"),
        "Aggiungi gruppo",
      ),
    );

    // ---- Parametri
    const app = h("input", {
      type: "number",
      step: "0.05",
      min: "0",
      value: S.appetite,
      oninput: (e) => {
        S.appetite = num(e.target.value, 1);
        App.change();
      },
    });
    const preset = (label, v) =>
      h(
        "button",
        {
          class: "chip",
          onclick: () => {
            S.appetite = v;
            app.value = v;
            App.change();
          },
        },
        label,
      );
    const params = h(
      "div",
      { class: "card" },
      h("h2", null, "Parametri generali"),
      h(
        "div",
        { class: "grid3" },
        field(
          "Fattore appetito",
          h(
            "div",
            { class: "row" },
            app,
            preset("Leggero 0,8", 0.8),
            preset("Normale 1", 1),
            preset("Forte 1,25", 1.25),
          ),
          "Moltiplica tutte le quantità",
        ),
        field(
          "Margine di sicurezza globale (%)",
          h("input", {
            type: "number",
            step: "1",
            min: "0",
            value: S.margin,
            oninput: (e) => {
              S.margin = num(e.target.value);
              App.change();
            },
          }),
          "Si può cambiare voce per voce nel Menu",
        ),
        field(
          "Budget massimo (€, 0 = nessuno)",
          h("input", {
            type: "number",
            step: "5",
            min: "0",
            value: S.budget,
            oninput: (e) => {
              S.budget = num(e.target.value);
              App.change();
            },
          }),
          "Il Riepilogo mostra se lo superi",
        ),
      ),
    );

    // ---- Categorie
    catBox = h("div", { class: "chips" });
    const newCat = h("input", {
      type: "text",
      placeholder: "Nuova categoria…",
    });
    const addCat = () => {
      const v = newCat.value.trim();
      if (v && !S.categories.includes(v)) {
        S.categories.push(v);
        newCat.value = "";
        drawCats();
        App.change({ structure: true });
      }
    };
    newCat.addEventListener("keydown", (e) => {
      if (e.key === "Enter") addCat();
    });
    const cats = h(
      "div",
      { class: "card" },
      h("h2", null, "Categorie del menu"),
      catBox,
      h(
        "div",
        { class: "row" },
        newCat,
        h(
          "button",
          { class: "btn", type: "button", onclick: addCat },
          icon("plus"),
          "Aggiungi",
        ),
      ),
    );

    root.append(ev, guests, params, cats);
    drawGuests();
    drawCats();
  }

  function field(label, input, hint) {
    return h(
      "label",
      { class: "field" },
      h("span", null, label),
      input,
      hint ? h("small", null, hint) : null,
    );
  }

  function drawGuests() {
    const S = App.state;
    guestBody.replaceChildren();
    if (!S.guests.length)
      guestBody.append(
        h(
          "tr",
          { class: "emptyrow" },
          h(
            "td",
            { colspan: 5 },
            "Nessun gruppo: aggiungine uno per calcolare le quantità.",
          ),
        ),
      );
    S.guests.forEach((g) => {
      const eq = h(
        "td",
        {
          class: "num",
          dataset: { eq: g.id },
          "data-label": "Porzioni equivalenti",
        },
        "",
      );
      guestBody.append(
        h(
          "tr",
          null,
          h(
            "td",
            { "data-label": "Gruppo" },
            h("input", {
              type: "text",
              value: g.name,
              oninput: (e) => {
                g.name = e.target.value;
                App.change();
              },
            }),
          ),
          h(
            "td",
            { "data-label": "Numero" },
            h("input", {
              type: "number",
              min: "0",
              step: "1",
              inputmode: "numeric",
              value: g.count,
              oninput: (e) => {
                g.count = num(e.target.value);
                App.change();
              },
            }),
          ),
          h(
            "td",
            { "data-label": "Fattore porzione" },
            h("input", {
              type: "number",
              min: "0",
              step: "0.05",
              inputmode: "decimal",
              value: g.factor,
              oninput: (e) => {
                g.factor = num(e.target.value, 1);
                App.change();
              },
            }),
          ),
          eq,
          h(
            "td",
            { class: "acts" },
            h(
              "button",
              {
                class: "icon del",
                type: "button",
                title: "Elimina gruppo",
                "aria-label": "Elimina gruppo",
                onclick: () =>
                  App.destroy(
                    'Gruppo "' + (g.name || "") + '" eliminato',
                    () => {
                      S.guests = S.guests.filter((x) => x !== g);
                      drawGuests();
                    },
                  ),
              },
              icon("trash"),
            ),
          ),
        ),
      );
    });
  }

  function drawCats() {
    const S = App.state;
    catBox.replaceChildren(
      ...S.categories.map((c) => {
        const n = S.items.filter((i) => i.category === c).length;
        const inp = h("input", {
          type: "text",
          value: c,
          "aria-label": "Nome categoria",
          size: Math.max(6, c.length),
          onchange: (e) => rename(c, e.target.value.trim()),
        });
        return h(
          "span",
          { class: "chip static" },
          inp,
          h("em", { title: "Voci in questa categoria" }, n),
          h(
            "button",
            {
              class: "x",
              type: "button",
              title: "Elimina categoria",
              "aria-label": "Elimina categoria " + c,
              onclick: () => removeCat(c, n),
            },
            icon("x"),
          ),
        );
      }),
    );
  }
  function rename(from, to) {
    const S = App.state;
    if (!to || to === from) return drawCats();
    S.items.forEach((i) => {
      if (i.category === from) i.category = to;
    });
    S.catOff = (S.catOff || []).map((x) => (x === from ? to : x));
    S.categories = [...new Set(S.categories.map((x) => (x === from ? to : x)))]; // se esiste già, le categorie si uniscono
    drawCats();
    App.change({ structure: true });
  }
  function removeCat(c, n) {
    const S = App.state;
    let withItems = false;
    if (n) {
      withItems = confirm(
        'La categoria "' +
          c +
          '" contiene ' +
          n +
          (n === 1 ? " voce" : " voci") +
          ".\n\nOK = elimina categoria E voci\nAnnulla = non fare nulla",
      );
      if (!withItems) return;
    }
    App.destroy(
      'Categoria "' + c + '" eliminata',
      () => {
        S.categories = S.categories.filter((x) => x !== c);
        if (withItems) S.items = S.items.filter((i) => i.category !== c);
        drawCats();
      },
      { structure: true },
    );
  }

  function refresh() {
    if (!root) return;
    const S = App.state;
    S.guests.forEach((g) => {
      const td = guestBody.querySelector('[data-eq="' + g.id + '"]');
      if (td) td.textContent = fmt(num(g.count) * num(g.factor, 1), 2);
    });
    totals.replaceChildren(
      h("td", { "data-label": "" }, "Totale"),
      h(
        "td",
        { class: "num", "data-label": "Ospiti" },
        fmt(App.result.guestsTotal, 0),
      ),
      h("td", { class: "hide" }),
      h(
        "td",
        { class: "num", "data-label": "Porzioni" },
        fmt(App.result.portions, 2),
      ),
      h("td", { class: "hide" }),
    );
  }

  App.register({ mount, refresh });
})();
