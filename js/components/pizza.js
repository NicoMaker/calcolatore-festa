/* Gusti: per OGNI voce del menu (pizza, pizzette, rustici, bibite, torte…) si dividono le quantità tra i gusti secondo le quote % */
(function () {
  const App = window.App;
  const { h, fmt, num, uid, icon, toast, copy } = App.util;
  let root,
    grid,
    kpis,
    bar,
    legend,
    check,
    srcSel,
    presetBox,
    presetWrap,
    quick,
    titleEl,
    tools;
  let live = new Map(); // id gusto -> { count, pct, card }

  const color = (i) => "var(--c" + (i % 8) + ")";
  const item = () =>
    App.state.items.find((i) => i.id === App.state.pizza.sourceId);
  const vset = (create) => App.variantSet(App.state.pizza.sourceId, create);
  const unitOf = () => (item() || {}).unit || "pezzi";
  const nText = (n) =>
    unitOf() === "pezzi" ? String(n) : App.calc.unitText(n, unitOf());
  const unitWord = () => (unitOf() === "pezzi" ? "pezzi" : "da ordinare");

  function mount() {
    root = document.getElementById("tab-pizza");
    root.replaceChildren();
    kpis = h("div", { class: "kpis pz-kpis" });
    bar = h("div", {
      class: "sbar pz-bar",
      role: "img",
      "aria-label": "Ripartizione dei gusti",
    });
    legend = h("ul", { class: "legend inline" });
    check = h("div");
    grid = h("div", { class: "flavors" });
    titleEl = h("h2", null, "Ripartizione");
    quick = h("div", { class: "chips pz-quick" });
    srcSel = App.util.combo(
      (v) => {
        App.state.pizza.sourceId = v;
        draw();
        App.change();
      },
      "Voce del menu",
      { search: true },
    );
    presetBox = h("div", { class: "chips" });
    presetWrap = h(
      "details",
      { class: "presets" },
      h("summary", { class: "btn" }, icon("plus"), "Aggiungi da gusti pronti"),
      h(
        "p",
        { class: "hint" },
        "Tocca un gusto per aggiungerlo. Quelli già presenti sono segnati.",
      ),
      presetBox,
    );
    tools = h(
      "div",
      { class: "row wrap pz-tools" },
      h(
        "button",
        { class: "btn", type: "button", onclick: normalize },
        "Normalizza a 100%",
      ),
      h(
        "button",
        { class: "btn", type: "button", onclick: equalSplit },
        "Parti uguali",
      ),
      h(
        "button",
        { class: "btn", type: "button", onclick: sortByShare },
        "Ordina per quota",
      ),
      h(
        "button",
        { class: "btn", type: "button", onclick: copyOrder },
        icon("copy"),
        "Copia ordine",
      ),
    );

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
            h("h2", null, "Gusti e varianti"),
            h(
              "p",
              { class: "hint" },
              "Scegli una voce del menu (pizza, pizzette, rustici, bibite, torte…) e dividila tra i gusti: cambi nomi e quote % e le quantità si calcolano da sole.",
            ),
          ),
        ),
        h(
          "label",
          { class: "field" },
          h("span", null, "Voce del menu"),
          srcSel,
        ),
        quick,
        h(
          "label",
          { class: "switch" },
          h("input", {
            type: "checkbox",
            checked: true,
            id: "pzExact",
            onchange: (e) => {
              vset(true).exact = e.target.checked;
              App.change();
            },
          }),
          h(
            "span",
            null,
            "Torna sempre al totale esatto (distribuisce l'arrotondamento). Se disattivo, arrotonda ogni gusto come nell'Excel.",
          ),
        ),
      ),
      kpis,
      h(
        "div",
        { class: "card" },
        h(
          "div",
          { class: "cardhead" },
          h("div", null, titleEl),
          h(
            "div",
            { class: "row wrap" },
            h(
              "button",
              {
                class: "btn primary",
                type: "button",
                onclick: () => addFlavor("Nuovo gusto", 10, true),
              },
              icon("plus"),
              "Nuovo gusto",
            ),
          ),
        ),
        bar,
        legend,
        check,
        grid,
        tools,
        presetWrap,
      ),
    );
    draw();
  }

  function addFlavor(name, share, focus) {
    const V = vset(true),
      f = { id: uid(), name, share: V.flavors.length ? share : 100 };
    V.flavors.push(f);
    draw();
    App.change();
    if (focus) {
      const l = live.get(f.id);
      if (l) {
        l.card.scrollIntoView({ block: "center", behavior: "smooth" });
        const i = l.card.querySelector("input[type=text]");
        i.focus();
        i.select();
      }
    }
  }

  function normalize() {
    const V = vset(false);
    if (!V) return;
    const sum = V.flavors.reduce((a, f) => a + num(f.share), 0);
    if (sum <= 0) return toast("Imposta almeno una quota");
    V.flavors.forEach(
      (f) => (f.share = Math.round((num(f.share) / sum) * 1000) / 10),
    );
    const d =
      Math.round((100 - V.flavors.reduce((a, f) => a + f.share, 0)) * 10) / 10;
    const big = [...V.flavors].sort((a, b) => b.share - a.share)[0];
    if (big && d) big.share = Math.round((big.share + d) * 10) / 10;
    draw();
    App.change();
  }
  function equalSplit() {
    const V = vset(false);
    if (!V || !V.flavors.length) return;
    App.destroy("Quote divise in parti uguali", () => {
      V.flavors.forEach(
        (f) => (f.share = Math.round(1000 / V.flavors.length) / 10),
      );
      draw();
    });
  }
  function sortByShare() {
    const V = vset(false);
    if (!V) return;
    V.flavors.sort((a, b) => num(b.share) - num(a.share));
    draw();
    App.change();
  }
  function orderText() {
    const it = item(),
      sp = it && App.calc.splitItem(it.id);
    if (!sp) return "";
    const lines = sp.rows
      .filter((x) => x.n > 0)
      .map(
        (x) =>
          (unitOf() === "pezzi"
            ? x.n + " × "
            : App.calc.unitText(x.n, unitOf()) + " ") + x.f.name,
      );
    return (
      (App.state.event.name || "Festa") +
      " — " +
      it.name +
      "\n" +
      lines.join("\n") +
      "\nTotale: " +
      nText(sp.assigned)
    );
  }
  async function copyOrder() {
    const t = orderText();
    if (!t) return toast("Aggiungi prima qualche gusto");
    toast(
      (await copy(t)) ? "Ordine copiato negli appunti" : "Copia non riuscita",
    );
  }

  function drawPresets() {
    const V = vset(false),
      have = new Set(
        ((V && V.flavors) || []).map((f) => f.name.trim().toLowerCase()),
      );
    const list = App.presetsFor(item());
    presetWrap.hidden = !list.length;
    presetBox.replaceChildren(
      ...list.map((n) => {
        const on = have.has(n.toLowerCase());
        return h(
          "button",
          {
            class: "chip" + (on ? " done" : ""),
            type: "button",
            disabled: on,
            title: on ? "Già presente" : "Aggiungi",
            onclick: () => addFlavor(n, 10, false),
          },
          on ? "✔ " + n : n,
        );
      }),
    );
  }

  function drawQuick() {
    const S = App.state,
      withV = S.items.filter(
        (i) => (App.variantSet(i.id, false) || { flavors: [] }).flavors.length,
      );
    quick.hidden = !withV.length;
    quick.replaceChildren(
      ...withV.map((i) =>
        h(
          "button",
          {
            class: "chip" + (i.id === S.pizza.sourceId ? " on" : ""),
            type: "button",
            onclick: () => {
              S.pizza.sourceId = i.id;
              draw();
              App.change();
            },
          },
          (i.name || "(senza nome)") +
            " · " +
            App.variantSet(i.id, false).flavors.length,
        ),
      ),
    );
  }

  function draw() {
    const S = App.state,
      P = S.pizza;
    if (!S.items.some((i) => i.id === P.sourceId))
      P.sourceId = (S.items[0] || {}).id;
    const V = vset(false),
      flavors = V ? V.flavors : [];
    const it = item();
    titleEl.textContent = "Ripartizione" + (it ? " · " + (it.name || "") : "");
    const ex = document.getElementById("pzExact");
    if (ex) ex.checked = V ? V.exact : true;
    live = new Map();
    grid.replaceChildren(
      ...flavors.map((f, i) => {
        const count = h("strong", null, "0"),
          pct = h("small", null, ""),
          word = h("span", null, unitWord());
        const slider = h("input", {
          type: "range",
          min: "0",
          max: "100",
          step: "1",
          value: Math.min(100, num(f.share)),
          "aria-label": "Quota " + f.name,
        });
        const numIn = h("input", {
          type: "number",
          min: "0",
          step: "1",
          inputmode: "decimal",
          value: f.share,
          "aria-label": "Quota % " + f.name,
        });
        slider.addEventListener("input", () => {
          f.share = num(slider.value);
          numIn.value = f.share;
          App.change();
        });
        numIn.addEventListener("input", () => {
          f.share = Math.max(0, num(numIn.value));
          slider.value = Math.min(100, f.share);
          App.change();
        });
        const card = h(
          "div",
          { class: "flavor", style: "--fc:" + color(i) },
          h(
            "div",
            { class: "ftop" },
            h("i", { class: "dot" }),
            h("input", {
              type: "text",
              value: f.name,
              placeholder: "Nome gusto",
              "aria-label": "Nome gusto",
              oninput: (e) => {
                f.name = e.target.value;
                App.change();
              },
            }),
            h(
              "button",
              {
                class: "icon del",
                type: "button",
                title: "Elimina gusto",
                "aria-label": "Elimina gusto " + f.name,
                onclick: () =>
                  App.destroy(
                    'Gusto "' + (f.name || "") + '" eliminato',
                    () => {
                      V.flavors = V.flavors.filter((x) => x !== f);
                      draw();
                    },
                  ),
              },
              icon("trash"),
            ),
          ),
          h(
            "div",
            { class: "fmid" },
            h("div", { class: "fcount" }, count, word, pct),
            h(
              "div",
              { class: "fshare" },
              slider,
              h("label", { class: "pctbox" }, numIn, h("span", null, "%")),
            ),
          ),
        );
        live.set(f.id, { count, pct, card });
        return card;
      }),
    );
    if (!flavors.length)
      grid.append(
        h(
          "div",
          { class: "empty" },
          h("strong", null, "Nessun gusto per questa voce"),
          h(
            "p",
            null,
            "Aggiungine uno o scegli tra i gusti pronti: serve solo se vuoi dividere la voce per gusto.",
          ),
        ),
      );
    tools.hidden = !flavors.length;
    drawPresets();
    drawQuick();
  }

  function refresh() {
    if (!root) return;
    const S = App.state;
    srcSel.set(
      S.items.map((i) => {
        const v = App.variantSet(i.id, false),
          n = v ? v.flavors.length : 0;
        return {
          value: i.id,
          label:
            (i.name || "(senza nome)") + (i.active ? "" : " (disattivata)"),
          count: n ? n + " gusti" : null,
        };
      }),
      S.pizza.sourceId,
    );

    const r = App.result.rows.find((x) => x.id === S.pizza.sourceId);
    const total = r ? r.need : 0;
    const V = vset(false),
      flavors = V ? V.flavors : [];
    const sp = App.calc.splitPizza(total, flavors, V ? V.exact : true);
    const sumOk = Math.abs(sp.sum - 100) < 0.01;
    kpis.replaceChildren(
      h(
        "div",
        { class: "kpi hero" },
        h("span", null, "Da ordinare"),
        h("strong", null, nText(total)),
        r && !r.on
          ? h("small", null, "⚠ la voce è disattivata nel Menu")
          : null,
      ),
      h(
        "div",
        { class: "kpi" },
        h("span", null, "Gusti"),
        h(
          "strong",
          null,
          fmt(flavors.filter((f) => String(f.name || "").trim()).length, 0),
        ),
      ),
      h(
        "div",
        { class: "kpi" },
        h("span", null, "Quote totali"),
        h("strong", { class: sumOk ? "okc" : "warnc" }, fmt(sp.sum, 1) + "%"),
      ),
    );

    sp.rows.forEach((m) => {
      const l = live.get(m.f.id);
      if (!l) return;
      l.count.textContent = nText(m.n);
      l.pct.textContent = total
        ? fmt((m.n / total) * 100, 0) + "% del totale"
        : "";
    });
    flavors.forEach((f) => {
      const l = live.get(f.id);
      if (l && !sp.rows.some((m) => m.f === f)) {
        l.count.textContent = "0";
        l.pct.textContent = "senza nome";
      }
    });

    const withN = sp.rows.filter((m) => m.n > 0);
    bar.replaceChildren(
      ...withN.map((m) =>
        h(
          "div",
          {
            style: "flex:" + m.n + ";background:" + color(flavors.indexOf(m.f)),
            title: m.f.name + ": " + nText(m.n),
          },
          m.n / Math.max(1, sp.assigned) > 0.08 && unitOf() === "pezzi"
            ? m.n
            : "",
        ),
      ),
    );
    bar.hidden = !withN.length;
    legend.replaceChildren(
      ...withN.map((m) =>
        h(
          "li",
          null,
          h("i", { style: "background:" + color(flavors.indexOf(m.f)) }),
          m.f.name,
          h("em", null, nText(m.n)),
        ),
      ),
    );
    legend.hidden = !withN.length;

    const diff = total - sp.assigned;
    check.replaceChildren(
      ...(flavors.length
        ? [
            sumOk
              ? h("div", { class: "note ok" }, "✔ Quote ok (100%)")
              : h(
                  "div",
                  { class: "note warn" },
                  "⚠ Le quote fanno " +
                    fmt(sp.sum, 1) +
                    "%, dovrebbero fare 100%" +
                    (!V || V.exact
                      ? " (le quantità vengono comunque ripartite in proporzione)"
                      : "") +
                    ". ",
                  h(
                    "button",
                    { class: "linkbtn", type: "button", onclick: normalize },
                    "Normalizza",
                  ),
                ),
            diff !== 0
              ? h(
                  "div",
                  { class: "note warn" },
                  "Differenza per arrotondamento: " +
                    diff +
                    ". Aggiungi o togli al gusto più richiesto.",
                )
              : null,
          ].filter(Boolean)
        : []),
    );
  }

  App.listen("pizza", () => {
    if (root) {
      draw();
      refresh();
    }
  });
  App.register({ mount, refresh });
})();
