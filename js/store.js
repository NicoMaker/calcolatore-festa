/* Stato dell'app, valori di default (dal tuo Excel) e salvataggio */
(function () {
  const App = (window.App = window.App || {});
  const KEY = "festa-calcolatore-v1";

  const DATA_VERSION = 6;
  // Voci aggiunte nella versione 2 (disattivate di default: attivale nel Menu)
  function NEW_ITEMS(it) {
    return [
      it(
        "i18",
        "Dolci",
        "Patatine (dessert)",
        true,
        30,
        "g",
        250,
        "sacchetto 250 g",
        2,
        "Da servire insieme ai dolci",
      ),
      it(
        "i19",
        "Cibo",
        "Vol-au-vent",
        true,
        2,
        "pezzi",
        12,
        "vassoio da 12",
        6,
        "Per l'aperitivo",
      ),
      it(
        "i20",
        "Cibo",
        "Tramezzini",
        true,
        2,
        "pezzi",
        8,
        "vassoio da 8",
        8,
        "1 pezzo = 1 triangolino",
      ),
      it(
        "i21",
        "Dolci",
        "Torta extra (200 g a testa)",
        true,
        200,
        "g",
        1000,
        "kg di torta",
        25,
        "Aggiunta in fondo al menu",
      ),
    ];
  }

  // Voci aggiunte nella versione 6: posate e altro materiale (solo per i vecchi salvataggi che non le hanno)
  function V6_ITEMS(it) {
    return [
      it(
        "i22",
        "Altro",
        "Posate (set forchetta e coltello)",
        true,
        1,
        "pezzi",
        24,
        "confezione da 24",
        3,
        "Una per ospite: utile per torta e piatti caldi",
      ),
      it(
        "i23",
        "Altro",
        "Cannucce",
        true,
        2,
        "pezzi",
        100,
        "confezione da 100",
        1.5,
      ),
      it(
        "i24",
        "Altro",
        "Piattini da dolce",
        true,
        1,
        "pezzi",
        25,
        "confezione da 25",
        1.2,
        "Per la torta",
      ),
    ];
  }

  function defaults() {
    const it = (
      id,
      category,
      name,
      active,
      perHead,
      unit,
      packSize,
      packName,
      price,
      note,
    ) => ({
      id,
      category,
      name,
      active,
      perHead,
      unit,
      margin: "",
      packSize,
      packName,
      price,
      note: note || "",
    });
    return {
      version: DATA_VERSION,
      currency: "EUR",
      event: {
        name: "Festa dei 18 anni",
        date: "",
        place: "",
        alcoholFree: true,
      },
      guests: [
        { id: "g1", name: "Ragazzi / amici", count: 40, factor: 1 },
        { id: "g2", name: "Adulti (genitori, parenti)", count: 0, factor: 0.9 },
        { id: "g3", name: "Bambini", count: 0, factor: 0.6 },
        { id: "g4", name: "Gruppo extra", count: 0, factor: 1 },
      ],
      appetite: 1, // 1 = normale, 0.8 = leggero, 1.25 = forte
      margin: 10, // margine di sicurezza globale (%)
      budget: 0, // 0 = nessun budget
      categories: ["Cibo", "Bevande", "Dolci", "Altro"],
      items: [
        it(
          "pizza-tonda",
          "Cibo",
          "Pizza tonda (30-33 cm)",
          true,
          1,
          "pezzi",
          1,
          "pizza",
          6,
          "1 pizza a testa se è il piatto principale",
        ),
        it(
          "i2",
          "Cibo",
          "Pizza al taglio",
          true,
          250,
          "g",
          1000,
          "kg di pizza",
          21,
          "Alternativa alla pizza tonda: se le tieni attive entrambe, conta il totale di tutte e due",
        ),
        it(
          "i3",
          "Cibo",
          "Patatine in sacchetto",
          true,
          40,
          "g",
          250,
          "sacchetto 250 g",
          2,
          "30-50 g a testa",
        ),
        it(
          "i4",
          "Cibo",
          "Patatine fritte",
          true,
          170,
          "g",
          2500,
          "sacco 2,5 kg",
          7.5,
          "150-200 g a testa",
        ),
        it(
          "i5",
          "Cibo",
          "Pop-corn",
          true,
          20,
          "g",
          100,
          "sacchetto 100 g",
          1.2,
        ),
        it(
          "i6",
          "Cibo",
          "Taralli / salatini",
          true,
          30,
          "g",
          250,
          "pacco 250 g",
          2,
        ),
        it(
          "i7",
          "Cibo",
          "Pizzette / rustici",
          true,
          2,
          "pezzi",
          1,
          "pezzo",
          0.6,
          "Per l'aperitivo",
        ),
        ...NEW_ITEMS(it).filter((i) => i.id !== "i21"),
        it(
          "i8",
          "Bevande",
          "Acqua",
          true,
          400,
          "ml",
          1500,
          "bottiglia 1,5 L",
          0.6,
        ),
        it(
          "i9",
          "Bevande",
          "Cola / Sprite (bibite gassate)",
          true,
          400,
          "ml",
          1500,
          "bottiglia 1,5 L",
          1.6,
          "Niente aranciata",
        ),
        it(
          "i10",
          "Bevande",
          "Tè al limone",
          true,
          300,
          "ml",
          1500,
          "bottiglia 1,5 L",
          1.3,
        ),
        it(
          "i11",
          "Bevande",
          "Tè alla pesca",
          true,
          300,
          "ml",
          1500,
          "bottiglia 1,5 L",
          1.3,
        ),
        it(
          "i12",
          "Bevande",
          "Succhi di frutta",
          true,
          200,
          "ml",
          1000,
          "brick 1 L",
          1.5,
        ),
        it(
          "i13",
          "Dolci",
          "Torta",
          true,
          90,
          "g",
          1000,
          "kg di torta",
          25,
          "Circa 90 g a testa",
        ),
        it("i14", "Dolci", "Gelato", true, 80, "g", 500, "vaschetta 500 g", 4),
        it(
          "i15",
          "Altro",
          "Bicchieri",
          true,
          4,
          "pezzi",
          50,
          "confezione da 50",
          2,
          "Servono più bicchieri a testa",
        ),
        it(
          "i16",
          "Altro",
          "Piatti",
          true,
          2,
          "pezzi",
          25,
          "confezione da 25",
          1.5,
        ),
        it(
          "i17",
          "Altro",
          "Tovaglioli",
          true,
          3,
          "pezzi",
          100,
          "confezione da 100",
          1.2,
        ),
        ...V6_ITEMS(it),
        ...NEW_ITEMS(it).filter((i) => i.id === "i21"),
      ],
      // voce del menu scelta nella scheda Gusti
      pizza: { sourceId: "pizza-tonda" },
      // gusti / varianti per ogni voce del menu: { idVoce: { exact, flavors: [{id,name,share}] } }
      variants: {
        "pizza-tonda": {
          exact: true,
          flavors: [
            { id: "f1", name: "Margherita", share: 35 },
            { id: "f2", name: "Prosciutto", share: 15 },
            { id: "f3", name: "Salame piccante", share: 15 },
            { id: "f4", name: "Wurstel", share: 10 },
            { id: "f5", name: "Verdure / vegetariana", share: 15 },
            { id: "f6", name: "Quattro formaggi", share: 10 },
          ],
        },
        i7: {
          exact: true,
          flavors: [
            { id: "r1", name: "Margherita mini", share: 35 },
            { id: "r2", name: "Prosciutto e formaggio", share: 25 },
            { id: "r3", name: "Wurstel", share: 20 },
            { id: "r4", name: "Spinaci e ricotta", share: 20 },
          ],
        },
      },
      catOff: [], // categorie escluse dal calcolo (es. voglio solo Cibo)
      checked: {},
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return normalize(JSON.parse(raw));
    } catch (e) {
      /* ignora: usa i default */
    }
    return defaults();
  }

  // Completa i campi mancanti (utile per import di vecchi backup)
  function normalize(s) {
    const d = defaults();
    const out = Object.assign({}, d, s);
    out.event = Object.assign({}, d.event, s.event);
    out.pizza = { sourceId: (s.pizza && s.pizza.sourceId) || d.pizza.sourceId };
    // vecchi salvataggi: i gusti erano solo della pizza
    if (s.variants && typeof s.variants === "object") out.variants = s.variants;
    else if (s.pizza && Array.isArray(s.pizza.flavors))
      out.variants = {
        [out.pizza.sourceId]: {
          exact: s.pizza.exact !== false,
          flavors: s.pizza.flavors,
        },
      };
    else out.variants = {};
    Object.keys(out.variants).forEach((k) => {
      const v = out.variants[k] || {};
      out.variants[k] = {
        exact: v.exact !== false,
        flavors: Array.isArray(v.flavors) ? v.flavors : [],
      };
    });
    out.checked = s.checked || {};
    out.catOff = Array.isArray(s.catOff) ? s.catOff : [];
    if ((s.version || 1) < DATA_VERSION && Array.isArray(s.items)) {
      const have = new Set(s.items.map((i) => i.id));
      NEW_ITEMS((...a) => ({
        id: a[0],
        category: a[1],
        name: a[2],
        active: a[3],
        perHead: a[4],
        unit: a[5],
        margin: "",
        packSize: a[6],
        packName: a[7],
        price: a[8],
        note: a[9] || "",
      })).forEach((i) => {
        if (!have.has(i.id)) out.items = [...(out.items || s.items), i];
      });
    }
    if ((s.version || 1) < 6 && Array.isArray(out.items)) {
      const have6 = new Set(out.items.map((i) => i.id));
      const add = V6_ITEMS((...a) => ({
        id: a[0],
        category: a[1],
        name: a[2],
        active: a[3],
        perHead: a[4],
        unit: a[5],
        margin: "",
        packSize: a[6],
        packName: a[7],
        price: a[8],
        note: a[9] || "",
      })).filter((i) => !have6.has(i.id));
      if (add.length) {
        const at = out.items.map((i) => i.id).lastIndexOf("i17");
        out.items =
          at >= 0
            ? [
                ...out.items.slice(0, at + 1),
                ...add,
                ...out.items.slice(at + 1),
              ]
            : [...out.items, ...add];
      }
    }
    if ((s.version || 1) < 3 && s.event && s.event.name === "Festa dei 15 anni")
      out.event.name = "Festa dei 18 anni";
    if ((s.version || 1) < 3 && s.event) out.event.alcoholFree = true;
    out.version = DATA_VERSION;
    if (!Array.isArray(out.items) || !Array.isArray(out.guests))
      throw new Error("File non valido");
    return out;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(App.state));
      return true;
    } catch (e) {
      return false; /* storage non disponibile */
    }
  }

  // Gusti di una voce (create = true li crea vuoti se non esistono)
  function variantSet(id, create) {
    const V = App.state.variants || (App.state.variants = {});
    if (!V[id] && create) V[id] = { exact: true, flavors: [] };
    return V[id] || null;
  }

  App.store = { defaults, load, save, normalize };
  App.variantSet = variantSet;
})();
