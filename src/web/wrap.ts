/**
 * Breaks text into lines no wider than maxWidth, filling each line greedily
 * word by word. A word wider than maxWidth is never split or squeezed; it gets
 * a line of its own and overflows, so the wording is what to change.
 *
 * @param measure - Pixel width of a line, usually `ctx.measureText(line).width`
 *   with the font already set.
 */
export function wrap(
  text: string,
  maxWidth: number,
  measure: (line: string) => number,
): string[] {
  const lines: string[] = [];
  let line = "";

  for (const word of text.split(" ")) {
    if (!word) {
      continue;
    }

    const candidate = line ? `${line} ${word}` : word;

    if (line && measure(candidate) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
}
