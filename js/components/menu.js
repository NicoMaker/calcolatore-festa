/* Menu: ogni voce è una scheda modificabile, eliminabile e con calcolo live. Catalogo per aggiungere voci pronte. */
(function () {
  const App = window.App;
  const { h, money, num, uid, icon, toast, chipBar, dropdown } = App.util;
  let root,
    body,
    filterCat = "",
    search = "",
    status = "all",
    sortBy = "manual",
    grouped = false,
    refs = new Map(),
    listEl,
    emptyEl,
    dlg;
  let openRows = new Set(),
    pzOpenId = null,
    pzEd = null,
    pzList = null,
    pzLive = new Map(),
    pzPreset = null;
  let chipsEl,
    statusDD,
    sortDD,
    countEl,
    heads = new Map(),
    collapsed = new Set(),
    viewTimer;

  function mount() {
    root = document.getElementById("tab-menu");
    root.replaceChildren();
    buildPz();
    listEl = h("datalist", { id: "catlist" });
    chipsEl = chipBar((v) => {
      filterCat = v;
      applyView();
    }, "Categoria");
    countEl = h("p", { class: "hint count" });
    body = h("tbody");
    emptyEl = h(
      "div",
      { class: "empty", hidden: true },
      h("strong", null, "Il menu è vuoto"),
      h("p", null, "Aggiungi una voce tua oppure scegli dal catalogo."),
      h("div", { class: "row center" }),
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
            h("h2", null, "Menu della festa"),
            h(
              "p",
              { class: "hint" },
              "Totale = quantità a testa × porzioni × appetito × (1 + margine), poi le confezioni si arrotondano per eccesso. Il formato confezione è nella stessa unità della quantità (250 per un sacchetto da 250 g; per i pezzi, quanti pezzi per confezione).",
            ),
          ),
          h(
            "div",
            { class: "row wrap" },
            h(
              "button",
              { class: "btn primary", type: "button", onclick: addItem },
              icon("plus"),
              "Nuova voce",
            ),
            h(
              "button",
              { class: "btn", type: "button", onclick: openCatalog },
              "Dal catalogo",
            ),
          ),
        ),
        h(
          "div",
          { class: "filters" },
          h(
            "label",
            { class: "searchbox" },
            icon("search"),
            h("input", {
              type: "search",
              placeholder: "Cerca per nome, nota o categoria…",
              "aria-label": "Cerca",
              oninput: (e) => {
                search = e.target.value.toLowerCase().trim();
                applyView();
              },
            }),
          ),
          chipsEl,
          (statusDD = dropdown(
            "Stato",
            [
              ["all", "Tutte le voci"],
              ["on", "Solo attive"],
              ["off", "Solo disattivate"],
            ],
            status,
            (v) => {
              status = v;
              applyView();
            },
          )),
          (sortDD = dropdown(
            "Ordina",
            [
              ["manual", "Ordine mio"],
              ["name", "Nome A → Z"],
              ["cat", "Categoria"],
              ["cost-desc", "Costo: più alto"],
              ["cost-asc", "Costo: più basso"],
            ],
            sortBy,
            (v) => {
              sortBy = v;
              applyView();
            },
          )),
          h(
            "label",
            { class: "check" },
            h("input", {
              type: "checkbox",
              onchange: (e) => {
                grouped = e.target.checked;
                applyView();
              },
            }),
            "Raggruppa per categoria",
          ),
          h(
            "button",
            { class: "btn ghost", type: "button", onclick: resetFilters },
            "Azzera filtri",
          ),
          h(
            "button",
            {
              class: "btn ghost",
              type: "button",
              onclick: () => toggleAll(true),
            },
            "Espandi tutte",
          ),
          h(
            "button",
            {
              class: "btn ghost",
              type: "button",
              onclick: () => toggleAll(false),
            },
            "Comprimi tutte",
          ),
          h(
            "details",
            { class: "bulk" },
            h("summary", { class: "btn" }, "Azioni di gruppo"),
            h(
              "div",
              { class: "pop left" },
              h(
                "button",
                { class: "mi", type: "button", onclick: () => bulk(true) },
                "Attiva tutte le voci mostrate",
              ),
              h(
                "button",
                { class: "mi", type: "button", onclick: () => bulk(false) },
                "Disattiva tutte le voci mostrate",
              ),
              h("hr"),
              h(
                "button",
                { class: "mi danger", type: "button", onclick: removeInactive },
                icon("trash"),
                "Elimina le voci disattivate",
              ),
              h(
                "button",
                { class: "mi danger", type: "button", onclick: removeShown },
                icon("trash"),
                "Elimina le voci mostrate",
              ),
              h(
                "button",
                { class: "mi danger", type: "button", onclick: removeAll },
                icon("trash"),
                "Svuota tutto il menu",
              ),
            ),
          ),
        ),
        countEl,
        h(
          "div",
          { class: "tablewrap open" },
          h("table", { class: "tbl menu" }, body),
        ),
        emptyEl,
        listEl,
      ),
    );
    body.addEventListener("focusout", schedule);
    body.addEventListener("change", schedule);
    draw();
  }
  function schedule() {
    clearTimeout(viewTimer);
    viewTimer = setTimeout(applyView, 180);
  }
  function resetFilters() {
    filterCat = "";
    search = "";
    status = "all";
    sortBy = "manual";
    grouped = false;
    root
      .querySelectorAll(".filters input[type=search]")
      .forEach((i) => (i.value = ""));
    statusDD.choose("all");
    sortDD.choose("manual");
    root
      .querySelectorAll(".filters input[type=checkbox]")
      .forEach((c) => (c.checked = false));
    applyView();
  }

  /* ---------- azioni ---------- */
  function newItem(o) {
    const S = App.state;
    return Object.assign(
      {
        id: uid(),
        category: S.categories[0] || "Altro",
        name: "Nuova voce",
        active: true,
        perHead: 100,
        unit: "g",
        margin: "",
        packSize: 1000,
        packName: "confezione",
        price: 1,
        note: "",
      },
      o,
    );
  }
  function addItem() {
    const it = newItem();
    App.state.items.push(it);
    openRows.add(it.id);
    draw();
    App.change({ structure: true });
    const tr = body.querySelector('[data-id="' + it.id + '"]');
    if (tr) {
      tr.scrollIntoView({ block: "center", behavior: "smooth" });
      const n = tr.querySelector(".name");
      n.focus();
      n.select();
    }
  }
  function shownItems() {
    return App.state.items.filter((it) => {
      const tr = body.querySelector('[data-id="' + it.id + '"]');
      return tr && !tr.hidden;
    });
  }
  function bulk(v) {
    shownItems().forEach((i) => (i.active = v));
    closeBulk();
    draw();
    App.change({ structure: true });
  }
  function removeShown() {
    closeBulk();
    const ids = new Set(shownItems().map((i) => i.id));
    if (!ids.size) return toast("Nessuna voce da eliminare");
    if (
      ids.size === App.state.items.length &&
      !confirm("Stai per eliminare tutte le voci. Continuare?")
    )
      return;
    App.destroy(
      ids.size + " voci eliminate",
      () => {
        App.state.items = App.state.items.filter((i) => !ids.has(i.id));
        draw();
      },
      { structure: true },
    );
  }
  function closeBulk() {
    const d = root.querySelector(".bulk");
    if (d) d.open = false;
  }
  function removeInactive() {
    closeBulk();
    const n = App.state.items.filter((i) => !i.active).length;
    if (!n) return toast("Non ci sono voci disattivate");
    App.destroy(
      n + " voci eliminate",
      () => {
        App.state.items = App.state.items.filter((i) => i.active);
        draw();
      },
      { structure: true },
    );
  }
  function removeAll() {
    closeBulk();
    if (!App.state.items.length) return;
    if (!confirm("Eliminare tutte le voci del menu?")) return;
    App.destroy(
      "Menu svuotato",
      () => {
        App.state.items = [];
        draw();
      },
      { structure: true },
    );
  }

  /* ---------- catalogo ---------- */
  function openCatalog() {
    const have = new Set(
      App.state.items.map((i) => i.name.trim().toLowerCase()),
    );
    const picked = new Set();
    let q = "",
      cat = "";
    const list = h("div", { class: "catlist" });
    const catChips = chipBar((v) => {
      cat = v;
      drawList();
    }, "Categoria");
    const count = h("span");
    const addBtn = h(
      "button",
      { class: "btn primary", type: "button", disabled: true },
      "Aggiungi",
    );
    const upd = () => {
      count.textContent = picked.size;
      addBtn.disabled = !picked.size;
      addBtn.replaceChildren(
        "Aggiungi " + picked.size + (picked.size === 1 ? " voce" : " voci"),
      );
    };
    const drawList = () => {
      list.replaceChildren();
      const cats = [...new Set(App.catalog.map((c) => c.category))];
      catChips.set(
        [
          { value: "", label: "Tutte", count: App.catalog.length },
          ...cats.map((c) => ({
            value: c,
            label: c,
            count: App.catalog.filter((x) => x.category === c).length,
          })),
        ],
        cat,
      );
      cats
        .filter((c) => !cat || c === cat)
        .forEach((c) => {
          const rows = App.catalog.filter(
            (x) => x.category === c && (!q || x.name.toLowerCase().includes(q)),
          );
          if (!rows.length) return;
          list.append(
            h("h3", null, c),
            ...rows.map((x) => {
              const idx = App.catalog.indexOf(x),
                dup = have.has(x.name.toLowerCase());
              return h(
                "label",
                { class: "catrow" + (dup ? " dup" : "") },
                h("input", {
                  type: "checkbox",
                  checked: picked.has(idx),
                  onchange: (e) => {
                    e.target.checked ? picked.add(idx) : picked.delete(idx);
                    upd();
                  },
                }),
                h(
                  "span",
                  { class: "n" },
                  x.name,
                  dup ? h("em", null, " già nel menu") : null,
                ),
                h(
                  "span",
                  { class: "m" },
                  x.perHead +
                    " " +
                    x.unit +
                    " a testa · " +
                    money(x.price) +
                    " / " +
                    x.packName,
                ),
              );
            }),
          );
        });
      if (!list.children.length)
        list.append(h("p", { class: "hint" }, "Nessun risultato."));
    };
    addBtn.onclick = () => {
      [...picked]
        .sort((a, b) => a - b)
        .forEach((i) => {
          const x = App.catalog[i];
          if (x.category && !App.state.categories.includes(x.category))
            App.state.categories.push(x.category);
          App.state.items.push(newItem(Object.assign({}, x)));
        });
      const n = picked.size;
      dlg.close();
      draw();
      App.change({ structure: true });
      toast(n + (n === 1 ? " voce aggiunta" : " voci aggiunte"));
    };
    if (dlg) dlg.remove();
    dlg = h(
      "dialog",
      { class: "dlg", "aria-label": "Catalogo voci" },
      h(
        "div",
        { class: "dlghead" },
        h("h2", null, "Catalogo voci"),
        h(
          "button",
          {
            class: "icon",
            type: "button",
            "aria-label": "Chiudi",
            onclick: () => dlg.close(),
          },
          icon("x"),
        ),
      ),
      h(
        "label",
        { class: "searchbox" },
        icon("search"),
        h("input", {
          type: "search",
          placeholder: "Cerca nel catalogo…",
          oninput: (e) => {
            q = e.target.value.toLowerCase();
            drawList();
          },
        }),
      ),
      catChips,
      list,
      h(
        "div",
        { class: "dlgfoot" },
        h(
          "span",
          { class: "hint" },
          "Prezzi e quantità sono stime: poi li modifichi nel menu.",
        ),
        addBtn,
      ),
    );
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
    document.body.append(dlg);
    drawList();
    upd();
    dlg.showModal();
  }

  /* ---------- disegno ---------- */
  function draw() {
    refs = new Map();
    heads = new Map();
    body.replaceChildren(...App.state.items.map(row));
    drawLists();
    applyView();
  }

  function drawLists() {
    const cats = App.result ? App.result.cats : App.state.categories;
    listEl.replaceChildren(...cats.map((c) => h("option", { value: c })));
  }

  const resOf = () => new Map(App.result.rows.map((r) => [r.id, r]));

  // Filtra, ordina e (se richiesto) raggruppa le schede. Cambia l'ordine nel DOM solo se serve, così non si perde il cursore.
  function applyView() {
    const S = App.state,
      R = resOf();
    if (!S.items.length || !App.result) {
      emptyEl.hidden = false;
      return meta();
    }
    const text = (it) =>
      (it.name + " " + it.note + " " + it.category).toLowerCase();
    const base = (it) =>
      (!search || text(it).includes(search)) &&
      (status === "all" || (status === "on") === !!it.active);
    const list = S.items.filter(
      (it) => base(it) && (!filterCat || it.category === filterCat),
    );

    const cats = App.result.cats;
    chipsEl.set(
      [
        {
          value: "",
          label: "Tutte le categorie",
          count: S.items.filter(base).length,
        },
        ...cats.map((c) => ({
          value: c,
          label: c,
          count: S.items.filter((it) => base(it) && it.category === c).length,
        })),
      ],
      filterCat,
    );

    const cost = (it) => (R.get(it.id) || { cost: 0 }).cost;
    const idx = (it) => S.items.indexOf(it);
    const sorters = {
      manual: (a, b) => idx(a) - idx(b),
      name: (a, b) => a.name.localeCompare(b.name, "it"),
      cat: (a, b) =>
        cats.indexOf(a.category) - cats.indexOf(b.category) || idx(a) - idx(b),
      "cost-desc": (a, b) => cost(b) - cost(a),
      "cost-asc": (a, b) => cost(a) - cost(b),
    };
    list.sort(sorters[sortBy] || sorters.manual);

    const trOf = (it) => body.querySelector('[data-id="' + it.id + '"]');
    const seq = [];
    const shown = new Set(list.map((i) => i.id));
    if (grouped) {
      const order = [...new Set(list.map((i) => i.category))];
      if (sortBy === "manual" || sortBy === "name")
        order.sort((a, b) => cats.indexOf(a) - cats.indexOf(b));
      order.forEach((c) => {
        seq.push(head(c));
        list.filter((i) => i.category === c).forEach((i) => seq.push(trOf(i)));
      });
    } else list.forEach((i) => seq.push(trOf(i)));
    const hiddenRows = S.items.filter((i) => !shown.has(i.id)).map(trOf);
    const full = [...seq, ...hiddenRows].filter(Boolean);
    const cur = Array.from(body.children);
    if (cur.length !== full.length || cur.some((n, k) => n !== full[k]))
      body.replaceChildren(...full);

    S.items.forEach((i) => {
      const tr = trOf(i);
      if (tr)
        tr.hidden = !shown.has(i.id) || (grouped && collapsed.has(i.category));
    });
    heads.forEach(
      (hd, c) => (hd.hidden = !grouped || !list.some((i) => i.category === c)),
    );
    meta(list);
  }

  function head(c) {
    if (!heads.has(c)) {
      const label = h("span", { class: "gl" }),
        sub = h("span", { class: "gs" });
      const tr = h(
        "tr",
        { class: "grouphead" },
        h(
          "td",
          { colspan: 14 },
          h(
            "button",
            {
              type: "button",
              class: "gbtn",
              "aria-expanded": "true",
              onclick: () => {
                collapsed.has(c) ? collapsed.delete(c) : collapsed.add(c);
                applyView();
              },
            },
            icon("down", "chev"),
            label,
            sub,
          ),
        ),
      );
      tr.label = label;
      tr.sub = sub;
      heads.set(c, tr);
    }
    return heads.get(c);
  }

  // Testi di riepilogo (conteggio, totale delle voci mostrate, sottototali dei gruppi)
  function meta(list) {
    if (!App.result) return;
    const S = App.state,
      R = resOf();
    list =
      list ||
      S.items.filter((it) => {
        const tr = body.querySelector('[data-id="' + it.id + '"]');
        return tr && !tr.hidden;
      });
    const tot = list.reduce(
      (a, i) => a + (R.get(i.id) ? R.get(i.id).cost : 0),
      0,
    );
    const filtered = filterCat || search || status !== "all";
    countEl.textContent = S.items.length
      ? (filtered
          ? list.length + " di " + S.items.length + " voci · "
          : S.items.length + " voci · ") +
        money(tot) +
        (filtered ? " (voci mostrate)" : " in totale")
      : "";
    heads.forEach((hd, c) => {
      const inCat = list.filter((i) => i.category === c);
      hd.label.textContent = c || "Senza categoria";
      hd.sub.textContent =
        inCat.length +
        (inCat.length === 1 ? " voce · " : " voci · ") +
        money(
          inCat.reduce((a, i) => a + (R.get(i.id) ? R.get(i.id).cost : 0), 0),
        );
      hd.firstChild.firstChild.setAttribute(
        "aria-expanded",
        String(!collapsed.has(c)),
      );
      hd.classList.toggle("collapsed", collapsed.has(c));
    });
    // stato "vuoto"
    emptyEl.hidden = S.items.length > 0 && list.length > 0;
    if (!emptyEl.hidden) {
      const none = S.items.length === 0;
      emptyEl.firstChild.textContent = none
        ? "Il menu è vuoto"
        : "Nessuna voce trovata";
      emptyEl.children[1].textContent = none
        ? "Aggiungi una voce tua oppure scegli dal catalogo."
        : "Cambia la ricerca o i filtri.";
      emptyEl.lastChild.replaceChildren(
        ...(none
          ? [
              h(
                "button",
                { class: "btn primary", type: "button", onclick: addItem },
                icon("plus"),
                "Nuova voce",
              ),
              h(
                "button",
                { class: "btn", type: "button", onclick: openCatalog },
                "Sfoglia il catalogo",
              ),
            ]
          : [
              h(
                "button",
                { class: "btn", type: "button", onclick: resetFilters },
                "Azzera filtri",
              ),
            ]),
      );
    }
  }

  function row(it) {
    const S = App.state;
    const on = (fn) => (e) => {
      fn(e.target);
      App.change();
    };
    const td = (label, ...kids) => h("td", { "data-label": label }, ...kids);
    const catSel = chipBar((v) => {
      if (v === "__new") {
        const n = (prompt("Nome della nuova categoria:") || "").trim();
        if (n) {
          if (!S.categories.includes(n)) S.categories.push(n);
          it.category = n;
        }
      } else it.category = v;
      App.change({ structure: true });
    }, "Categoria");
    catSel.classList.remove("fselect");
    const tot = td("Totale necessario"),
      pk = td("Da comprare"),
      cost = td("Costo");
    const pz = h("button", {
      class: "pzlink",
      type: "button",
      hidden: true,
      title: "Gusti di questa voce",
      onclick: () => togglePz(it.id),
    });
    const pzTd = h("td", { class: "pzpanel", hidden: true });
    refs.set(it.id, { tot, pk, cost, catSel, it, pz, pzTd });
    fillCat(catSel, it);

    const unitSel = dropdown(
      "Unità",
      [
        ["g", "grammi (g)"],
        ["ml", "millilitri (ml)"],
        ["pezzi", "pezzi"],
      ],
      it.unit,
      (v) => {
        it.unit = v;
        App.change();
      },
      { cls: "", search: false },
    );

    const tr = h(
      "tr",
      { dataset: { id: it.id }, class: openRows.has(it.id) ? "open" : "" },
      td(
        "",
        h("input", {
          type: "checkbox",
          checked: it.active,
          class: "switch",
          title: "Attiva / disattiva",
          "aria-label": "Voce attiva",
          onchange: (e) => {
            it.active = e.target.checked;
            App.change();
          },
        }),
      ),
      td("Categoria", catSel),
      td(
        "Voce",
        h("input", {
          type: "text",
          value: it.name,
          class: "name",
          oninput: on((t) => (it.name = t.value)),
        }),
        pz,
      ),
      td(
        "Quantità a testa",
        h("input", {
          type: "number",
          min: "0",
          step: "any",
          inputmode: "decimal",
          value: it.perHead,
          oninput: on((t) => (it.perHead = num(t.value))),
        }),
      ),
      td("Unità", unitSel),
      td(
        "Margine % (vuoto = globale)",
        h("input", {
          type: "number",
          step: "1",
          inputmode: "decimal",
          value: it.margin,
          placeholder: S.margin + " globale",
          oninput: on((t) => (it.margin = t.value === "" ? "" : num(t.value))),
        }),
      ),
      td(
        "Formato confezione",
        h("input", {
          type: "number",
          min: "0",
          step: "any",
          inputmode: "decimal",
          value: it.packSize,
          oninput: on((t) => (it.packSize = num(t.value))),
        }),
      ),
      td(
        "Nome confezione",
        h("input", {
          type: "text",
          value: it.packName,
          oninput: on((t) => (it.packName = t.value)),
        }),
      ),
      td(
        "Prezzo confezione €",
        h("input", {
          type: "number",
          min: "0",
          step: "0.05",
          inputmode: "decimal",
          value: it.price,
          oninput: on((t) => (it.price = num(t.value))),
        }),
      ),
      td(
        "Note",
        h("input", {
          type: "text",
          value: it.note,
          oninput: on((t) => (it.note = t.value)),
        }),
      ),
      tot,
      pk,
      cost,
      h(
        "td",
        { class: "acts" },
        h(
          "button",
          {
            class: "icon editbtn",
            type: "button",
            title: "Modifica i dettagli (categoria, formato, prezzo, note…)",
            "aria-label": "Modifica dettagli",
            "aria-expanded": String(openRows.has(it.id)),
            onclick: () => toggleRow(it.id),
          },
          icon("edit"),
        ),
        h(
          "button",
          {
            class: "icon",
            type: "button",
            title: "Gusti / varianti (pizza, rustici, bibite…)",
            "aria-label": "Gusti e varianti",
            onclick: () => {
              togglePz(it.id);
              const r = refs.get(it.id);
              if (r && pzOpenId === it.id)
                r.pz.scrollIntoView({ block: "center", behavior: "smooth" });
            },
          },
          icon("pizza"),
        ),
        h(
          "button",
          {
            class: "icon sec",
            type: "button",
            title: "Duplica",
            "aria-label": "Duplica",
            onclick: () => {
              const i = S.items.indexOf(it);
              S.items.splice(
                i + 1,
                0,
                Object.assign({}, it, {
                  id: uid(),
                  name: it.name + " (copia)",
                }),
              );
              draw();
              App.change({ structure: true });
            },
          },
          icon("copy"),
        ),
        h(
          "button",
          {
            class: "icon sec",
            type: "button",
            title: "Sposta su",
            "aria-label": "Sposta su",
            onclick: () => move(it, -1),
          },
          icon("up"),
        ),
        h(
          "button",
          {
            class: "icon sec",
            type: "button",
            title: "Sposta giù",
            "aria-label": "Sposta giù",
            onclick: () => move(it, 1),
          },
          icon("down"),
        ),
        h(
          "button",
          {
            class: "icon del",
            type: "button",
            title: "Elimina",
            "aria-label": "Elimina",
            onclick: () =>
              App.destroy(
                '"' + (it.name || "Voce") + '" eliminata',
                () => {
                  S.items = S.items.filter((x) => x !== it);
                  draw();
                },
                { structure: true },
              ),
          },
          icon("trash"),
        ),
      ),
      pzTd,
    );
    [2, 6, 7, 8, 9, 10].forEach((n) => tr.children[n - 1].classList.add("det"));
    return tr;
  }
  function toggleRow(id, force) {
    const tr = body.querySelector('[data-id="' + id + '"]');
    if (!tr) return;
    const on = force == null ? !openRows.has(id) : force;
    on ? openRows.add(id) : openRows.delete(id);
    tr.classList.toggle("open", on);
    const b = tr.querySelector(".editbtn");
    if (b) b.setAttribute("aria-expanded", String(on));
  }
  function toggleAll(on) {
    shownItems().forEach((it) => toggleRow(it.id, on));
  }

  function fillCat(sel, it) {
    const cats = App.result ? App.result.cats : App.state.categories;
    const list =
      cats.includes(it.category) || !it.category
        ? cats
        : [...cats, it.category];
    sel.set(
      [
        ...list.map((c) => ({ value: c, label: c })),
        { value: "__new", label: "＋ Nuova categoria…", action: true },
      ],
      it.category || list[0],
    );
  }

  function move(it, d) {
    const a = App.state.items,
      i = a.indexOf(it),
      j = i + d;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]];
    draw();
    App.change({ structure: true });
  }

  function refresh(opts) {
    if (!root) return;
    if (opts && opts.structure) {
      drawLists();
      refs.forEach((r) => fillCat(r.catSel, r.it));
      applyView();
    }
    App.result.rows.forEach((r) => {
      const ref = refs.get(r.id);
      if (!ref) return;
      ref.tot.textContent = r.on ? App.calc.unitText(r.need, r.item.unit) : "—";
      const warn = r.on && r.need > 0 && r.packs === 0;
      ref.pk.textContent =
        r.excluded && r.item.active
          ? "categoria esclusa"
          : r.packs > 0
            ? r.packs + " × " + (r.item.packName || "conf.")
            : warn
              ? "⚠ imposta il formato"
              : "—";
      ref.pk.classList.toggle("bad", warn);
      ref.cost.textContent = r.cost > 0 ? money(r.cost) : "—";
      ref.tot.parentElement.classList.toggle("off", !r.on);
      const V = App.variantSet(r.id, false),
        has = !!(V && V.flavors.length),
        open = pzOpenId === r.id;
      ref.pz.hidden = !(has || open);
      if (has || open)
        ref.pz.textContent =
          (open ? "▾ " : "▸ ") +
          "🍕 " +
          (App.calc.flavorText(r.id) ||
            (has
              ? V.flavors.length +
                " gusti" +
                (r.on ? "" : " · voce disattivata")
              : "nessun gusto")) +
          (open ? " — chiudi" : " — modifica i gusti");
      ref.pzTd.hidden = !open;
      if (open && pzEd && pzEd.parentElement !== ref.pzTd) {
        ref.pzTd.append(pzEd);
        drawPz();
      }
    });
    if (pzOpenId && !refs.has(pzOpenId)) {
      pzOpenId = null;
      if (pzEd) pzEd.remove();
    }
    refreshPz();
    meta();
  }

  /* ---- editor dei gusti dentro il Menu (stessi dati della scheda Gusti), per qualsiasi voce ---- */
  const pzColor = (i) => "var(--c" + (i % 8) + ")";
  const pzItem = () => App.state.items.find((i) => i.id === pzOpenId);
  const pzV = (create) => App.variantSet(pzOpenId, create);
  const pzN = (n) => {
    const it = pzItem();
    return it && it.unit !== "pezzi"
      ? App.calc.unitText(n, it.unit)
      : n + " pz";
  };
  function togglePz(id) {
    pzOpenId = pzOpenId === id ? null : id;
    if (pzOpenId) App.state.pizza.sourceId = id;
    App.change();
  }
  function buildPz() {
    pzList = h("div", { class: "pzm-list" });
    pzPreset = chipBar((v) => {
      if (v) {
        {
          const V = pzV(true);
          V.flavors.push({
            id: uid(),
            name: v,
            share: V.flavors.length ? 10 : 100,
          });
        }
        drawPz();
        App.change();
      }
    }, "Aggiungi gusto pronto");
    pzPreset.classList.add("pzm-preset");
    pzEd = h(
      "div",
      { class: "pzm" },
      h(
        "div",
        { class: "pzm-head" },
        h("strong", { class: "pzm-title" }, "🍕 Gusti"),
        h("span", { class: "pzm-tot" }),
      ),
      pzList,
      h(
        "div",
        { class: "row wrap pzm-tools" },
        h(
          "button",
          {
            class: "btn",
            type: "button",
            onclick: () => {
              {
                const V = pzV(true);
                V.flavors.push({
                  id: uid(),
                  name: "Nuovo gusto",
                  share: V.flavors.length ? 10 : 100,
                });
              }
              drawPz();
              App.change();
              const i = pzList.querySelector(
                ".pzm-row:last-child input[type=text]",
              );
              if (i) {
                i.focus();
                i.select();
              }
            },
          },
          icon("plus"),
          "Nuovo gusto",
        ),
        pzPreset,
        h(
          "button",
          {
            class: "btn",
            type: "button",
            onclick: () => {
              const v = pzV(false);
              if (!v) return;
              const f = v.flavors,
                sum = f.reduce((a, x) => a + num(x.share), 0);
              if (!sum) return;
              f.forEach(
                (x) => (x.share = Math.round((num(x.share) / sum) * 1000) / 10),
              );
              drawPz();
              App.change();
            },
          },
          "Normalizza a 100%",
        ),
        h(
          "button",
          {
            class: "btn",
            type: "button",
            onclick: () => {
              const v = pzV(false);
              if (!v || !v.flavors.length) return;
              App.destroy("Quote divise in parti uguali", () => {
                v.flavors.forEach(
                  (x) => (x.share = Math.round(1000 / v.flavors.length) / 10),
                );
                drawPz();
              });
            },
          },
          "Parti uguali",
        ),
        h(
          "button",
          {
            class: "btn ghost",
            type: "button",
            onclick: () => {
              App.state.pizza.sourceId = pzOpenId;
              App.showTab("pizza");
              window.scrollTo({ top: 0 });
            },
          },
          "Apri scheda Gusti",
        ),
      ),
    );
  }
  function drawPz() {
    if (!pzEd || !pzOpenId) return;
    const V = pzV(true),
      it = pzItem();
    pzLive = new Map();
    pzEd.querySelector(".pzm-title").textContent =
      "🍕 Gusti di «" + ((it && it.name) || "questa voce") + "»";
    pzList.replaceChildren(
      ...V.flavors.map((f, i) => {
        const cnt = h("strong", null, "0");
        const numIn = h("input", {
          type: "number",
          min: "0",
          step: "1",
          inputmode: "decimal",
          value: f.share,
          "aria-label": "Quota % " + f.name,
        });
        numIn.addEventListener("input", () => {
          f.share = Math.max(0, num(numIn.value));
          App.change();
        });
        const row = h(
          "div",
          { class: "pzm-row", style: "--fc:" + pzColor(i) },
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
          h("label", { class: "pctbox" }, numIn, h("span", null, "%")),
          h("span", { class: "pzm-n" }, cnt),
          h(
            "button",
            {
              class: "icon del",
              type: "button",
              title: "Elimina gusto",
              "aria-label": "Elimina gusto " + f.name,
              onclick: () =>
                App.destroy('Gusto "' + (f.name || "") + '" eliminato', () => {
                  V.flavors = V.flavors.filter((x) => x !== f);
                  drawPz();
                }),
            },
            icon("trash"),
          ),
        );
        pzLive.set(f.id, cnt);
        return row;
      }),
    );
    if (!V.flavors.length)
      pzList.append(
        h(
          "p",
          { class: "hint" },
          "Nessun gusto: aggiungine uno o scegli un gusto pronto.",
        ),
      );
    const have = new Set(V.flavors.map((f) => f.name.trim().toLowerCase()));
    const presets = App.presetsFor(it).filter(
      (n) => !have.has(n.toLowerCase()),
    );
    pzPreset.hidden = !presets.length;
    pzPreset.set(
      [
        { value: "", label: "＋ Gusto pronto…" },
        ...presets.map((n) => ({ value: n, label: n })),
      ],
      "",
    );
    refreshPz();
  }
  function refreshPz() {
    if (!pzEd || !pzEd.isConnected || !pzOpenId) return;
    const V = pzV(false) || { flavors: [], exact: true };
    const sp = App.calc.splitPizza(
      (App.result.rows.find((x) => x.id === pzOpenId) || { need: 0 }).need,
      V.flavors,
      V.exact,
    );
    sp.rows.forEach((m) => {
      const c = pzLive.get(m.f.id);
      if (c) c.textContent = pzN(m.n);
    });
    const ok = Math.abs(sp.sum - 100) < 0.01,
      t = pzEd.querySelector(".pzm-tot");
    t.textContent =
      "Quote " + App.util.fmt(sp.sum, 1) + "% · totale " + pzN(sp.assigned);
    t.classList.toggle("bad", !ok);
  }
  App.listen("menu", () => {
    if (pzEd && pzEd.isConnected && pzOpenId) drawPz();
  });

  App.register({ mount, refresh });
})();
