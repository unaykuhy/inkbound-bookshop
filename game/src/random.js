// Small deterministic noise for painted grain; no scene ever depends on wall-clock time.
export function createRandom(seed = 1) {
  // A nonzero seed also makes the unseeded title stable for screenshots and reloads.
  let value = (Number(seed) || 1) >>> 0;
  return () => {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    return (value >>> 0) / 4294967296;
  };
}
