import { useEffect, useRef, useState } from "react";
import {
  chapterFor,
  chapters,
  nav,
  profile,
  projectFor,
  projects,
} from "./content.js";
import { makePanel } from "./panels.js";

function canWebGL() {
  try {
    const probe = document.createElement("canvas");
    return Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
  } catch {
    return false;
  }
}

function wantsScene() {
  const wide = window.matchMedia("(min-width: 960px)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return wide && !reduced && canWebGL();
}

function useSceneMode() {
  const [sceneMode, setSceneMode] = useState(wantsScene);
  useEffect(() => {
    const queries = [
      window.matchMedia("(min-width: 960px)"),
      window.matchMedia("(prefers-reduced-motion: reduce)"),
    ];
    const update = () => setSceneMode(wantsScene());
    queries.forEach((query) => query.addEventListener("change", update));
    return () => queries.forEach((query) => query.removeEventListener("change", update));
  }, []);
  return sceneMode;
}

function scrollMax() {
  return Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

function readProgress() {
  return Math.min(1, Math.max(0, window.scrollY / scrollMax()));
}

function hashFor(id) {
  return id === "opening" ? "" : `#${id}`;
}

function idFromHash() {
  const id = window.location.hash.replace("#", "");
  return chapters.some((chapter) => chapter.id === id) ? id : "opening";
}

function syncHash(id) {
  const desired = hashFor(id);
  if (window.location.hash === desired) return;
  const url = desired || `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, "", url);
}

function chapterInView() {
  const mark = window.innerHeight * 0.42;
  let closest = chapters[0];
  let closestDistance = Infinity;
  for (const item of chapters) {
    const node = document.getElementById(item.id);
    if (!node) continue;
    const box = node.getBoundingClientRect();
    if (box.top <= mark && box.bottom >= mark) return item;
    const distance = box.bottom < mark ? mark - box.bottom : box.top - mark;
    if (distance < closestDistance) {
      closestDistance = distance;
      closest = item;
    }
  }
  return closest;
}

function TopNav({ chapter }) {
  const workOn = Boolean(chapter.projectId);
  return (
    <header className="nav">
      <a className="name" href="#opening">
        {profile.name}
      </a>
      <nav className="nav-links" aria-label="Primary">
        {nav.map((item) => {
          const on = item.label === "Work" ? workOn : chapter.id === item.id;
          return (
            <a key={item.id} href={`#${item.id}`} aria-current={on ? "true" : undefined}>
              {item.label}
            </a>
          );
        })}
      </nav>
    </header>
  );
}

function Progress({ chapter, progress }) {
  return (
    <footer className="progress">
      <span className="progress-label">{chapter.label}</span>
      <span
        className="track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        aria-valuetext={chapter.label}
      >
        <span className="fill" style={{ transform: `scaleX(${progress})` }} />
      </span>
    </footer>
  );
}

function ProjectCopy({ project }) {
  return (
    <article className="copy project-copy">
      <p className="eyebrow">
        {project.number}
        <span aria-hidden="true"> · </span>
        {project.year}
        <span aria-hidden="true"> · </span>
        {project.discipline}
      </p>
      <h2>{project.title}</h2>
      <dl>
        <div>
          <dt>Problem</dt>
          <dd>{project.problem}</dd>
        </div>
        <div>
          <dt>Role</dt>
          <dd>{project.role}</dd>
        </div>
        <div>
          <dt>Result</dt>
          <dd>{project.result}</dd>
        </div>
      </dl>
    </article>
  );
}

function IndexList() {
  return (
    <section className="copy index-copy">
      <h2>Index</h2>
      <ol className="index-list">
        {projects.map((project) => (
          <li key={project.id}>
            <a href={`#${project.id}`}>
              <span className="num">{project.number}</span>
              <span>
                <span className="row-title">{project.title}</span>
                <span className="row-meta">
                  {project.discipline} · {project.year}
                </span>
                <span className="row-problem">{project.problem}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Note() {
  return (
    <section className="copy note-copy">
      <h2>Note</h2>
      {profile.bio.map((line) => (
        <p className="bio" key={line}>
          {line}
        </p>
      ))}
    </section>
  );
}

function Opening() {
  return <h1 className="sentence copy">{profile.sentence}</h1>;
}

function Plate({ kind }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = makePanel(kind);
    canvas.className = "plate";
    ref.current?.replaceChildren(canvas);
  }, [kind]);
  return <div className={`plate-wrap plate-${kind}`} ref={ref} />;
}

function modifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
}

function ScenePage({ onLost }) {
  const canvasRef = useRef(null);
  const progressRef = useRef(0);
  const chapterRef = useRef(chapters[0]);
  const lockRef = useRef(null);
  const lostRef = useRef(onLost);
  lostRef.current = onLost;
  const [chapter, setChapter] = useState(chapters[0]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let scene = null;
    let cancelled = false;
    import("./scene.js")
      .then(({ mountScene }) => {
        if (cancelled) return;
        scene = mountScene(canvas, {
          getProgress: () => progressRef.current,
          onLost: () => lostRef.current(),
        });
        if (cancelled) {
          scene.dispose();
          scene = null;
        }
      })
      .catch(() => {
        if (!cancelled) lostRef.current();
      });

    const applyChapter = (next, { writeHash }) => {
      if (chapterRef.current.id !== next.id) {
        chapterRef.current = next;
        setChapter(next);
      }
      if (!writeHash || lockRef.current) return;
      syncHash(next.id);
    };

    const onScroll = () => {
      const value = readProgress();
      progressRef.current = value;
      setProgress(value);
      if (lockRef.current) {
        const target = chapters.find((item) => item.id === lockRef.current.id);
        const distance = Math.abs(value - target.at);
        if (distance < 0.02 || distance > lockRef.current.distance + 0.04) lockRef.current = null;
        else lockRef.current.distance = Math.min(lockRef.current.distance, distance);
      }
      applyChapter(chapterFor(value), { writeHash: !lockRef.current });
    };

    let scrollToken = 0;
    let detachInterrupt = () => {};
    let interruptJump = () => {};
    let lastWheelAt = 0;
    let lastTouchAt = 0;
    const SAME_GESTURE_MS = 160;
    const noteWheel = () => {
      const previous = lastWheelAt;
      lastWheelAt = performance.now();
      if (lastWheelAt - previous < SAME_GESTURE_MS) return;
      interruptJump();
    };
    const noteTouch = () => {
      const previous = lastTouchAt;
      lastTouchAt = performance.now();
      if (lastTouchAt - previous < SAME_GESTURE_MS) return;
      interruptJump();
    };
    const jumpTo = (id, behavior) => {
      detachInterrupt();
      interruptJump = () => {};
      const token = ++scrollToken;
      const target = chapters.find((item) => item.id === id) ?? chapters[0];
      const top = target.at * scrollMax();
      if (behavior !== "smooth") {
        window.scrollTo({ top, behavior: "auto" });
        return;
      }
      const start = window.scrollY;
      const delta = top - start;
      if (Math.abs(delta) < 1) {
        window.scrollTo({ top, behavior: "auto" });
        return;
      }
      let expected = start;
      const stopForUser = () => {
        if (scrollToken !== token) return;
        scrollToken += 1;
        lockRef.current = null;
        detachInterrupt();
        interruptJump = () => {};
        syncHash(chapterFor(readProgress()).id);
      };
      interruptJump = stopForUser;
      const onKey = (event) => {
        if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
          stopForUser();
        }
      };
      window.addEventListener("keydown", onKey);
      detachInterrupt = () => {
        window.removeEventListener("keydown", onKey);
        detachInterrupt = () => {};
      };
      const startTime = performance.now();
      const duration = Math.min(900, 280 + Math.abs(delta) * 0.12);
      const step = (now) => {
        if (token !== scrollToken) return;
        const coasting = now - lastWheelAt < SAME_GESTURE_MS || now - lastTouchAt < SAME_GESTURE_MS;
        if (!coasting && Math.abs(window.scrollY - expected) > 1) {
          stopForUser();
          return;
        }
        const t = Math.min(1, (now - startTime) / duration);
        const eased = t * t * (3 - 2 * t);
        window.scrollTo(0, start + delta * eased);
        expected = window.scrollY;
        if (t < 1) requestAnimationFrame(step);
        else {
          detachInterrupt();
          interruptJump = () => {};
        }
      };
      requestAnimationFrame(step);
    };

    const onPop = () => {
      lockRef.current = null;
      jumpTo(idFromHash(), "auto");
    };

    const starting = idFromHash();
    lockRef.current = { id: starting, distance: Infinity };
    jumpTo(starting, "auto");
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("popstate", onPop);
    window.addEventListener("wheel", noteWheel, { passive: true });
    window.addEventListener("touchmove", noteTouch, { passive: true });

    const onClick = (event) => {
      const link = event.target.closest("a[href^='#']");
      if (!link || modifiedClick(event)) return;
      const id = link.getAttribute("href").slice(1);
      if (!chapters.some((item) => item.id === id)) return;
      event.preventDefault();
      const target = chapters.find((item) => item.id === id);
      const distance = Math.abs(readProgress() - target.at);
      if (distance < 0.02) {
        lockRef.current = { id, distance: Infinity };
        syncHash(id);
        jumpTo(id, "auto");
        onScroll();
        return;
      }
      lockRef.current = { id, distance: Infinity };
      const desired = hashFor(id);
      if (window.location.hash !== desired) {
        const url = desired || `${window.location.pathname}${window.location.search}`;
        window.history.pushState(null, "", url);
      }
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      jumpTo(id, reduce ? "auto" : "smooth");
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      scrollToken += 1;
      detachInterrupt();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("wheel", noteWheel);
      window.removeEventListener("touchmove", noteTouch);
      document.removeEventListener("click", onClick);
      scene?.dispose();
      scene = null;
    };
  }, []);

  const project = projectFor(chapter);
  const slot = project ? "project" : chapter.id;

  return (
    <div
      className="scene-root"
      data-mode="scene"
      data-chapter={chapter.id}
      data-progress={progress.toFixed(3)}
    >
      <canvas ref={canvasRef} className="scene" aria-hidden="true" />
      <div className="overlay">
        <TopNav chapter={chapter} />
        <main className="stage" data-slot={slot}>
          {chapter.id === "opening" && <Opening />}
          {project && <ProjectCopy project={project} />}
          {chapter.id === "index" && <IndexList />}
          {chapter.id === "note" && <Note />}
        </main>
        <Progress chapter={chapter} progress={progress} />
      </div>
      <div className="runway" aria-hidden="true" />
    </div>
  );
}

function DocumentPage() {
  const [chapter, setChapter] = useState(chapters[0]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = document.getElementById(idFromHash());
    node?.scrollIntoView({ block: "start", behavior: "auto" });
    const measure = () => {
      setProgress(readProgress());
      const next = chapterInView();
      setChapter((prev) => (prev.id === next.id ? prev : next));
      syncHash(next.id);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <div
      className="page-root"
      data-mode="page"
      data-chapter={chapter.id}
      data-progress={progress.toFixed(3)}
    >
      <TopNav chapter={chapter} />
      <main>
        <section id="opening" className="sheet hero">
          <Opening />
        </section>
        {projects.map((project) => (
          <section id={project.id} key={project.id} className="sheet project-sheet">
            <Plate kind={project.panel} />
            <ProjectCopy project={project} />
          </section>
        ))}
        <section id="index" className="sheet">
          <IndexList />
        </section>
        <section id="note" className="sheet">
          <Note />
        </section>
      </main>
      <Progress chapter={chapter} progress={progress} />
    </div>
  );
}

export default function App() {
  const sceneMode = useSceneMode();
  const [lost, setLost] = useState(false);
  if (sceneMode && !lost) return <ScenePage onLost={() => setLost(true)} />;
  return <DocumentPage />;
}
