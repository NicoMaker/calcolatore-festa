/* Nucleo: registra i componenti, ricalcola e aggiorna tutto a ogni modifica */
(function () {
  const App = (window.App = window.App || {});
  App.comps = [];
  App.onShow = {};
  App.listen = (tab, fn) => (App.onShow[tab] = App.onShow[tab] || []).push(fn);
  App.register = (c) => App.comps.push(c);

  App.recalc = function () {
    App.result = App.calc.compute(App.state);
  };

  // Chiamare dopo ogni modifica ai dati
  App.change = function (opts) {
    App.recalc();
    const ok = App.store.save();
    const ss = document.getElementById("saveState");
    if (ss) {
      ss.classList.toggle("err", !ok);
      ss.textContent = ok
        ? "Salvato su questo dispositivo"
        : "Salvataggio non disponibile";
    }
    document.title = App.state.event.name || "Calcolatore Festa";
    document.getElementById("appTitle").textContent =
      App.state.event.name || "Calcolatore Festa";
    const e = App.state.event;
    document.getElementById("appSub").textContent = [
      e.date &&
        new Date(e.date + "T12:00").toLocaleDateString("it-IT", {
          dateStyle: "long",
        }),
      e.place,
      e.alcoholFree && "Senza alcol",
      (App.state.catOff || []).length &&
        "Solo: " +
          (App.result.cats
            .filter((c) => !App.state.catOff.includes(c))
            .join(", ") || "nessuna categoria"),
      App.result.guestsTotal + " ospiti",
    ]
      .filter(Boolean)
      .join(" · ");
    App.comps.forEach((c) => c.refresh && c.refresh(opts));
  };

  // Ricostruisce da zero tutti i componenti (dopo import/reset)
  App.rebuildAll = function () {
    App.recalc();
    App.comps.forEach((c) => c.mount && c.mount());
    App.change();
  };

  // Esegue una cancellazione e permette di annullarla
  App.destroy = function (message, fn, opts) {
    const snap = JSON.stringify(App.state);
    fn();
    App.change(opts);
    App.util.toast(message, "Annulla", () => {
      App.state = App.store.normalize(JSON.parse(snap));
      App.rebuildAll();
    });
  };

  App.showTab = function (name) {
    document
      .querySelectorAll(".panel")
      .forEach((p) => p.classList.toggle("active", p.id === "tab-" + name));
    document
      .querySelectorAll("#tabs button")
      .forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
    try {
      localStorage.setItem("festa-tab", name);
    } catch (e) {}
    ((App.onShow || {})[name] || []).forEach((f) => f());
  };
})();
