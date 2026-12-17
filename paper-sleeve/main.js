(function () {
  var HOLD_MS = 560;
  var stack = document.getElementById("stack");
  var seam = document.getElementById("seam");
  var hint = document.getElementById("hint");
  var home = document.getElementById("home");
  var about = document.getElementById("about");
  var live = document.getElementById("live");
  var sheets = Array.prototype.slice.call(document.querySelectorAll(".sheet"));
  var faceNames = document.querySelectorAll(".face-name");
  var faceNums = document.querySelectorAll(".face-num");
  var aboutLink = document.querySelector("[data-about]");
  var indexLinks = document.querySelectorAll(".index a");

  var index = 0;
  var holding = false;
  var holdRaf = 0;
  var holdStart = 0;
  var swallowClick = false;
  var suppressReleaseClick = false;
  var activePointerId = null;
  var swallowTimer = 0;

  function cleanPath(path) {
    var value = path || "/";
    if (value.length > 1 && value.charAt(value.length - 1) === "/") {
      value = value.slice(0, -1);
    }
    return value;
  }

  function routeFromPath(path) {
    var value = cleanPath(path);
    if (value === "/" || value === "/index.html") return { view: "home", index: index };
    if (value === "/about") return { view: "about", index: index };
    var match = value.match(/^\/projects\/([a-z0-9-]+)$/);
    if (match) {
      for (var i = 0; i < sheets.length; i += 1) {
        if (sheets[i].getAttribute("data-slug") === match[1]) {
          return { view: "project", index: i };
        }
      }
    }
    return { view: "home", index: 0, missing: true };
  }

  function projectPath(i) {
    return "/projects/" + sheets[i].getAttribute("data-slug");
  }

  function paintCover(i) {
    var sheet = sheets[i];
    var title = sheet.getAttribute("data-title");
    var numeral = sheet.getAttribute("data-index");
    faceNames.forEach(function (node) { node.textContent = title; });
    faceNums.forEach(function (node) { node.textContent = numeral; });
    seam.setAttribute("aria-label", "Hold or click to open " + title);
  }

  function syncSeam(open) {
    seam.inert = open;
    seam.tabIndex = open ? -1 : 0;
    seam.setAttribute("aria-hidden", open ? "true" : "false");
    seam.setAttribute("aria-expanded", open ? "true" : "false");
  }

  function cancelHold() {
    holding = false;
    cancelAnimationFrame(holdRaf);
    stack.classList.remove("is-holding");
  }

  function releasePointer(event) {
    if (activePointerId === null || event.pointerId !== activePointerId) return;
    activePointerId = null;
    if (holding) {
      holding = false;
      cancelAnimationFrame(holdRaf);
      stack.classList.remove("is-holding");
      if (!stack.classList.contains("is-open")) stack.style.setProperty("--tear", "0");
    }
    if (!suppressReleaseClick) return;
    suppressReleaseClick = false;
    swallowClick = true;
    clearTimeout(swallowTimer);
    swallowTimer = setTimeout(function () { swallowClick = false; }, 700);
  }

  function syncSheets(open) {
    sheets.forEach(function (sheet, i) {
      var active = i === index;
      sheet.classList.toggle("is-active", active);
      var revealed = active && open;
      sheet.inert = !revealed;
      sheet.setAttribute("aria-hidden", revealed ? "false" : "true");
    });
  }

  function setNav(view) {
    indexLinks.forEach(function (link, i) {
      if (view === "project" && i === index) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (view === "about") aboutLink.setAttribute("aria-current", "page");
    else aboutLink.removeAttribute("aria-current");
  }

  function setTitle(view) {
    if (view === "project") {
      document.title = sheets[index].getAttribute("data-title") + " — Hasan Afradi";
    } else if (view === "about") {
      document.title = "About — Hasan Afradi";
    } else {
      document.title = "Hasan Afradi";
    }
  }

  function apply(route, options) {
    var opts = options || {};
    var view = route.view;
    cancelHold();
    if (typeof route.index === "number") index = route.index;

    if (view === "about") {
      home.hidden = true;
      about.hidden = false;
      stack.classList.remove("is-open");
      if (opts.push) history.pushState({ view: "about", index: index }, "", "/about");
    } else if (view === "project") {
      home.hidden = false;
      about.hidden = true;
      sheets.forEach(function (sheet, i) {
        sheet.classList.toggle("is-active", i === index);
        sheet.classList.remove("is-advancing");
      });
      paintCover(index);
      if (opts.instant) stack.classList.add("no-motion");
      stack.classList.add("is-open");
      if (opts.instant) void stack.offsetWidth;
      hint.hidden = true;
      if (opts.advance && !opts.instant) {
        void sheets[index].offsetWidth;
        sheets[index].classList.add("is-advancing");
      }
      if (opts.instant) {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { stack.classList.remove("no-motion"); });
        });
      }
      if (opts.push) history.pushState({ view: "project", index: index }, "", projectPath(index));
      live.textContent = sheets[index].getAttribute("data-title");
    } else {
      home.hidden = false;
      about.hidden = true;
      sheets.forEach(function (sheet, i) {
        sheet.classList.toggle("is-active", i === index);
        sheet.classList.remove("is-advancing");
      });
      stack.classList.remove("is-open");
      stack.style.setProperty("--tear", "0");
      hint.hidden = false;
      paintCover(index);
      if (opts.push) history.pushState({ view: "home", index: index }, "", "/");
    }

    var open = stack.classList.contains("is-open");
    syncSheets(open);
    syncSeam(open);
    paintCover(index);
    setNav(view);
    setTitle(view);
    if (opts.focus) {
      if (view === "project") {
        var heading = sheets[index].querySelector("h1");
        if (heading) heading.focus({ preventScroll: true });
      } else if (view === "home") {
        seam.focus({ preventScroll: true });
      }
    }
  }

  function step(dir) {
    var next = (index + dir + sheets.length) % sheets.length;
    apply({ view: "project", index: next }, { push: true, advance: true, focus: true });
  }

  seam.addEventListener("pointerdown", function (event) {
    if (event.button !== 0) return;
    if (stack.classList.contains("is-open")) return;
    if (activePointerId !== null) return;
    activePointerId = event.pointerId;
    holding = true;
    holdStart = performance.now();
    stack.classList.add("is-holding");
    if (seam.setPointerCapture) seam.setPointerCapture(event.pointerId);
    cancelAnimationFrame(holdRaf);
    var tick = function (now) {
      if (!holding) return;
      var progress = Math.min(1, (now - holdStart) / HOLD_MS);
      stack.style.setProperty("--tear", progress.toFixed(3));
      if (progress >= 1) {
        holding = false;
        suppressReleaseClick = true;
        apply({ view: "project", index: index }, { push: true, focus: true });
        return;
      }
      holdRaf = requestAnimationFrame(tick);
    };
    holdRaf = requestAnimationFrame(tick);
  });

  document.addEventListener("pointerup", releasePointer);
  document.addEventListener("pointercancel", releasePointer);
  seam.addEventListener("contextmenu", function (event) { event.preventDefault(); });

  seam.addEventListener("click", function () {
    if (stack.classList.contains("is-open")) return;
    apply({ view: "project", index: index }, { push: true, focus: true });
  });

  stack.addEventListener("click", function (event) {
    var dirButton = event.target.closest("[data-dir]");
    if (dirButton) {
      step(Number(dirButton.getAttribute("data-dir")));
      return;
    }
    if (event.target.closest("[data-close]")) {
      apply({ view: "home", index: index }, { push: true, focus: true });
    }
  });

  document.addEventListener("click", function (event) {
    if (swallowClick) {
      swallowClick = false;
      clearTimeout(swallowTimer);
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var link = event.target.closest("a[href]");
    if (!link || (link.target && link.target !== "_self")) return;
    var url;
    try { url = new URL(link.href, location.origin); } catch (error) { return; }
    if (url.origin !== location.origin) return;
    var path = cleanPath(url.pathname);
    if (path !== "/" && path !== "/about" && path.indexOf("/projects/") !== 0) return;
    var route = routeFromPath(path);
    if (route.missing) return;
    if (route.view === "project" && stack.classList.contains("is-open") && route.index === index && path === cleanPath(location.pathname)) {
      event.preventDefault();
      return;
    }
    if (route.view === "about" && cleanPath(location.pathname) === "/about") {
      event.preventDefault();
      return;
    }
    if (route.view === "home" && !stack.classList.contains("is-open") && cleanPath(location.pathname) === "/" && about.hidden) {
      event.preventDefault();
      return;
    }
    event.preventDefault();
    var openAlready = stack.classList.contains("is-open");
    apply(route, {
      push: true,
      advance: route.view === "project" && openAlready,
      focus: true
    });
  }, true);

  window.addEventListener("keydown", function (event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
    if (event.key === "Escape" && stack.classList.contains("is-open")) {
      apply({ view: "home", index: index }, { push: true, focus: true });
      return;
    }
    if (!stack.classList.contains("is-open")) return;
    if (event.key === "ArrowRight") step(1);
    if (event.key === "ArrowLeft") step(-1);
  });

  window.addEventListener("popstate", function (event) {
    var route = event.state || routeFromPath(location.pathname);
    apply(route, { push: false, instant: false, focus: false });
  });

  var initial = routeFromPath(location.pathname);
  if (initial.missing) {
    index = 0;
    history.replaceState({ view: "home", index: 0 }, "", "/");
    apply({ view: "home", index: 0 }, { push: false, instant: true, focus: false });
  } else {
    history.replaceState(
      { view: initial.view, index: initial.index },
      "",
      cleanPath(location.pathname) + location.search + location.hash
    );
    apply(initial, { push: false, instant: true, focus: false });
  }
})();
