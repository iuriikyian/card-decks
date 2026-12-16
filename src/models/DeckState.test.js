import { describe, expect, test } from "vitest";
import DeckState from "./DeckState";

describe("DeckState", () => {
  test("default state creation", () => {
    const state = new DeckState();
    expect(state.reviewMode).toEqual("front");
    expect(state.getSelectedCount()).toEqual(0);
  });
  test("state with selection creation", () => {
    const state = new DeckState(new Set(["a", "b"]));
    expect(state.reviewMode).toEqual("front");
    expect(state.getSelectedCount()).toEqual(2);
  });
  test("state with selection and mode creation", () => {
    const state = new DeckState(new Set(["a", "b"]), "back");
    expect(state.reviewMode).toEqual("back");
    expect(state.getSelectedCount()).toEqual(2);
  });
  test("clone", () => {
    const state0 = new DeckState(new Set([1, 2, 3]), "back");
    const state1 = state0.clone();
    expect(state1.reviewMode).toEqual("back");
    expect(state1.getSelectedCount()).toEqual(3);
  });
  test("card selection", () => {
    const card0 = [["a", "b"], ["c"]];
    const card1 = [["a"], ["c"]];
    const state = new DeckState();
    expect(state.isSelected(card0)).toBeFalsy();
    expect(state.isSelected(card1)).toBeFalsy();
    state.setSelected(card0, true);
    expect(state.getSelectedCount()).toEqual(1);
    expect(state.isSelected(card0)).toBeTruthy();
    expect(state.isSelected(card1)).toBeFalsy();
  });
  test("card deselection", () => {
    const card0 = [["a", "b"], ["c"]];
    const card1 = [["a"], ["c"]];
    const state = new DeckState();
    state.setSelected(card0, true);
    state.setSelected(card1, true);
    expect(state.getSelectedCount()).toEqual(2);
    state.setSelected(card1, false);
    expect(state.isSelected(card0)).toBeTruthy();
    expect(state.isSelected(card1)).toBeFalsy();
    expect(state.getSelectedCount()).toEqual(1);
  });
  test("toJSON", () => {
    const state = new DeckState(new Set(["a", "b"]), "back");
    const jsonState = state.toJSON();
    const jsonData = JSON.parse(jsonState);
    expect(jsonData["selected"]).toHaveLength(2);
    expect(jsonData["reviewMode"]).toEqual("back");
  });
  test("fromJSON", () => {
    const jsonData = JSON.stringify({
      selected: [1, 2, 3],
      reviewMode: "mixed",
    });
    const state = DeckState.fromJSON(jsonData);
    expect(state.getSelectedCount()).toEqual(3);
    expect(state.reviewMode).toEqual("mixed");
  });
  test("selectAll", () => {
    const card0 = [["a"], ["b"]];
    const card1 = [["c"], ["d"]];
    const state = new DeckState();
    expect(state.getSelectedCount()).toEqual(0);
    state.selectAll([card0, card1]);
    expect(state.getSelectedCount()).toEqual(2);
  });
  test("invertSelection", () => {
    const card0 = [["a"], ["b"]];
    const card1 = [["c"], ["d"]];
    const state = new DeckState();
    expect(state.getSelectedCount()).toEqual(0);
    state.setSelected(card0, true);
    expect(state.isSelected(card0)).toBeTruthy();
    expect(state.isSelected(card1)).toBeFalsy();
    state.invertSelection([card0, card1]);
    expect(state.isSelected(card0)).toBeFalsy();
    expect(state.isSelected(card1)).toBeTruthy();
  });
  test("setSelectedCards", () => {
    const card0 = [["a"], ["b"]];
    const card1 = [["c"], ["d"]];
    const state = new DeckState();
    expect(state.getSelectedCount()).toEqual(0);
    state.setSelectedCards([card0, card1], true);
    expect(state.getSelectedCount()).toEqual(2);
    expect(state.isSelected(card0)).toBeTruthy();
    expect(state.isSelected(card1)).toBeTruthy();
  });
  test("getSelectedCards", () => {
    const card0 = [["a"], ["b"]];
    const card1 = [["c"], ["d"]];
    const state = new DeckState();
    state.setSelected(card0, true);
    const selectedCards = state.getSelectCards([card0, card1]);
    expect(selectedCards).toHaveLength(1);
    expect(selectedCards[0][0][0]).toEqual(card0[0][0]);
  });
  test("getNotSelectedCards", () => {
    const card0 = [["a"], ["b"]];
    const card1 = [["c"], ["d"]];
    const state = new DeckState();
    state.setSelected(card0, true);
    const notSelectedCards = state.getNotSelectCards([card0, card1]);
    expect(notSelectedCards).toHaveLength(1);
    expect(notSelectedCards[0][0][0]).toEqual(card1[0][0]);
  });
});
