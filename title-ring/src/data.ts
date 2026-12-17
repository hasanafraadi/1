// Placeholder identity and the three projects below are fictional.

export type Project = {
  slug: string;
  title: string;
  year: string;
  role: string;
  summary: string;
};

export const person = {
  name: "Hasan Afradi",
  email: "hello@hasanafradi.com",
  github: "https://github.com/hasanafraadi",
  githubLabel: "GitHub",
  note: [
    "I design interfaces, and the type that keeps them clear once the novelty has gone. I work with small teams from Tehran.",
    "The three pieces on this page are tools for ordinary days: reading a galley, checking a tide, and finishing a text with someone else.",
  ],
};

export const projects: Project[] = [
  {
    slug: "north-room",
    title: "North Room",
    year: "2025",
    role: "Interface",
    summary:
      "A reading room for a small press. Galleys stay where you left them, and a mark sits on the line you meant.",
  },
  {
    slug: "salt-line",
    title: "Salt Line",
    year: "2024",
    role: "Product",
    summary:
      "Tide tables for harbor pilots. One coast, one day, and the next useful hour kept within reach.",
  },
  {
    slug: "second-desk",
    title: "Second Desk",
    year: "2023",
    role: "Editorial system",
    summary:
      "A notebook shared by two editors. Notes live in the margin, then leave once the piece is finished.",
  },
];

export function projectPath(slug: string): string {
  return `/work/${slug}`;
}
