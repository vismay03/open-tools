const LOREM_WORDS = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "in",
  "reprehenderit",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "fugiat",
  "nulla",
  "pariatur",
];

const FIRST_NAMES = ["Ada", "Grace", "Alan", "Linus", "Margaret", "Ken", "Barbara", "Tim"];
const LAST_NAMES = ["Lovelace", "Hopper", "Turing", "Torvalds", "Hamilton", "Thompson", "Liskov", "Berners"];
const ROLES = ["Engineer", "Designer", "Product", "Security", "DevOps", "Research"];

function pickRandom<T>(items: T[]): T {
  const index = Math.floor(Math.random() * items.length);
  return items[index]!;
}

export function generateLorem(
  unit: "paragraphs" | "sentences" | "words",
  count: number
): string {
  const safeCount = Math.min(Math.max(1, count), 50);

  const makeSentence = (wordCount: number) => {
    const words = Array.from({ length: wordCount }, () => pickRandom(LOREM_WORDS));
    words[0] = words[0]!.charAt(0).toUpperCase() + words[0]!.slice(1);
    return `${words.join(" ")}.`;
  };

  if (unit === "words") {
    return Array.from({ length: safeCount }, () => pickRandom(LOREM_WORDS)).join(
      " "
    );
  }

  if (unit === "sentences") {
    return Array.from({ length: safeCount }, () => makeSentence(10)).join(" ");
  }

  return Array.from({ length: safeCount }, () =>
    Array.from({ length: 4 }, () => makeSentence(11)).join(" ")
  ).join("\n\n");
}

export interface MockUserRecord {
  id: number;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

export function generateMockDataset(
  count: number,
  format: "json" | "csv"
): string {
  const safeCount = Math.min(Math.max(1, count), 50);
  const rows: MockUserRecord[] = Array.from({ length: safeCount }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length]!;
    const last = LAST_NAMES[(i * 3 + 1) % LAST_NAMES.length]!;
    const role = ROLES[(i * 5) % ROLES.length]!;
    return {
      id: i + 1,
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.dev`,
      role,
      active: i % 4 !== 3,
    };
  });

  if (format === "json") {
    return JSON.stringify(rows, null, 2);
  }

  const header = "id,name,email,role,active";
  const body = rows.map(
    (r) => `${r.id},"${r.name}",${r.email},${r.role},${r.active}`
  );
  return [header, ...body].join("\n");
}
