(function () {
  var root = document.documentElement;
  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");
  var themeBtn = document.querySelector(".theme-toggle");

  function currentTheme() {
    var attr = root.getAttribute("data-theme");
    if (attr === "light" || attr === "dark") return attr;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function setTheme(next) {
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        next === "dark" ? "Switch to light theme" : "Switch to dark theme"
      );
    }
  }

  setTheme(currentTheme());

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      setTheme(currentTheme() === "dark" ? "light" : "dark");
    });
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      });
    });
  }

  var marquees = document.querySelectorAll("[data-marquee]");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  marquees.forEach(function (root) {
    var btn = root.querySelector(".marquee-toggle");
    if (!btn) return;

    function sync() {
      var paused = root.classList.contains("is-paused") || reduceMotion.matches;
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      btn.setAttribute("aria-label", paused ? "Play photo gallery" : "Pause photo gallery");
      btn.textContent = paused ? "Play gallery" : "Pause gallery";
    }

    btn.addEventListener("click", function () {
      root.classList.toggle("is-paused");
      sync();
    });

    if (reduceMotion.addEventListener) {
      reduceMotion.addEventListener("change", sync);
    } else if (reduceMotion.addListener) {
      reduceMotion.addListener(sync);
    }

    sync();
  });

  /* ---------- AI & Automation nav dropdown (disclosure button) ---------- */
  (function () {
    var dd = document.querySelector(".nav-dd");
    if (!dd) return;
    var fallback = dd.querySelector(".nav-dd-fallback");
    var menu = dd.querySelector(".nav-dd-menu");
    if (!fallback || !menu) return;

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-dd-btn";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", menu.id);
    btn.innerHTML = '<span>AI &amp; Automation</span><span class="nav-dd-caret" aria-hidden="true"></span>';
    dd.replaceChild(btn, fallback);

    function links() {
      return Array.prototype.slice.call(menu.querySelectorAll("a"));
    }

    var pinned = false; // opened by click or key, so hover-out must not close it
    var hoverTimer = null;
    var canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
    var desktopNav = window.matchMedia("(min-width: 921px)");

    function setOpen(open, returnFocus) {
      menu.hidden = !open;
      dd.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) pinned = false;
      if (!open && returnFocus) btn.focus();
    }

    btn.addEventListener("click", function () {
      if (menu.hidden) {
        setOpen(true);
        pinned = true;
      } else if (!pinned) {
        pinned = true; // opened by hover: a click keeps it open
      } else {
        setOpen(false);
      }
    });

    // Pointer devices on the desktop header may also open it by hovering.
    dd.addEventListener("mouseenter", function () {
      if (!canHover.matches || !desktopNav.matches) return;
      window.clearTimeout(hoverTimer);
      if (menu.hidden) setOpen(true);
    });

    dd.addEventListener("mouseleave", function () {
      if (!canHover.matches || !desktopNav.matches || pinned) return;
      window.clearTimeout(hoverTimer);
      hoverTimer = window.setTimeout(function () { setOpen(false); }, 160);
    });

    btn.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setOpen(true);
        pinned = true;
        links()[0].focus();
      }
    });

    menu.addEventListener("keydown", function (e) {
      var list = links();
      var at = list.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        list[(at + 1) % list.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        list[(at - 1 + list.length) % list.length].focus();
      } else if (e.key === "Home") {
        e.preventDefault();
        list[0].focus();
      } else if (e.key === "End") {
        e.preventDefault();
        list[list.length - 1].focus();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) {
        e.stopImmediatePropagation();
        setOpen(false, true);
      }
    }, true);

    document.addEventListener("click", function (e) {
      if (!menu.hidden && !dd.contains(e.target)) setOpen(false);
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setOpen(false);
    });
  })();

  /* ---------- AI & Automation page: tiles with an expand panel under the active row ---------- */
  (function () {
    var board = document.querySelector("[data-ai-board]");
    if (!board) return;
    var grid = board.querySelector(".ai-tiles");
    var store = board.querySelector(".ai-details");
    var tiles = Array.prototype.slice.call(grid.querySelectorAll(".ai-tile"));
    var header = document.querySelector(".site-header");
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    var DUR = 380;

    board.classList.add("is-enhanced");

    // Upgrade each tile link to a real button.
    tiles.forEach(function (tile) {
      var a = tile.querySelector(".ai-tile-link");
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ai-tile-btn";
      b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-controls", tile.getAttribute("data-id"));
      while (a.firstChild) b.appendChild(a.firstChild);
      tile.replaceChild(b, a);
    });

    var slot = document.createElement("div");
    slot.className = "ai-slot";
    var inner = document.createElement("div");
    inner.className = "ai-slot-inner";
    slot.appendChild(inner);

    var active = null; // id of the open project
    var slotAfter = -1; // index of the tile the slot sits after
    var timers = [];

    function later(ms, fn) {
      var t = window.setTimeout(function () {
        timers = timers.filter(function (x) { return x !== t; });
        fn();
      }, ms);
      timers.push(t);
    }

    function cancel() {
      timers.forEach(window.clearTimeout);
      timers = [];
    }

    function indexOf(id) {
      for (var i = 0; i < tiles.length; i++) if (tiles[i].getAttribute("data-id") === id) return i;
      return -1;
    }

    function columns() {
      var n = getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean).length;
      return Math.max(1, n);
    }

    function rowEnd(i) {
      var c = columns();
      return Math.min(tiles.length - 1, (Math.floor(i / c) + 1) * c - 1);
    }

    function currentPanel() {
      return inner.querySelector(".ai-panel");
    }

    function syncTiles() {
      tiles.forEach(function (tile) {
        var on = tile.getAttribute("data-id") === active;
        tile.classList.toggle("is-active", on);
        tile.querySelector(".ai-tile-btn").setAttribute("aria-expanded", on ? "true" : "false");
      });
    }

    function placeNotch() {
      if (active === null || !slot.parentNode) return;
      var t = tiles[indexOf(active)].getBoundingClientRect();
      var s = slot.getBoundingClientRect();
      slot.style.setProperty("--notch-x", (t.left + t.width / 2 - s.left) + "px");
    }

    function place(after) {
      tiles[after].parentNode.insertBefore(slot, tiles[after].nextSibling);
      slotAfter = after;
    }

    function removeSlot() {
      var p = currentPanel();
      if (p) {
        p.classList.remove("is-entering", "is-leaving");
        store.appendChild(p);
      }
      if (slot.parentNode) slot.parentNode.removeChild(slot);
      slot.style.height = "";
      slotAfter = -1;
    }

    var forceInstant = false;

    function animating() {
      return !forceInstant && !reduce.matches;
    }

    function fill(panel) {
      inner.appendChild(panel);
      if (animating()) {
        panel.classList.add("is-entering");
        later(DUR, function () { panel.classList.remove("is-entering"); });
      }
    }

    function expand() {
      if (!animating()) {
        slot.style.height = "auto";
        placeNotch();
        return;
      }
      slot.style.height = "0px";
      void slot.offsetHeight;
      slot.style.height = inner.scrollHeight + "px";
      placeNotch();
      later(DUR + 40, function () { slot.style.height = "auto"; });
    }

    function collapse(done) {
      if (!slot.parentNode) { if (done) done(); return; }
      if (!animating()) { removeSlot(); if (done) done(); return; }
      slot.style.height = slot.offsetHeight + "px";
      void slot.offsetHeight;
      slot.style.height = "0px";
      later(DUR, function () { removeSlot(); if (done) done(); });
    }

    function swap(panel) {
      var old = currentPanel();
      if (old === panel) return;
      if (!animating()) {
        if (old) store.appendChild(old);
        inner.appendChild(panel);
        slot.style.height = "auto";
        placeNotch();
        return;
      }
      slot.style.height = slot.offsetHeight + "px";
      if (old) old.classList.add("is-leaving");
      placeNotch();
      later(110, function () {
        if (old) { old.classList.remove("is-leaving"); store.appendChild(old); }
        fill(panel);
        void slot.offsetHeight;
        slot.style.height = inner.scrollHeight + "px";
        later(DUR + 40, function () { slot.style.height = "auto"; });
      });
    }

    function headerH() {
      return header ? header.offsetHeight : 0;
    }

    // Bring the active tile and as much of its panel as fits into view.
    function reveal(i, instant) {
      var tr = tiles[i].getBoundingClientRect();
      var pad = 12;
      var tileTop = tr.top + window.pageYOffset;
      var panelH = (slot.parentNode ? inner.scrollHeight : 0);
      var panelBottom = tr.bottom + window.pageYOffset + 16 + panelH;
      var want = Math.max(0, tileTop - headerH() - pad);
      var y = window.pageYOffset;
      var fits = tileTop >= y + headerH() + pad - 2 && panelBottom <= y + window.innerHeight - pad;
      if (fits && !instant) return;
      var target = want;
      if (tileTop >= y + headerH() + pad - 2) {
        target = Math.min(want, Math.max(0, panelBottom + pad - window.innerHeight));
      }
      scrollToY(target, instant || !animating());
    }

    // The page grows while the panel opens, so a native smooth scroll would stop short.
    // Step the scroll ourselves and re-clamp as the height settles.
    var scrollFrame = null;

    function stopScroll() {
      if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
      scrollFrame = null;
    }

    function scrollToY(target, instant) {
      stopScroll();
      if (instant) {
        window.scrollTo({ top: target, behavior: "instant" });
        return;
      }
      var from = window.pageYOffset;
      if (Math.abs(target - from) < 2) return;
      var start = null;
      var total = DUR + 60;
      function step(ts) {
        if (start === null) start = ts;
        var t = Math.min(1, (ts - start) / total);
        var e = 1 - Math.pow(1 - t, 3);
        window.scrollTo({ top: from + (target - from) * e, behavior: "instant" });
        scrollFrame = t < 1 ? window.requestAnimationFrame(step) : null;
      }
      scrollFrame = window.requestAnimationFrame(step);
    }

    ["wheel", "touchstart", "keydown"].forEach(function (type) {
      window.addEventListener(type, stopScroll, { passive: true });
    });

    function setHash(id) {
      try {
        var url = window.location.pathname + window.location.search + (id ? "#" + id : "");
        window.history.replaceState(null, "", url);
      } catch (e) {}
    }

    function open(id, opts) {
      opts = opts || {};
      var i = indexOf(id);
      if (i < 0) return;
      var panel = document.getElementById(id);
      if (!panel) return;
      if (active === id && slot.parentNode && !opts.force) {
        if (opts.reveal) reveal(i, opts.instant);
        return;
      }
      cancel();
      var instant = !!opts.instant;
      active = id;
      syncTiles();
      var end = rowEnd(i);
      var onScreen = slot.parentNode;
      forceInstant = instant;

      if (onScreen && slotAfter === end) {
        swap(panel);
        reveal(i, instant);
      } else if (onScreen) {
        collapse(function () {
          place(end);
          fill(panel);
          expand();
          reveal(i, instant);
        });
      } else {
        place(end);
        fill(panel);
        expand();
        reveal(i, instant);
      }
      forceInstant = false;
      setHash(id);
    }

    function close(returnFocus) {
      if (active === null) return;
      var i = indexOf(active);
      cancel();
      active = null;
      syncTiles();
      collapse();
      setHash("");
      if (returnFocus && i >= 0) tiles[i].querySelector(".ai-tile-btn").focus();
    }

    tiles.forEach(function (tile) {
      tile.querySelector(".ai-tile-btn").addEventListener("click", function () {
        var id = tile.getAttribute("data-id");
        if (active === id) close(false);
        else open(id);
      });
    });

    board.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest(".ai-close");
      if (btn) close(true);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || active === null) return;
      var focusInBoard = board.contains(document.activeElement) || document.activeElement === document.body;
      if (focusInBoard) close(true);
    });

    // Links to a project on this page (nav dropdown, hash links) open its panel.
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank") return;
      var url;
      try { url = new URL(a.href, window.location.href); } catch (err) { return; }
      var strip = function (p) { return p.replace(/\.html$/, "").replace(/\/$/, ""); };
      if (url.origin !== window.location.origin || strip(url.pathname) !== strip(window.location.pathname)) return;
      var id = url.hash.slice(1);
      if (id && indexOf(id) >= 0) {
        e.preventDefault();
        open(id, { reveal: true });
      } else if (!id || id === "ai-projects") {
        e.preventDefault();
        close(false);
        board.scrollIntoView({ behavior: animating() ? "smooth" : "auto", block: "start" });
      }
    });

    function fromHash(instant) {
      var id = window.location.hash.slice(1);
      if (id && indexOf(id) >= 0) open(id, { instant: instant, reveal: true });
      else if (!id && active !== null) close(false);
    }

    window.addEventListener("hashchange", function () { fromHash(false); });

    var rt = null;
    window.addEventListener("resize", function () {
      if (rt) window.cancelAnimationFrame(rt);
      rt = window.requestAnimationFrame(function () {
        if (active === null || !slot.parentNode) return;
        var end = rowEnd(indexOf(active));
        if (end !== slotAfter) {
          cancel();
          place(end);
          slot.style.height = "auto";
        }
        placeNotch();
      });
    });

    // Deep link on load: open instantly, then re-assert position once fonts and layout settle.
    var initial = window.location.hash.slice(1);
    if (initial && indexOf(initial) >= 0) {
      fromHash(true);
      var settle = function () {
        if (active === initial) reveal(indexOf(initial), true);
      };
      window.addEventListener("load", function () {
        settle();
        window.setTimeout(settle, 120);
      });
    }
  })();
})();
