/* Motore di calcolo: stesse formule del foglio Excel.
   Totale = quantità a testa × porzioni equivalenti × fattore appetito × (1 + margine)
   Le confezioni si arrotondano per eccesso. */
(function () {
  const App = (window.App = window.App || {});
  const { num } = App.util;
  const clean = (x) => Math.round(x * 1e9) / 1e9; // evita 44.0000000001 → 45

  const pos = (v, f = 0) => Math.max(0, num(v, f));

  function compute(S) {
    const guestsTotal = S.guests.reduce((a, g) => a + pos(g.count), 0);
    const portions = S.guests.reduce(
      (a, g) => a + pos(g.count) * pos(g.factor, 1),
      0,
    );
    const appetite = pos(S.appetite, 1);
    const gm = Math.max(-100, num(S.margin, 0));

    const catOff = new Set(S.catOff || []);
    const rows = S.items.map((it) => {
      const excluded = catOff.has(it.category);
      const on =
        !!it.active && !excluded && String(it.name || "").trim() !== "";
      const m =
        it.margin === "" || it.margin == null
          ? gm
          : Math.max(-100, num(it.margin));
      const raw = clean(pos(it.perHead) * portions * appetite * (1 + m / 100));
      const need = on
        ? it.unit === "pezzi"
          ? Math.ceil(raw)
          : Math.round(raw)
        : 0;
      const size = pos(it.packSize);
      const packs = need > 0 && size > 0 ? Math.ceil(clean(need / size)) : 0;
      const cost = packs * pos(it.price);
      return {
        id: it.id,
        item: it,
        on,
        excluded,
        need,
        packs,
        cost,
        margin: m,
      };
    });

    const total = rows.reduce((a, r) => a + r.cost, 0);

    const cats = [];
    S.categories.forEach((c) => cats.push(c));
    S.items.forEach((i) => {
      if (i.category && !cats.includes(i.category)) cats.push(i.category);
    });
    const byCategory = cats.map((c) => ({
      name: c,
      cost: rows
        .filter((r) => r.item.category === c)
        .reduce((a, r) => a + r.cost, 0),
    }));
    const top = rows
      .filter((r) => r.cost > 0)
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 10);

    return {
      guestsTotal,
      portions,
      rows,
      total,
      perPerson: guestsTotal > 0 ? total / guestsTotal : 0,
      byCategory,
      top,
      cats,
    };
  }

  // Divide N pizze tra i gusti secondo le quote %
  function splitPizza(total, flavors, exact) {
    const list = flavors.filter((f) => String(f.name || "").trim() !== "");
    const sum = list.reduce((a, f) => a + num(f.share), 0);
    let out;
    if (!exact) {
      out = list.map((f) => ({
        f,
        n: Math.round((num(f.share) / 100) * total),
      }));
    } else if (sum > 0) {
      const base = list.map((f) => {
        const x = (num(f.share) / sum) * total;
        return { f, n: Math.floor(clean(x)), frac: x - Math.floor(clean(x)) };
      });
      let left = total - base.reduce((a, b) => a + b.n, 0);
      [...base]
        .sort((a, b) => b.frac - a.frac)
        .forEach((b) => {
          if (left > 0) {
            b.n++;
            left--;
          }
        });
      out = base;
    } else out = list.map((f) => ({ f, n: 0 }));
    return { rows: out, sum, assigned: out.reduce((a, r) => a + r.n, 0) };
  }

  function unitText(n, unit) {
    const f = App.util.fmt;
    if (unit === "pezzi") return f(n, 0) + " pz";
    if (unit === "g")
      return n >= 1000 ? f(n / 1000, 2) + " kg" : f(n, 0) + " g";
    if (unit === "ml")
      return n >= 1000 ? f(n / 1000, 2) + " L" : f(n, 0) + " ml";
    return f(n, 0);
  }

  // Divide il totale di una voce del menu tra i suoi gusti. null se la voce non ha gusti.
  function splitItem(id) {
    const v = App.variantSet(id, false);
    if (!v || !v.flavors.length) return null;
    const r = App.result.rows.find((x) => x.id === id);
    const total = r ? r.need : 0;
    return Object.assign(
      { row: r, total },
      splitPizza(total, v.flavors, v.exact),
    );
  }
  // Testo breve "15 Margherita · 7 Prosciutto" (null se nulla da mostrare)
  function flavorText(id) {
    const sp = splitItem(id);
    if (!sp) return null;
    const r = sp.row,
      u = r ? r.item.unit : "pezzi";
    const parts = sp.rows
      .filter((x) => x.n > 0)
      .map((x) => (u === "pezzi" ? x.n : unitText(x.n, u)) + " " + x.f.name);
    return parts.length ? parts.join(" · ") : null;
  }

  App.calc = { compute, splitPizza, splitItem, flavorText, unitText };
})();
