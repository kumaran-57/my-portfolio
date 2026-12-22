export interface SlicePoint {
  x: number;
  y: number;
}

export const sliceRectangle: SlicePoint[] = [
  { x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 },
];

export function splitSlice(piece: SlicePoint[], x: number, y: number, dx: number, dy: number) {
  const distance = (point: SlicePoint) => (point.x - x) * -dy + (point.y - y) * dx;
  return [-1, 1].map((side) => {
    const vertices: SlicePoint[] = [];
    piece.forEach((point, index) => {
      const next = piece[(index + 1) % piece.length]!;
      const from = distance(point) * side;
      const to = distance(next) * side;
      if (from >= 0) vertices.push(point);
      if ((from < 0 && to > 0) || (from > 0 && to < 0)) {
        const t = from / (from - to);
        vertices.push({ x: point.x + t * (next.x - point.x), y: point.y + t * (next.y - point.y) });
      }
    });
    return vertices.length >= 3 ? vertices : [];
  });
}

export function sliceClip(vertices: SlicePoint[]) {
  return vertices.length >= 3
    ? `polygon(${vertices.map(({ x, y }) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")})`
    : "";
}

export function slicePolygons(x: number, y: number, dx: number, dy: number) {
  return splitSlice(sliceRectangle, x, y, dx, dy).map(sliceClip);
}
