import { beforeEach, expect, test } from "vitest";
import Deck from "../models/Deck";
import DecksStorage from "./DecksStorage";

beforeEach(() => localStorage.clear());

test("backup keeps card lines that start with bold markdown", () => {
  const decks = [
    new Deck("a", "first", [[["**Haus** n", "x"], ["**house**"]]]),
    new Deck("b", "second", [[["two"], ["zwei"]]]),
  ];
  const storage = new DecksStorage("t");
  decks.forEach((deck) => storage.save(deck));
  const backup = storage.get_backup();

  localStorage.clear();
  const restored = new DecksStorage("t");
  restored.restore_backup(backup);
  expect(Object.keys(restored.get_index())).toEqual(["a", "b"]);
  decks.forEach((deck) => expect(restored.load(deck.id)).toEqual(deck));
});
