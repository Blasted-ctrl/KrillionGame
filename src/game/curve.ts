// Where a score sits among everyone's. A guess until there is a server to count real digs.
const MIDDLE = 0.36;
const SPREAD = 0.17;

/** Height of the curve at a share of the top score, 1 at its peak. */
export const bell = (share: number) => Math.exp(-(((share - MIDDLE) / SPREAD) ** 2) / 2);

const area = (to: number) => {
  let sum = 0;
  for (let x = 0; x < to; x += 0.005) sum += bell(x);
  return sum;
};

/** Percent of digs a score beats, never quite none or all of them. */
export const beats = (share: number) => Math.min(99, Math.max(1, Math.round((area(share) / area(1)) * 100)));
