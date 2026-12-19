import { cardSides2hash } from "../utils/HashCode";
import { create_uuid } from "../utils/uuid";

const CARD_SEPARATOR = "==";
const SIDE_SEPARATOR = "--";
const ID_PREFIX = "id:";

export default class Deck {
  constructor(id, name, cards) {
    this.id = id;
    this.name = name;
    this.cards = cards;
  }
  toText(withId = true) {
    let lines = [this.name];
    if (withId) {
      lines.push(`${ID_PREFIX}${this.id}`);
    }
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
  clone() {
    return new Deck(this.id, this.name, this.cards);
  }
  shuffleCards() {
    const result = [...this.cards]; // copy, so the original isn't changed

    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1)); // 0 <= j <= i
      [result[i], result[j]] = [result[j], result[i]]; // swap
    }

    this.cards = result;
    return this;
  }
  hasCard(cardSides) {
    // check if the card is already in the deck
    const hash = cardSides2hash(cardSides);
    return this.cards.some((cardSides) => cardSides2hash(cardSides) === hash);
  }
}

Deck.fromText = function (text) {
  const cards = [];
  let name = "";
  let id;
  let side0 = [];
  let side1 = [];
  let state = "01-start";
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (state === "01-start") {
      if (line.startsWith(CARD_SEPARATOR)) {
        state = "02-side-0";
      } else if (line.startsWith(ID_PREFIX)) {
        id = line.substr(ID_PREFIX.length);
      } else {
        name = line;
      }
    } else if (state === "02-side-0") {
      if (line.startsWith(SIDE_SEPARATOR)) {
        state = "03-side-1";
      } else if (line) {
        side0.push(line);
      }
    } else if (state === "03-side-1") {
      if (line.startsWith(CARD_SEPARATOR)) {
        if (side0.length > 0 || side1.length > 0) {
          cards.push([side0, side1]);
        }
        side0 = [];
        side1 = [];
        state = "02-side-0";
      } else if (line) {
        side1.push(line);
      }
    }
    // else { // for testing
    //   console.error("not known state:", state);
    //   break;
    // }
  }
  if (side0.length > 0 || side1.length > 0) {
    cards.push([side0, side1]);
  }
  if (!id) {
    id = create_uuid();
  }
  return new Deck(id, name, cards);
};
