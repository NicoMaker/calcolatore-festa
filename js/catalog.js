/* Catalogo di voci pronte (tutte analcoliche). Formato: [categoria, nome, a testa, unità, formato, nome conf., prezzo, nota] */
(function () {
  const App = (window.App = window.App || {});
  const C = [
    // Cibo
    [
      "Cibo",
      "Pizza tonda (30-33 cm)",
      1,
      "pezzi",
      1,
      "pizza",
      6,
      "1 a testa se è il piatto principale",
    ],
    ["Cibo", "Pizza al taglio", 250, "g", 1000, "kg di pizza", 21, ""],
    ["Cibo", "Focaccia", 100, "g", 1000, "kg di focaccia", 8, ""],
    ["Cibo", "Panini imbottiti", 1, "pezzi", 1, "panino", 2.5, ""],
    ["Cibo", "Hamburger", 1, "pezzi", 1, "hamburger", 4, ""],
    ["Cibo", "Hot dog", 1, "pezzi", 1, "hot dog", 2.5, ""],
    ["Cibo", "Tramezzini", 2, "pezzi", 8, "vassoio da 8", 8, ""],
    ["Cibo", "Vol-au-vent", 2, "pezzi", 12, "vassoio da 12", 6, ""],
    [
      "Cibo",
      "Pizzette / rustici",
      2,
      "pezzi",
      1,
      "pezzo",
      0.6,
      "Per l'aperitivo",
    ],
    ["Cibo", "Tartine / crostini", 2, "pezzi", 20, "vassoio da 20", 12, ""],
    ["Cibo", "Salumi e formaggi", 60, "g", 1000, "kg", 18, "Tagliere"],
    ["Cibo", "Insalata di pasta / riso", 150, "g", 1000, "kg", 6, ""],
    ["Cibo", "Pasta", 100, "g", 1000, "kg", 3, "Se è un pranzo/cena"],
    ["Cibo", "Kebab / piadine", 1, "pezzi", 1, "pezzo", 4.5, ""],
    ["Cibo", "Nuggets / crocchette", 120, "g", 1000, "kg", 9, ""],
    [
      "Cibo",
      "Patatine in sacchetto",
      40,
      "g",
      250,
      "sacchetto 250 g",
      2,
      "30-50 g a testa",
    ],
    [
      "Cibo",
      "Patatine fritte",
      170,
      "g",
      2500,
      "sacco 2,5 kg",
      7.5,
      "150-200 g a testa",
    ],
    ["Cibo", "Nachos", 40, "g", 200, "sacchetto 200 g", 2, ""],
    ["Cibo", "Pop-corn", 20, "g", 100, "sacchetto 100 g", 1.2, ""],
    ["Cibo", "Taralli / salatini", 30, "g", 250, "pacco 250 g", 2, ""],
    ["Cibo", "Olive", 20, "g", 500, "barattolo 500 g", 3, ""],
    ["Cibo", "Verdure crude / pinzimonio", 60, "g", 1000, "kg", 3, ""],
    ["Cibo", "Frutta fresca", 100, "g", 1000, "kg", 2.5, ""],
    ["Cibo", "Salse (ketchup, maionese)", 10, "g", 250, "tubo 250 g", 1.5, ""],
    // Bevande
    ["Bevande", "Acqua", 400, "ml", 1500, "bottiglia 1,5 L", 0.6, ""],
    ["Bevande", "Acqua frizzante", 200, "ml", 1500, "bottiglia 1,5 L", 0.6, ""],
    ["Bevande", "Cola", 300, "ml", 1500, "bottiglia 1,5 L", 1.6, ""],
    [
      "Bevande",
      "Cola / Sprite (bibite gassate)",
      400,
      "ml",
      1500,
      "bottiglia 1,5 L",
      1.6,
      "",
    ],
    ["Bevande", "Aranciata", 250, "ml", 1500, "bottiglia 1,5 L", 1.4, ""],
    ["Bevande", "Tè al limone", 300, "ml", 1500, "bottiglia 1,5 L", 1.3, ""],
    ["Bevande", "Tè alla pesca", 300, "ml", 1500, "bottiglia 1,5 L", 1.3, ""],
    ["Bevande", "Limonata", 250, "ml", 1500, "bottiglia 1,5 L", 1.4, ""],
    ["Bevande", "Succhi di frutta", 200, "ml", 1000, "brick 1 L", 1.5, ""],
    ["Bevande", "Spremuta / centrifugati", 150, "ml", 1000, "litro", 4, ""],
    [
      "Bevande",
      "Energy drink (lattine)",
      1,
      "pezzi",
      4,
      "confezione da 4",
      5,
      "",
    ],
    [
      "Bevande",
      "Birra analcolica",
      1,
      "pezzi",
      6,
      "confezione da 6",
      6,
      "Analcolica 0,0%",
    ],
    [
      "Bevande",
      "Mocktail",
      200,
      "ml",
      1000,
      "litro di miscela",
      5,
      "Analcolico",
    ],
    ["Bevande", "Caffè", 1, "pezzi", 40, "confezione da 40 cialde", 12, ""],
    ["Bevande", "Cioccolata calda", 150, "ml", 1000, "litro", 4, ""],
    ["Bevande", "Ghiaccio", 100, "g", 2000, "sacco 2 kg", 2, ""],
    // Dolci
    ["Dolci", "Torta", 90, "g", 1000, "kg di torta", 25, "Circa 90 g a testa"],
    ["Dolci", "Gelato", 80, "g", 500, "vaschetta 500 g", 4, ""],
    ["Dolci", "Pasticcini", 2, "pezzi", 1, "pezzo", 1.2, ""],
    ["Dolci", "Cupcake", 1, "pezzi", 1, "pezzo", 2.5, ""],
    ["Dolci", "Muffin", 1, "pezzi", 6, "confezione da 6", 4, ""],
    ["Dolci", "Biscotti", 40, "g", 400, "pacco 400 g", 2.5, ""],
    ["Dolci", "Cioccolatini", 30, "g", 300, "scatola 300 g", 5, ""],
    ["Dolci", "Caramelle / gommose", 30, "g", 500, "sacchetto 500 g", 4, ""],
    ["Dolci", "Marshmallow", 20, "g", 250, "sacchetto 250 g", 2, ""],
    ["Dolci", "Tiramisù / dolci al cucchiaio", 100, "g", 1000, "kg", 14, ""],
    ["Dolci", "Crêpes", 1, "pezzi", 1, "pezzo", 2, ""],
    ["Dolci", "Zucchero filato", 1, "pezzi", 1, "porzione", 1.5, ""],
    [
      "Dolci",
      "Crema alla nocciola (da spalmare)",
      10,
      "g",
      750,
      "barattolo 750 g",
      6,
      "",
    ],
    ["Dolci", "Patatine (dessert)", 30, "g", 250, "sacchetto 250 g", 2, ""],
    ["Dolci", "Torta extra", 200, "g", 1000, "kg di torta", 25, ""],
    // Altro
    [
      "Altro",
      "Bicchieri",
      4,
      "pezzi",
      50,
      "confezione da 50",
      2,
      "Servono più bicchieri a testa",
    ],
    ["Altro", "Piatti", 2, "pezzi", 25, "confezione da 25", 1.5, ""],
    ["Altro", "Tovaglioli", 3, "pezzi", 100, "confezione da 100", 1.2, ""],
    ["Altro", "Posate (set)", 1, "pezzi", 24, "confezione da 24", 3, ""],
    ["Altro", "Cannucce", 2, "pezzi", 100, "confezione da 100", 1.5, ""],
    ["Altro", "Piattini da dolce", 1, "pezzi", 25, "confezione da 25", 1.2, ""],
    [
      "Altro",
      "Bicchieri per bevande calde",
      1,
      "pezzi",
      50,
      "confezione da 50",
      2,
      "",
    ],
    [
      "Altro",
      "Candeline",
      18,
      "pezzi",
      24,
      "confezione da 24",
      1.5,
      "Quantità totale, non a testa: regola a mano",
    ],
    ["Altro", "Palloncini", 1, "pezzi", 50, "confezione da 50", 5, ""],
    ["Altro", "Decorazioni / festoni", 1, "pezzi", 40, "kit", 15, ""],
    [
      "Altro",
      "Tovaglia di carta (metri)",
      1,
      "pezzi",
      10,
      "rotolo da 10 m",
      6,
      "",
    ],
    ["Altro", "Sacchi spazzatura", 1, "pezzi", 20, "rotolo da 20", 3, ""],
    [
      "Altro",
      "Pile / candele per atmosfera",
      1,
      "pezzi",
      12,
      "confezione da 12",
      5,
      "",
    ],
  ];
  App.catalog = C.map((r) => ({
    category: r[0],
    name: r[1],
    perHead: r[2],
    unit: r[3],
    packSize: r[4],
    packName: r[5],
    price: r[6],
    note: r[7],
  }));

  /* Gusti pronti suggeriti in base al nome/categoria della voce */
  const PIZZA = [
    "Margherita",
    "Marinara",
    "Prosciutto cotto",
    "Prosciutto e funghi",
    "Salame piccante (diavola)",
    "Wurstel",
    "Wurstel e patatine",
    "Capricciosa",
    "Quattro stagioni",
    "Quattro formaggi",
    "Verdure / vegetariana",
    "Ortolana",
    "Napoli (acciughe)",
    "Tonno e cipolla",
    "Bufala",
    "Crudo e rucola",
    "Patate e salsiccia",
    "Hawaiana (ananas)",
    "Boscaiola",
    "Bianca (mozzarella e olio)",
    "Vegana (senza formaggio)",
    "Senza glutine",
  ];
  const PIZZETTE = [
    "Margherita mini",
    "Prosciutto e formaggio",
    "Wurstel",
    "Spinaci e ricotta",
    "Pomodoro e mozzarella",
    "Funghi",
    "Salame",
    "Tonno e olive",
    "Cipolla",
    "Patate e rosmarino",
    "Würstel in crosta",
    "Prosciutto e mozzarella",
  ];
  const FARCITI = [
    "Prosciutto cotto",
    "Prosciutto crudo",
    "Salame",
    "Tonno e maionese",
    "Tonno e uova",
    "Formaggio",
    "Prosciutto e formaggio",
    "Cotoletta",
    "Verdure grigliate",
    "Uova e maionese",
    "Pomodoro e mozzarella",
    "Tacchino e maionese",
    "Salmone e formaggio",
    "Cioccolato (Nutella)",
  ];
  const GASSATE = [
    "Cola",
    "Cola zero",
    "Sprite",
    "Fanta",
    "Aranciata",
    "Limonata",
    "Gassosa",
    "Chinotto",
  ];
  const GELATO = [
    "Cioccolato",
    "Nocciola",
    "Fior di latte",
    "Stracciatella",
    "Fragola",
    "Limone",
    "Pistacchio",
    "Crema",
    "Cookies",
    "Vaniglia",
  ];
  const TORTA = [
    "Cioccolato",
    "Panna e fragole",
    "Crema e frutti di bosco",
    "Millefoglie",
    "Nutella",
    "Sacher",
    "Tiramisù",
    "Cheesecake",
    "Mimosa",
    "Pan di Spagna e crema",
  ];
  const CHIPS = [
    "Naturali",
    "Paprika",
    "Pizza",
    "Cipolla",
    "Sale e aceto",
    "Formaggio",
  ];
  App.presetsFor = function (item) {
    const t = ((item && item.name) || "").toLowerCase(),
      c = ((item && item.category) || "").toLowerCase();
    if (/pizzett|rustic|calzon|saccott/.test(t)) return PIZZETTE;
    if (/pizza|focacc/.test(t)) return PIZZA;
    if (
      /panin|tramezz|vol-au|toast|piadin|kebab|hamburger|hot dog|tartin|crostin|sandwich/.test(
        t,
      )
    )
      return FARCITI;
    if (/gelat/.test(t)) return GELATO;
    if (
      /torta|tiramis|dolc|cupcake|muffin|pasticcin|crêpes|crepes/.test(t) ||
      c === "dolci"
    )
      return TORTA;
    if (/patatin|chips|nachos/.test(t)) return CHIPS;
    if (/pop-?corn/.test(t)) return ["Salato", "Dolce", "Caramello"];
    if (/tarall|salatin/.test(t))
      return ["Classici", "Finocchio", "Peperoncino", "Cipolla"];
    if (/acqua/.test(t)) return ["Naturale", "Frizzante"];
    if (/tè|\bte\b|thé/.test(t))
      return ["Limone", "Pesca", "Verde", "Frutti rossi"];
    if (/succh|spremut/.test(t))
      return ["Pesca", "Pera", "ACE", "Arancia", "Mela", "Ananas", "Albicocca"];
    if (/cola|gassat|bibit|aranciat|limonat/.test(t)) return GASSATE;
    if (c === "bevande") return GASSATE;
    return [];
  };
})();
