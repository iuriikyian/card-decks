import { describe, expect, test } from "vitest";
import Deck from "./Deck";

describe("Deck", () => {
  test("empty state", () => {
    const deck = new Deck("id", "name", []);
    expect(deck.id).toEqual("id");
    expect(deck.name).toEqual("name");
    expect(deck.cards).toHaveLength(0);
  });
  test("clone", () => {
    const deck1 = new Deck("id", "name", [[["a"], ["b"]]]);
    const deck2 = deck1.clone();

    expect(deck2.id).toEqual("id");
    expect(deck2.name).toEqual("name");
    expect(deck2.cards).toHaveLength(1);
    // test cards cloning
    const card0 = deck2.cards[0];
    expect(card0[0]).toEqual(["a"]);
    expect(card0[1]).toEqual(["b"]);
  });
  test("card presense", () => {
    const card0 = [["a", "b"], ["c"]];
    const card1 = [["a"], ["c"]];
    const deck = new Deck("id", "name", [card0]);
    expect(deck.hasCard(card0)).toBeTruthy();
    expect(deck.hasCard(card1)).toBeFalsy();
  });
  test("toText wihout id", () => {
    const card0 = [["a", "b"], ["c"]];
    const card1 = [["a"], ["c"]];
    const deck = new Deck("id", "name", [card0, card1]);
    const text = deck.toText(false);
    const EXPECTED_TEXT = [
      "name",
      "==",
      "a",
      "b",
      "--",
      "c",
      "==",
      "a",
      "--",
      "c",
      "==",
    ].join("\n");
    expect(text).toEqual(EXPECTED_TEXT);
  });
  test("toText wiht id", () => {
    const card0 = [["a", "b"], ["c"]];
    const card1 = [["a"], ["c"]];
    const deck = new Deck("id", "name", [card0, card1]);
    const text = deck.toText(true);
    const EXPECTED_TEXT = [
      "name",
      "id:id",
      "==",
      "a",
      "b",
      "--",
      "c",
      "==",
      "a",
      "--",
      "c",
      "==",
    ].join("\n");
    expect(text).toEqual(EXPECTED_TEXT);
  });
  test("fromText with id", () => {
    const TEXT = [
      "name",
      "id:id-2",
      "==",
      "a",
      "b",
      "--",
      "c",
      "==",
      "a",
      "--",
      "c",
      "==",
    ].join("\n");
    const deck = Deck.fromText(TEXT);
    expect(deck.name).toEqual("name");
    expect(deck.id).toEqual("id-2");
    expect(deck.cards).toHaveLength(2);
    expect(deck.cards[0][0]).toHaveLength(2);
    expect(deck.cards[0][1]).toHaveLength(1);
  });
  test("fromText without id", () => {
    const TEXT = [
      "name",
      "==",
      "a",
      "b",
      "--",
      "c",
      "==",
      "a",
      "--",
      "c",
      "==",
    ].join("\n");
    const deck = Deck.fromText(TEXT);
    expect(deck.name).toEqual("name");
    expect(deck.id).toHaveLength(36); // UUID
    expect(deck.cards).toHaveLength(2);
    expect(deck.cards[0][0]).toHaveLength(2);
    expect(deck.cards[0][1]).toHaveLength(1);
  });
  test("shuffleCards", () => {
    const card0 = [["a0"], ["b0"]];
    const card1 = [["a1"], ["b1"]];
    const deck = new Deck("id", "name", [card0, card1]);
    let orderChanged = false;
    for (let i = 0; i < 5; i++) {
      deck.shuffleCards();
      if (deck.cards[0][0][0] !== "a0") {
        orderChanged = true;
      }
    }
    expect(orderChanged).toBeTruthy();
  });
});
