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
  function openFromHash() {
    var id = window.location.hash.slice(1);
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.tagName === "DETAILS") {
      el.open = true;
      el.scrollIntoView();
    }
  }

  window.addEventListener("hashchange", openFromHash);
  openFromHash();
})();
