export function hashCode(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return h; // 32-bit signed int
}

export function cardSides2hash(cardSides) {
  return hashCode([...cardSides[0], ...cardSides[1]].join(""));
}
