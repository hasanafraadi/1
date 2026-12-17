(function () {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = window.matchMedia("(max-width: 840px)");
  const cards = Array.from(document.querySelectorAll(".stack-card"));
  const projects = cards.map((card) => ({
    slug: card.dataset.slug,
    year: card.dataset.year,
    discipline: card.dataset.discipline,
    title: card.querySelector("h2").textContent,
    summary: card.querySelector(".summary").textContent,
    card: card,
  }));
  const n = projects.length;
  const wheel = document.getElementById("wheel");
  const stage = document.getElementById("stage");
  const stack = document.getElementById("stack");
  const count = document.getElementById("count");
  const live = document.getElementById("live");
  const note = document.getElementById("note");
  const railLinks = Array.from(document.querySelectorAll(".rail a"));

  let index = 0;
  let target = 0;
  let activeIndex = 0;
  let committed = -1;
  let dragging = false;
  let pointerMoved = 0;
  let dragPointer = null;
  let dragCaptured = false;
  let wheelAccum = 0;
  let programmatic = false;
  let scrollGen = 0;
  let loopOn = false;

  const spokes = projects.map((project, i) => {
    const spoke = document.createElement("div");
    spoke.className = "spoke";
    const card = document.createElement("div");
    card.className = "card";
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = project.year + " · " + project.discipline;
    const title = document.createElement("h2");
    title.textContent = project.title;
    const summary = document.createElement("p");
    summary.className = "summary";
    summary.textContent = project.summary;
    const link = document.createElement("a");
    link.className = "open";
    link.href = "?work=" + project.slug;
    link.tabIndex = -1;
    link.append("Open this work ");
    const path = document.createElement("span");
    path.className = "path";
    path.textContent = "?work=" + project.slug;
    link.append(path);
    card.append(meta, title, summary, link);
    spoke.append(card);
    spoke.addEventListener("click", function (event) {
      if (event.target.closest("a")) return;
      if (pointerMoved > 6) return;
      goTo(i);
    });
    bindLink(link, i);
    wheel.append(spoke);
    return { spoke: spoke, title: title, link: link };
  });

  railLinks.forEach((link, i) => bindLink(link, i));
  projects.forEach((project, i) => {
    bindLink(project.card.querySelector(".open"), i);
  });
  bindLink(document.querySelector(".brand"), 0);

  document.getElementById("prev").addEventListener("click", function () {
    step(-1);
  });
  document.getElementById("next").addEventListener("click", function () {
    step(1);
  });
  document.getElementById("open-note").addEventListener("click", function () {
    note.showModal();
  });

  window.addEventListener(
    "wheel",
    function (event) {
      if (!wheelOn() || note.open || event.ctrlKey) return;
      event.preventDefault();
      const pixels = wheelPixels(event);
      if (event.deltaMode === 1 || event.deltaMode === 2) {
        if (pixels === 0) return;
        step(Math.sign(pixels));
        wheelAccum = 0;
        return;
      }
      wheelAccum += pixels;
      if (Math.abs(wheelAccum) < 48) return;
      step(Math.sign(wheelAccum));
      wheelAccum = 0;
    },
    { passive: false }
  );

  window.addEventListener("keydown", function (event) {
    if (note.open || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(n - 1);
    }
  });

  stage.addEventListener("pointerdown", function (event) {
    if (!wheelOn() || event.button !== 0) return;
    dragging = true;
    pointerMoved = 0;
    dragCaptured = false;
    dragPointer = event.pointerId;
    stage.dataset.startY = String(event.clientY);
    stage.dataset.startTarget = String(target);
  });

  window.addEventListener("pointermove", function (event) {
    if (!dragging || event.pointerId !== dragPointer) return;
    if (event.buttons === 0) {
      endDrag(event);
      return;
    }
    const dy = event.clientY - Number(stage.dataset.startY);
    pointerMoved = Math.max(pointerMoved, Math.abs(dy));
    if (pointerMoved <= 6) return;
    if (!dragCaptured) {
      try {
        stage.setPointerCapture(event.pointerId);
        dragCaptured = true;
      } catch (error) {
        dragCaptured = false;
      }
    }
    stage.classList.add("is-dragging");
    target = Number(stage.dataset.startTarget) - dy / 180;
  });

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  stage.addEventListener("lostpointercapture", function (event) {
    if (event.target !== stage) return;
    if (stage.hasPointerCapture(event.pointerId)) return;
    endDrag(event);
  });
  window.addEventListener("blur", function () {
    endDrag();
  });

  stack.addEventListener(
    "scroll",
    function () {
      if (wheelOn() || programmatic) return;
      applyActive(nearestCard(), true);
    },
    { passive: true }
  );

  function bindLink(link, i) {
    link.addEventListener("click", function (event) {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
        return;
      }
      if (pointerMoved > 6) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      goTo(i);
    });
  }

  function wheelOn() {
    return !motion.matches && !narrow.matches;
  }

  function wheelPixels(event) {
    if (event.deltaMode === 1) return event.deltaY * 16;
    if (event.deltaMode === 2) return event.deltaY * window.innerHeight;
    return event.deltaY;
  }

  function mod(value) {
    return ((value % n) + n) % n;
  }

  function wrapDelta(itemIndex, active) {
    let delta = itemIndex - active;
    delta = mod(delta);
    if (delta > n / 2) delta -= n;
    return delta;
  }

  function endDrag(event) {
    if (!dragging) return;
    if (event && event.pointerId != null && event.pointerId !== dragPointer) return;
    const pointerId = dragPointer;
    const moved = pointerMoved;
    dragging = false;
    dragPointer = null;
    stage.classList.remove("is-dragging");
    if (dragCaptured && pointerId != null && stage.hasPointerCapture(pointerId)) {
      try {
        stage.releasePointerCapture(pointerId);
      } catch (error) {
        // The pointer may already have been released.
      }
    }
    dragCaptured = false;
    if (moved > 6) target = Math.round(target);
    window.setTimeout(function () {
      pointerMoved = 0;
    }, 0);
  }

  function nearestCard() {
    const root = stack.getBoundingClientRect();
    const mid = root.top + root.height / 2;
    let best = 0;
    let bestDist = Infinity;
    projects.forEach(function (project, i) {
      const box = project.card.getBoundingClientRect();
      const dist = Math.abs(box.top + box.height / 2 - mid);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    });
    return best;
  }

  let scrollWatcher = null;

  function clearScrollWatcher() {
    if (!scrollWatcher) return;
    stack.removeEventListener("scrollend", scrollWatcher);
    window.clearTimeout(scrollWatcher.timer);
    scrollWatcher = null;
  }

  function scrollCard(card, behavior) {
    const root = stack.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const delta = box.top - root.top - (stack.clientHeight - box.height) / 2;
    const top = Math.max(0, stack.scrollTop + delta);
    const gen = ++scrollGen;
    programmatic = true;
    clearScrollWatcher();
    stack.scrollTo({ top: top, behavior: behavior });

    const arrived = function () {
      return Math.abs(stack.scrollTop - top) <= 2;
    };
    const release = function () {
      if (gen !== scrollGen || !arrived()) return false;
      programmatic = false;
      clearScrollWatcher();
      return true;
    };

    if (behavior !== "smooth") {
      programmatic = false;
      return;
    }

    const onEnd = function () {
      release();
    };
    scrollWatcher = onEnd;
    stack.addEventListener("scrollend", onEnd);
    onEnd.timer = window.setTimeout(function () {
      if (gen !== scrollGen) return;
      if (!arrived()) stack.scrollTo({ top: top, behavior: "auto" });
      programmatic = false;
      clearScrollWatcher();
    }, 1000);
  }

  function step(direction) {
    const base = wheelOn() ? Math.round(target) : activeIndex;
    goTo(mod(base + direction));
  }

  function goTo(i) {
    if (wheelOn()) {
      target = target + wrapDelta(i, target);
      return;
    }
    applyActive(i, true);
    scrollCard(projects[i].card, motion.matches ? "auto" : "smooth");
  }

  function writeUrl(slug) {
    const nextUrl = "?work=" + slug;
    if (window.location.search === nextUrl) return;
    try {
      history.replaceState({ work: slug }, "", nextUrl);
    } catch (error) {
      // file:// pages cannot update the query string.
    }
  }

  function applyActive(i, announce) {
    activeIndex = mod(i);
    const project = projects[activeIndex];
    document.documentElement.dataset.active = project.slug;
    count.textContent =
      String(activeIndex + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
    document.title = project.title + " — Hasan Afradi";
    railLinks.forEach((link, linkIndex) => {
      if (linkIndex === activeIndex) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    projects.forEach((item, itemIndex) => {
      item.card.classList.toggle("is-active", itemIndex === activeIndex);
    });
    writeUrl(project.slug);
    if (announce && live.textContent.indexOf(project.title) !== 0) {
      live.textContent =
        project.title + ". " + project.discipline + ". Project " + (activeIndex + 1) + " of " + n + ".";
    }
  }

  function render() {
    if (!wheelOn()) return;
    const ease = dragging ? 0.5 : 0.16;
    index += (target - index) * ease;
    if (!dragging && Math.abs(target - index) < 0.001) {
      index = target;
      const turns = Math.round(index / n);
      if (Math.abs(turns) >= 1) {
        index -= turns * n;
        target -= turns * n;
      }
    }

    const radius = Math.min(230, Math.max(148, wheel.clientHeight * 0.3));
    const rounded = mod(Math.round(index));

    spokes.forEach(function (entry, i) {
      const delta = wrapDelta(i, index);
      const theta = delta * ((Math.PI * 2) / n);
      const front = Math.cos(theta);
      const emphasis = Math.pow(Math.max(front, 0), 2.2);
      const y = Math.sin(theta) * radius;
      const z = (Math.max(front, -0.35) - 1) * 160;
      const scale = 0.94 + 0.06 * Math.max(front, 0);
      const opacity = front > 0 ? 0.55 + 0.45 * front : Math.max(0, 0.55 + front);
      const isFront = i === rounded;
      entry.spoke.style.setProperty("--front", emphasis.toFixed(4));
      entry.spoke.style.transform =
        "translate(-50%, -50%) translate3d(0, " + y.toFixed(2) + "px, " + z.toFixed(2) + "px) scale(" + scale.toFixed(3) + ")";
      entry.spoke.style.opacity = String(opacity);
      entry.spoke.style.zIndex = String(20 + Math.round(front * 30));
      entry.spoke.style.pointerEvents = opacity < 0.08 ? "none" : "auto";
      entry.spoke.classList.toggle("is-front", isFront);
      entry.spoke.toggleAttribute("data-front", isFront);
      entry.spoke.setAttribute("aria-hidden", isFront ? "false" : "true");
      entry.link.tabIndex = isFront ? 0 : -1;
      entry.title.style.fontSize = 20 + 72 * emphasis + "px";
    });

    if (rounded !== committed) {
      const shouldAnnounce = committed !== -1;
      committed = rounded;
      applyActive(rounded, shouldAnnounce);
    }
  }

  function syncMode() {
    const on = wheelOn();
    document.documentElement.classList.toggle("wheel-on", on);
    if (on) {
      index = activeIndex;
      target = activeIndex;
      committed = -1;
      return;
    }
    scrollCard(projects[activeIndex].card, "auto");
  }

  function boot() {
    const fromUrl = (function () {
      const slug = new URLSearchParams(window.location.search).get("work");
      const found = projects.findIndex((project) => project.slug === slug);
      return found >= 0 ? found : 0;
    })();
    activeIndex = fromUrl;
    index = fromUrl;
    target = fromUrl;
    applyActive(fromUrl, false);
    committed = fromUrl;
    syncMode();
    startLoop();
  }

  function startLoop() {
    if (loopOn) return;
    loopOn = true;
    const frame = function () {
      if (!document.hidden) render();
      window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
  }

  narrow.addEventListener("change", syncMode);
  motion.addEventListener("change", syncMode);
  boot();
})();
