# Spec

Two personal sites for a visual identity designer and a graphic designer. One codebase, deployed twice. Each site has its own database, its own uploads, and its own theme. The admin is the same.

## Stack

- Next.js and Payload, started from the official Payload website template.
- Postgres for content. An S3-compatible bucket for images and other files.
- The site is hosted by them, not on Cursor.
- GSAP may animate pages later. A 3D scene may exist later. Neither is specified yet.

## Admin

Editors use Payload’s own admin at `/admin`. They upload media, save drafts, preview, and publish. The admin screens are not redesigned.

A project has: title, year, summary, cover, gallery, body, featured, order, and draft or published.

A post has: title, date, cover, body, and draft or published.

Site settings hold: name, short bio, contact line, and a theme name.

The portfolio is the published projects. Featured projects, in their set order, are the ones the homepage may show.

## Public pages

Home, work, a project page, about, blog, a post page, and contact.

Work lists published projects. Blog lists published posts. About and contact read the site settings. The homepage may show the featured projects.

The template’s block builder is unused. Pages are fixed screens, not assembled from blocks.

## Open

- Names, copy, and real projects.
- Type, color, and layout for each theme.
- Whether the homepage has a 3D scene, and how the scroll behaves.
- The Figma frames.
- The host, the domain, and the file bucket.
