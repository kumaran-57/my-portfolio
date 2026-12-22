export function ninjaCoverageThreshold(words: number) {
  // A sparse screen needs 70%; a dense one needs 50%.
  return 0.7 - Math.min(1, Math.max(0, (words - 45) / 75)) * 0.2;
}

interface VisibleWord {
  node: Text;
  rect: DOMRect;
  cut: boolean;
}

function overlaps(a: DOMRect, b: DOMRect) {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

export function captureSliceCoverage(root: HTMLElement) {
  const viewport = new DOMRect(0, 0, window.innerWidth, window.innerHeight);
  const words: VisibleWord[] = [];
  const range = document.createRange();
  if (typeof range.getClientRects !== "function") return words;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let current = walker.nextNode(); current; current = walker.nextNode()) {
    const node = current as Text;
    const parent = node.parentElement;
    if (!parent || !node.data.trim() || parent.closest("[aria-hidden='true'], [hidden], .sr-only, [data-no-slice], script, style, details:not([open]) .journey-reveal")) continue;
    if (!overlaps(parent.getBoundingClientRect(), viewport)) continue;
    for (const match of node.data.matchAll(/\S+/gu)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const rect = [...range.getClientRects()].find((box) => box.width > 0 && box.height > 0 && overlaps(box, viewport));
      if (rect) words.push({ node, rect, cut: false });
    }
  }
  return words;
}

export function countSliceCoverage(words: VisibleWord[], target: HTMLElement, bounds: DOMRect) {
  for (const word of words) {
    if (!word.cut && target.contains(word.node) && overlaps(word.rect, bounds)) word.cut = true;
  }
  return words.length > 0 && words.filter((word) => word.cut).length >= Math.ceil(words.length * ninjaCoverageThreshold(words.length));
}
