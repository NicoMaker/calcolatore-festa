/* Utilità: creazione DOM, formattazione numeri, download file */
(function () {
  const App = (window.App = window.App || {});

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "dataset") Object.assign(e.dataset, v);
      else if (["value", "checked", "disabled", "selected"].includes(k))
        e[k] = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    const add = (c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) return c.forEach(add);
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    };
    kids.forEach(add);
    return e;
  }

  const nf = (d) =>
    new Intl.NumberFormat("it-IT", { maximumFractionDigits: d });
  const fmt = (n, d = 2) => nf(d).format(n || 0);
  const money = (n) =>
    new Intl.NumberFormat("it-IT", {
      style: "currency",
      currency: (App.state && App.state.currency) || "EUR",
    }).format(n || 0);
  const pct = (n) => fmt((n || 0) * 100, 1) + "%";
  const num = (v, fallback = 0) => {
    if (v === "" || v == null) return fallback;
    const n = parseFloat(String(v).replace(",", "."));
    return Number.isFinite(n) ? n : fallback;
  };

  function download(name, text, mime) {
    const blob = new Blob([text], { type: mime || "text/plain" });
    const a = h("a", { href: URL.createObjectURL(blob), download: name });
    document.body.append(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const t = h("textarea", { value: text });
      document.body.append(t);
      t.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (_) {}
      t.remove();
      return ok;
    }
  }

  function toast(msg, actionLabel, action) {
    let t = document.getElementById("toast");
    if (!t) {
      t = h("div", { id: "toast", class: "toast", role: "status" });
      document.body.append(t);
    }
    t.replaceChildren(
      h("span", null, msg),
      actionLabel
        ? h(
            "button",
            {
              type: "button",
              onclick: () => {
                t.classList.remove("show");
                action();
              },
            },
            actionLabel,
          )
        : null,
    );
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(
      () => t.classList.remove("show"),
      actionLabel ? 6000 : 2200,
    );
  }

  const ICONS = {
    settings:
      '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    menu: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    summary:
      '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
    charts:
      '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    shopping:
      '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
    pizza:
      '<path d="M15 11h.01"/><path d="M11 15h.01"/><path d="M16 16h.01"/><path d="m2 16 20 6-6-20A20 20 0 0 0 2 16"/><path d="M5.71 17.11a17.04 17.04 0 0 1 11.4-11.4"/>',
    more: '<circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>',
    download:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    upload:
      '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    file: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5z"/><polyline points="14 2 14 8 20 8"/>',
    printer:
      '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    reset:
      '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    trash:
      '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    up: '<polyline points="18 15 12 9 6 15"/>',
    down: '<polyline points="6 9 12 15 18 9"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    search:
      '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
  };
  function icon(name, cls) {
    const s = document.createElement("span");
    s.className = "ic" + (cls ? " " + cls : "");
    s.setAttribute("aria-hidden", "true");
    s.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
      (ICONS[name] || "") +
      "</svg>";
    return s;
  }

  /* Tendina con ricerca. onPick(valore). el.set([{value,label,count,action}], valore) · el.choose(valore) · el.value
     Le voci "action" (es. "+ Nuova categoria") restano sempre visibili e non diventano il valore selezionato. */
  function combo(onPick, label, cfg) {
    cfg = cfg || {};
    let opts = [],
      val = "",
      active = -1,
      shown = [],
      openedAt = 0;
    const text = h("span", { class: "ct" });
    const btn = h(
      "button",
      {
        type: "button",
        class: "combo-btn",
        "aria-haspopup": "listbox",
        "aria-expanded": "false",
        "aria-label": label || "Scegli",
      },
      text,
      icon("down"),
    );
    const search = h("input", {
      type: "search",
      class: "combo-search",
      placeholder: "Cerca…",
      "aria-label": "Cerca nelle opzioni",
      autocomplete: "off",
    });
    const list = h("div", { class: "combo-list", role: "listbox" });
    const pop = h("div", { class: "combo-pop", hidden: true }, search, list);
    const scrim = h("div", { class: "combo-scrim", hidden: true });
    const el = h("div", { class: "combo " + (cfg.cls || "") }, btn, scrim, pop);

    const cur = () => opts.find((o) => o.value === val && !o.action);
    const paint = () => {
      const o = cur();
      text.textContent = o
        ? o.label
        : opts[0] && !opts[0].action
          ? opts[0].label
          : "";
    };
    function render() {
      const q = search.value.toLowerCase().trim();
      shown = opts.filter(
        (o) => o.action || !q || o.label.toLowerCase().includes(q),
      );
      active = Math.max(
        0,
        shown.findIndex((o) => o.value === val && !o.action),
      );
      list.replaceChildren(
        ...shown.map((o, k) =>
          h(
            "button",
            {
              type: "button",
              role: "option",
              class:
                "copt" +
                (o.action ? " action" : "") +
                (o.value === val && !o.action ? " sel" : "") +
                (k === active ? " act" : ""),
              "aria-selected": String(o.value === val && !o.action),
              onclick: () => choosePick(o),
            },
            o.value === val && !o.action
              ? icon("check")
              : h("span", { class: "ic" }),
            h("span", { class: "lb" }, o.label),
            o.count != null ? h("em", null, o.count) : null,
          ),
        ),
      );
      if (!shown.some((o) => !o.action))
        list.prepend(h("p", { class: "none" }, "Nessun risultato"));
    }
    function choosePick(o) {
      close();
      if (!o.action) {
        val = o.value;
        paint();
      }
      onPick(o.value);
    }
    function place() {
      if (innerWidth <= 760) {
        pop.classList.add("sheet");
        pop.style.cssText = "";
        scrim.hidden = false;
        return;
      }
      pop.classList.remove("sheet");
      scrim.hidden = true;
      const r = btn.getBoundingClientRect(),
        w = Math.max(r.width, 230),
        below = innerHeight - r.bottom,
        up = below < 300 && r.top > below;
      pop.style.cssText =
        "left:" +
        Math.max(8, Math.min(r.left, innerWidth - w - 8)) +
        "px;width:" +
        w +
        "px;" +
        (up
          ? "bottom:" +
            (innerHeight - r.top + 6) +
            "px;max-height:" +
            Math.min(360, r.top - 12) +
            "px"
          : "top:" +
            (r.bottom + 6) +
            "px;max-height:" +
            Math.min(360, below - 14) +
            "px");
    }
    function open() {
      document.dispatchEvent(new CustomEvent("combo-open", { detail: el }));
      search.value = "";
      search.hidden = !(
        cfg.search === true ||
        (cfg.search !== false && opts.filter((o) => !o.action).length > 6)
      );
      render();
      pop.hidden = false;
      place();
      btn.setAttribute("aria-expanded", "true");
      openedAt = Date.now();
      const s = list.querySelector(".sel");
      if (s) list.scrollTop = Math.max(0, s.offsetTop - list.clientHeight / 2);
      if (!search.hidden && innerWidth > 760)
        search.focus({ preventScroll: true });
    }
    function close() {
      pop.hidden = true;
      scrim.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    }
    btn.addEventListener("click", () => (pop.hidden ? open() : close()));
    scrim.addEventListener("click", close);
    search.addEventListener("input", render);
    el.addEventListener("keydown", (e) => {
      if (pop.hidden) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          open();
        }
        return;
      }
      const mv = (d) => {
        active = (active + d + shown.length) % shown.length;
        list
          .querySelectorAll(".copt")
          .forEach((n, k) => n.classList.toggle("act", k === active));
        const t = list.querySelectorAll(".copt")[active];
        if (t) {
          if (t.offsetTop < list.scrollTop) list.scrollTop = t.offsetTop;
          else if (
            t.offsetTop + t.offsetHeight >
            list.scrollTop + list.clientHeight
          )
            list.scrollTop = t.offsetTop + t.offsetHeight - list.clientHeight;
        }
      };
      if (e.key === "ArrowDown") {
        e.preventDefault();
        mv(1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        mv(-1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (shown[active]) choosePick(shown[active]);
      } else if (e.key === "Escape") {
        e.stopPropagation();
        close();
        btn.focus();
      }
    });
    document.addEventListener("click", (e) => {
      if (!pop.hidden && !el.contains(e.target)) close();
    });
    document.addEventListener("combo-open", (e) => {
      if (e.detail !== el) close();
    });
    window.addEventListener("resize", () => !pop.hidden && place());
    window.addEventListener(
      "scroll",
      (e) => {
        if (
          !pop.hidden &&
          !pop.contains(e.target) &&
          innerWidth > 760 &&
          Date.now() - openedAt > 400
        )
          close();
      },
      true,
    );

    el.set = (o, v) => {
      opts = o;
      val = o.some((x) => x.value === v && !x.action)
        ? v
        : (o.find((x) => !x.action) || { value: "" }).value;
      paint();
    };
    el.choose = (v) => {
      val = v;
      paint();
    };
    Object.defineProperty(el, "value", { get: () => val });
    return el;
  }
  const chipBar = (onPick, label) => combo(onPick, label, { cls: "fselect" });
  // Tendina con elenco fisso: dropdown('Ordina', [['a','A'],['b','B']], 'a', fn)
  function dropdown(label, pairs, value, onPick, cfg) {
    const c = combo(onPick, label, cfg || { cls: "fselect" });
    c.set(
      pairs.map(([v, l]) => ({ value: v, label: l })),
      value,
    );
    return c;
  }

  const uid = () => Math.random().toString(36).slice(2, 9);

  App.util = {
    h,
    fmt,
    money,
    pct,
    num,
    download,
    copy,
    toast,
    uid,
    icon,
    chipBar,
    combo,
    dropdown,
  };
})();
