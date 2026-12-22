export interface TextRun {
  text: string;
  rect: DOMRect;
  style: CSSStyleDeclaration;
}

const excludedText = "svg, [hidden], [inert], .sr-only";

export function measureTextRuns(element: HTMLElement): TextRun[] {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const hidden = node.parentElement?.closest("[aria-hidden='true']");
      return node.textContent?.trim() && !node.parentElement?.closest(excludedText) &&
        !(hidden && element.contains(hidden))
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });
  const range = document.createRange();
  const runs: TextRun[] = [];

  for (let current = walker.nextNode(); current; current = walker.nextNode()) {
    const node = current as Text;
    const parent = node.parentElement;
    if (!parent) continue;
    const style = getComputedStyle(parent);
    if (style.visibility !== "visible") continue;

    const start = node.data.search(/\S/);
    const end = node.data.trimEnd().length;
    range.setStart(node, start);
    range.setEnd(node, end);
    const rects = range.getClientRects();
    if (rects.length === 1) {
      const rect = rects[0]!;
      if (rect.width > 0 && rect.height > 0) {
        runs.push({ text: node.data.slice(start, end).replace(/\s+/g, " "), rect, style });
      }
      continue;
    }

    // An inline text node may wrap. Measure contiguous words on each visual line.
    let lineStart = start;
    let lineEnd = start;
    let lineTop: number | undefined;
    function addLine() {
      if (lineEnd <= lineStart) return;
      range.setStart(node, lineStart);
      range.setEnd(node, lineEnd);
      const rect = range.getBoundingClientRect();
      runs.push({ text: node.data.slice(lineStart, lineEnd).replace(/\s+/g, " "), rect, style });
    }

    for (const match of node.data.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const word = range.getBoundingClientRect();
      if (!word.width) continue;
      if (lineTop === undefined || Math.abs(word.top - lineTop) > 2) {
        addLine();
        lineStart = match.index;
        lineTop = word.top;
      }
      lineEnd = match.index + match[0].length;
    }
    addLine();
  }

  return runs;
}
