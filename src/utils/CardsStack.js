const CARD_SEPARATOR = "==";
const SIDE_SEPARATOR = "--";

export default class CardsStack {
  constructor(name, cards) {
    this.name = name;
    this.cards = cards;
  }
  toText() {
    let lines = [this.name];
    for (const cardSides of this.cards) {
      lines.push(CARD_SEPARATOR);
      for (let i = 0; i < cardSides.length; i++) {
        if (i > 0) {
          lines.push(SIDE_SEPARATOR);
        }
        lines = lines.concat(cardSides[i]);
      }
    }
    if (this.cards.length > 0) {
      lines.push(CARD_SEPARATOR);
    }
    return lines.join("\n");
  }
}

CardsStack.fromText = function (text) {
  const cards = [];
  let name = "";
  let side0 = [];
  let side1 = [];
  let state = "01-start";
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (state === "01-start") {
      if (line.startsWith("==")) {
        state = "02-side-0";
      } else {
        name = line;
      }
    } else if (state === "02-side-0") {
      if (line.startsWith("--")) {
        state = "03-side-1";
      } else {
        if (line) {
          side0.push(line);
        }
      }
    } else if (state === "03-side-1") {
      if (line.startsWith("==")) {
        if (side0.length > 0 || side1.length > 0) {
          cards.push([side0, side1]);
        }
        side0 = [];
        side1 = [];
        state = "02-side-0";
      } else {
        if (line) {
          side1.push(line);
        }
      }
    } else {
      console.error("not known state:", state);
      break;
    }
  }
  if (side0.length > 0 || side1.length > 0) {
    cards.push([side0, side1]);
  }
  return new CardsStack(name, cards);
};
