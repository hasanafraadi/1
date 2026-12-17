import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { person, projectPath, projects } from "../data";
import { TitlePicker } from "./TitlePicker";
import { TitleRing } from "./TitleRing";

function useNarrow(query = "(max-width: 760px)") {
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const apply = () => setNarrow(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [query]);
  return narrow;
}

export function Nav() {
  return (
    <header className="nav">
      <a className="brand" href="#work">
        {person.name}
      </a>
      <nav className="nav-links" aria-label="Page">
        <a href="#work">Work</a>
        <a href="#note">Note</a>
        <a href="#contact">Contact</a>
      </nav>
    </header>
  );
}

export function Portfolio() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const narrow = useNarrow();
  const found = projects.findIndex((project) => project.slug === slug);
  const unknown = Boolean(slug) && found === -1;
  const index = found === -1 ? 0 : found;
  const project = projects[index];

  useEffect(() => {
    if (!slug && project && !unknown) {
      navigate(projectPath(project.slug), { replace: true });
    }
  }, [navigate, project, slug, unknown]);

  useEffect(() => {
    if (unknown || !project) {
      document.title = person.name;
      return;
    }
    document.title = `${project.title} — ${person.name}`;
  }, [project, unknown]);

  const select = (next: number) => {
    const chosen = projects[next];
    if (!chosen || chosen.slug === slug) return;
    navigate(projectPath(chosen.slug));
  };

  return (
    <>
      <a className="skip" href="#work">
        Skip to work
      </a>
      <Nav />
      <main>
        <section id="work" className="hero">
          <div className="dial">
            {narrow ? (
              <TitlePicker projects={projects} index={index} onChange={select} />
            ) : (
              <TitleRing projects={projects} index={index} onChange={select} />
            )}
            <p id="ring-help" className="hint">
              {narrow ? "Drag or tap a title." : "Scroll or drag to turn."}
            </p>
          </div>
          <article className="reading" aria-live="polite" data-project={unknown ? "" : project.slug}>
            {unknown ? (
              <>
                <h1>Not on the ring</h1>
                <p className="summary">That address does not match a work. The three that do:</p>
                <ul className="missing-links">
                  {projects.map((item) => (
                    <li key={item.slug}>
                      <Link to={projectPath(item.slug)}>{projectPath(item.slug)}</Link>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <>
                <h1>{project.title}</h1>
                <p className="meta">
                  <time dateTime={project.year}>{project.year}</time>
                  <span aria-hidden="true"> · </span>
                  {project.role}
                </p>
                <p className="summary">{project.summary}</p>
                <Link className="work-url" to={projectPath(project.slug)}>
                  {projectPath(project.slug)}
                </Link>
              </>
            )}
          </article>
        </section>
        <section id="note" className="prose note">
          <h2 className="section-label">Note</h2>
          {person.note.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </section>
        <section id="contact" className="prose contact">
          <h2 className="section-label">Write</h2>
          <a className="mail" href={`mailto:${person.email}`}>
            {person.email}
          </a>
          <p className="elsewhere">
            <a href={person.github}>{person.githubLabel}</a>
          </p>
        </section>
      </main>
    </>
  );
}

export function NotFound() {
  return (
    <>
      <Nav />
      <main className="prose">
        <h1>Not on the ring</h1>
        <p className="summary">This page is not part of the portfolio.</p>
        <p>
          <Link className="work-url" to="/">
            Back to the work
          </Link>
        </p>
      </main>
    </>
  );
}
