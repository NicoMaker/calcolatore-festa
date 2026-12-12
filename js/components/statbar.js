/* Barra dei totali sempre visibile in alto */
(function () {
  const App = window.App;
  const { h, fmt, money } = App.util;
  let box;
  const stat = (label, value, cls) =>
    h(
      "div",
      { class: "stat " + (cls || "") },
      h("span", null, label),
      h("strong", null, value),
    );

  function mount() {
    box = document.getElementById("statbar");
  }
  function refresh() {
    if (!box) return;
    const R = App.result,
      B = App.state.budget;
    const items = [
      stat("Ospiti", fmt(R.guestsTotal, 0)),
      stat("Totale", money(R.total), "main"),
      stat("A persona", money(R.perPerson)),
    ];
    if (B > 0) {
      const d = B - R.total;
      items.push(
        stat(
          d >= 0 ? "Sotto budget" : "Sopra budget",
          money(Math.abs(d)),
          d >= 0 ? "ok" : "warn",
        ),
      );
    }
    box.replaceChildren(...items);
  }
  App.register({ mount, refresh });
})();
