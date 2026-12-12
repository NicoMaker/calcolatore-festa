(function () {
  const App = window.App;
  const { h, icon } = App.util;
  App.state = App.store.load();

  const TABS = [
    ["settings", "Ospiti e parametri", "Ospiti"],
    ["menu", "Menu", "Menu"],
    ["summary", "Riepilogo", "Riepilogo"],
    ["charts", "Grafici", "Grafici"],
    ["shopping", "Lista spesa", "Spesa"],
    ["pizza", "Gusti e varianti", "Gusti"],
  ];
  const nav = document.getElementById("tabs");
  TABS.forEach(([id, long, short]) =>
    nav.append(
      h(
        "button",
        { dataset: { tab: id }, role: "tab", type: "button", title: long },
        icon(id),
        h("span", { class: "l-long" }, long),
        h("span", { class: "l-short" }, short),
      ),
    ),
  );
  nav.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-tab]");
    if (b) {
      App.showTab(b.dataset.tab);
      window.scrollTo({ top: 0 });
    }
  });

  App.rebuildAll();
  let tab = "settings";
  try {
    tab = localStorage.getItem("festa-tab") || tab;
  } catch (e) {}
  App.showTab(document.getElementById("tab-" + tab) ? tab : "settings");
})();
