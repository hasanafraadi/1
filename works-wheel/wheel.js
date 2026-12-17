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
  let wheelAccum = 0;
  let programmatic = false;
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
    return { spoke: spoke, title: title };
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
      wheelAccum += event.deltaY;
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
    stage.classList.add("is-dragging");
    stage.dataset.startY = String(event.clientY);
    stage.dataset.startTarget = String(target);
    stage.setPointerCapture(event.pointerId);
  });

  stage.addEventListener("pointermove", function (event) {
    if (!dragging) return;
    const dy = event.clientY - Number(stage.dataset.startY);
    pointerMoved = Math.max(pointerMoved, Math.abs(dy));
    target = Number(stage.dataset.startTarget) - dy / 180;
  });

  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  stack.addEventListener("scrollend", function () {
    programmatic = false;
  });

  const observer = new IntersectionObserver(
    function (entries) {
      if (wheelOn() || programmatic) return;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || entry.intersectionRatio < 0.6) return;
        const i = projects.findIndex((project) => project.card === entry.target);
        if (i >= 0) applyActive(i, true);
      });
    },
    { root: stack, threshold: [0.6, 0.75] }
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

  function mod(value) {
    return ((value % n) + n) % n;
  }

  function wrapDelta(itemIndex, active) {
    let delta = itemIndex - active;
    delta = mod(delta);
    if (delta > n / 2) delta -= n;
    return delta;
  }

  function endDrag() {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove("is-dragging");
    target = Math.round(target);
    window.setTimeout(function () {
      pointerMoved = 0;
    }, 0);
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
    const card = projects[i].card;
    applyActive(i, true);
    programmatic = true;
    card.scrollIntoView({ block: "center", behavior: motion.matches ? "auto" : "smooth" });
    window.setTimeout(function () {
      programmatic = false;
    }, 900);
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
    const nextUrl = "?work=" + project.slug;
    if (window.location.search !== nextUrl) {
      history.replaceState({ work: project.slug }, "", nextUrl);
    }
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
    programmatic = true;
    projects[activeIndex].card.scrollIntoView({ block: "center", behavior: "auto" });
    window.setTimeout(function () {
      programmatic = false;
    }, 400);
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
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        programmatic = false;
        projects.forEach((project) => observer.observe(project.card));
      });
    });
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
