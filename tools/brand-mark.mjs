// RE:OTAKU cluster mark: rounded strokes, two rows (RE:O / TAKU), each letter slightly turned.
const L = {
  R: '<path d="M6 52V8h13a12.5 12.5 0 0 1 0 25H8M20 33l14 19"/>',
  E: '<path d="M33 7H7v45h27M7 29h21"/>',
  ":": '<path d="M6 19v.1M6 44v.1" stroke-width="20"/>',
  O: '<ellipse cx="22" cy="30" rx="16" ry="22"/>',
  T: '<path d="M3 8h36M21 8v44"/>',
  A: '<path d="M4 52 21 7l17 45M11 38h20"/>',
  K: '<path d="M7 7v45M35 7 11 30l25 22"/>',
  U: '<path d="M5 7v27a16 16 0 0 0 32 0V7"/>',
};
const place = [["R", 14, 14, -10], ["E", 68, 4, -4], [":", 121, 8, 3], ["O", 138, 12, 9],
  ["T", 4, 82, -6], ["A", 58, 76, -2], ["K", 114, 77, 4], ["U", 166, 84, 8]];
export const brandMark = `<svg class="brand-mark" viewBox="-12 -10 232 162" role="img" aria-label="RE:OTAKU" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${place.map(([c, x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r} 21 30)">${L[c]}</g>`).join("")}</svg>`;
