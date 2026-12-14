# Plan

Build order for [spec.md](spec.md). Visual design and motion stay at the end until they are decided.

1. Install the official Payload website template and use the admin as it is. Done.
2. Add the Projects collection and the site settings from the spec. Done.
3. Point the public pages at that content, still with the template’s look. Done for home, work, project, about, contact, and blog (`/blog`, with `/posts` redirects). Admin stays at `/admin`.
4. Add a theme slot so the second site can look different.
5. Apply the Figma frames when they exist.
6. Add GSAP and a 3D scene only after that motion is decided.

Steps 5 and 6 have no detail yet. Each site is a separate deploy of this repo, with its own database, file bucket, and theme name.
