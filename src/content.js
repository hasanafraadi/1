// Placeholder copy. Hasan Afradi's sentence, projects, and bio are fictional
// stand-ins for this page, not a record of real work.

export const profile = {
  name: "Hasan Afradi",
  sentence:
    "Hasan Afradi designs and codes quiet tools for the night ferry between two towns that are not on any map.",
  bio: [
    "Hasan Afradi keeps a small practice in a coastal town.",
    "He takes a tool from the first sketch through the code that ships, and he stops when a person can use it at night without help.",
    "Before this practice, he set type for a press that printed tide tables.",
  ],
};

export const projects = [
  {
    id: "night-ferry-board",
    number: "01",
    title: "Night Ferry Board",
    year: "2024",
    discipline: "Interface",
    panel: "ferry",
    problem: "After dark, riders could not tell which boat was next.",
    role: "Designed the board and wrote the front end that runs it.",
    result: "One departure stayed on the glass until the boat had gone.",
  },
  {
    id: "kiln-ledger",
    number: "02",
    title: "Kiln Ledger",
    year: "2025",
    discipline: "Records",
    panel: "kiln",
    problem: "Glaze recipes were rewritten from memory after every firing.",
    role: "Shaped the log and the screen that keeps a firing.",
    result: "Each temperature curve stayed next to the recipe that made it.",
  },
  {
    id: "lane-prices",
    number: "03",
    title: "Lane Prices",
    year: "2025",
    discipline: "Product",
    panel: "lane",
    problem: "Stall prices were recopied each morning and still misread from the lane.",
    role: "Designed one card the whole stall could share.",
    result: "The price could be read before a buyer reached the table.",
  },
];

export const chapters = [
  { id: "opening", label: "Opening", start: 0, at: 0.04 },
  {
    id: "night-ferry-board",
    label: "Night Ferry Board",
    start: 0.12,
    at: 0.28,
    projectId: "night-ferry-board",
  },
  {
    id: "kiln-ledger",
    label: "Kiln Ledger",
    start: 0.36,
    at: 0.52,
    projectId: "kiln-ledger",
  },
  {
    id: "lane-prices",
    label: "Lane Prices",
    start: 0.6,
    at: 0.75,
    projectId: "lane-prices",
  },
  { id: "index", label: "Index", start: 0.82, at: 0.91 },
  { id: "note", label: "Note", start: 0.955, at: 0.99 },
];

export const nav = [
  { id: "opening", label: "Opening" },
  { id: "night-ferry-board", label: "Work" },
  { id: "index", label: "Index" },
  { id: "note", label: "Note" },
];

export function chapterFor(progress) {
  let current = chapters[0];
  for (const chapter of chapters) {
    if (progress + 0.0001 >= chapter.start) current = chapter;
  }
  return current;
}

export function projectFor(chapter) {
  if (!chapter?.projectId) return null;
  return projects.find((project) => project.id === chapter.projectId) ?? null;
}
