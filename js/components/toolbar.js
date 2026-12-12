/* Azioni: tema, esporta/importa backup, CSV, stampa, ripristina */
(function () {
  const App = window.App;
  const { h, download, toast, icon } = App.util;
  let pop, btn, themeBtn;

  function theme() {
    const t = document.documentElement.dataset.theme;
    if (t) return t;
    return window.matchMedia &&
      matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try {
      localStorage.setItem("festa-theme", t);
    } catch (e) {}
    drawTheme();
  }
  function drawTheme() {
    themeBtn.replaceChildren(icon(theme() === "dark" ? "sun" : "moon"));
    themeBtn.title = theme() === "dark" ? "Tema chiaro" : "Tema scuro";
  }

  function mount() {
    const box = document.getElementById("toolbar");
    box.replaceChildren();
    const file = h("input", {
      type: "file",
      accept: ".json,application/json",
      hidden: true,
      onchange: onImport,
    });
    const item = (ic, label, fn, cls) =>
      h(
        "button",
        {
          class: "mi " + (cls || ""),
          type: "button",
          role: "menuitem",
          onclick: () => {
            close();
            fn();
          },
        },
        icon(ic),
        label,
      );

    themeBtn = h("button", {
      class: "btn round",
      type: "button",
      "aria-label": "Cambia tema",
      onclick: () => setTheme(theme() === "dark" ? "light" : "dark"),
    });
    btn = h(
      "button",
      {
        class: "btn round",
        type: "button",
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        "aria-label": "Altre azioni",
        onclick: toggle,
      },
      icon("more"),
    );
    pop = h(
      "div",
      { class: "pop", role: "menu", hidden: true },
      item("download", "Esporta backup", exportJson),
      item("upload", "Importa backup", () => file.click()),
      item("file", "Scarica CSV del menu", exportCsv),
      item("printer", "Stampa", () => window.print()),
      h("hr"),
      item("reset", "Ripristina dati iniziali", reset, "danger"),
    );
    box.append(themeBtn, h("div", { class: "popwrap" }, btn, pop), file);
    drawTheme();

    document.addEventListener("click", (e) => {
      if (!pop.hidden && !e.target.closest(".popwrap")) close();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
  }
  function toggle() {
    pop.hidden = !pop.hidden;
    btn.setAttribute("aria-expanded", String(!pop.hidden));
  }
  function close() {
    pop.hidden = true;
    btn.setAttribute("aria-expanded", "false");
  }

  function exportJson() {
    const n = (App.state.event.name || "festa").replace(/[^\w\-]+/g, "-");
    download(
      n + ".json",
      JSON.stringify(App.state, null, 2),
      "application/json",
    );
    toast("Backup scaricato");
  }

  function exportCsv() {
    const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const head = [
      "Categoria",
      "Voce",
      "Attivo",
      "Quantità a testa",
      "Unità",
      "Margine %",
      "Formato confezione",
      "Nome confezione",
      "Prezzo €",
      "Totale necessario",
      "Confezioni",
      "Costo €",
      "Note",
      "Gusti",
    ];
    const lines = [head.map(q).join(";")];
    App.result.rows.forEach((r) => {
      const i = r.item;
      lines.push(
        [
          i.category,
          i.name,
          r.on ? "Sì" : "No",
          i.perHead,
          i.unit,
          r.margin,
          i.packSize,
          i.packName,
          i.price,
          r.need,
          r.packs,
          r.cost.toFixed(2).replace(".", ","),
          i.note,
          App.calc.flavorText(i.id) || "",
        ]
          .map(q)
          .join(";"),
      );
    });
    lines.push(
      [
        "",
        "TOTALE",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        "",
        App.result.total.toFixed(2).replace(".", ","),
      ]
        .map(q)
        .join(";"),
    );
    download(
      "menu-festa.csv",
      "﻿" + lines.join("\r\n"),
      "text/csv;charset=utf-8",
    );
  }

  function onImport(e) {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        App.state = App.store.normalize(JSON.parse(r.result));
        App.rebuildAll();
        toast("Backup caricato ✔");
      } catch (err) {
        alert("File non valido: " + err.message);
      }
    };
    r.readAsText(f);
    e.target.value = "";
  }

  function reset() {
    if (
      !confirm(
        "Ripristinare tutti i dati di partenza? Le tue modifiche andranno perse.",
      )
    )
      return;
    App.state = App.store.defaults();
    App.rebuildAll();
    toast("Dati ripristinati");
  }

  App.register({ mount });
})();
