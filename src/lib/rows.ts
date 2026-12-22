/** The width-to-height shape each full row aims for. */
const TARGET = 3.2;
const PANORAMA = 2.2;

/**
 * Splits photos into rows that line up without cropping.
 * Panoramas come first, so each can have a row of its own.
 */
export function toRows<T>(photos: T[], ratioOf: (photo: T) => number) {
  const all = photos.map((item) => ({ item, ratio: ratioOf(item) }));
  const items = [...all.filter((p) => p.ratio >= PANORAMA), ...all.filter((p) => p.ratio < PANORAMA)];

  // best[n] is the best way to arrange the first n photos.
  const best: { cost: number; from: number }[] = [{ cost: 0, from: 0 }];
  for (let end = 1; end <= items.length; end++) {
    best[end] = { cost: Infinity, from: 0 };
    let total = 0;
    for (let from = end - 1; from >= 0; from--) {
      total += items[from].ratio;
      const cost = best[from].cost + Math.log(total / TARGET) ** 2;
      if (cost < best[end].cost) best[end] = { cost, from };
    }
  }

  const rows: { items: typeof items; total: number }[] = [];
  for (let end = items.length; end > 0; end = best[end].from) {
    const row = items.slice(best[end].from, end);
    rows.unshift({ items: row, total: row.reduce((sum, { ratio }) => sum + ratio, 0) });
  }
  return rows;
}
