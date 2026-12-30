/** First paragraph, used where only a short description fits. */
export function summary(description: string): string {
  return description.split(/\n\s*\n/)[0].trim();
}

export type DescriptionBlock =
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "text"; text: string };

/** Lines starting with "- " become bullets and short lines ending in ":" become headings. */
export function parseDescription(description: string): DescriptionBlock[] {
  const blocks: DescriptionBlock[] = [];
  for (const raw of description.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const last = blocks[blocks.length - 1];
    if (line.startsWith("- ")) {
      if (last?.type === "list") last.items.push(line.slice(2));
      else blocks.push({ type: "list", items: [line.slice(2)] });
    } else if (line.endsWith(":") && line.length < 60) {
      blocks.push({ type: "heading", text: line.slice(0, -1) });
    } else {
      blocks.push({ type: "text", text: line });
    }
  }
  return blocks;
}
