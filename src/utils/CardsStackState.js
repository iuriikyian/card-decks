import { hashCode } from "./HashCode";

export default class CardsStackState {
  constructor(selectedSet, reviewMode) {
    this.reviewMode = reviewMode || "front";
    if (!selectedSet) {
      this.selectedSet = Set();
    } else {
      this.selectedSet = selectedSet;
    }
  }
  toJSON() {
    return JSON.stringify({
      selected: [...this.selectedSet],
      reviewMode: this.reviewMode,
    });
  }
  clone(resetSelection = false) {
    const res = CardsStackState.fromJSON(this.toJSON());
    if (resetSelection) {
      res.selectedSet = new Set();
    }
    return res;
  }

  selected(cardSides) {
    const hashValue = this._sides2hash(cardSides);
    return this.selectedSet.has(hashValue);
  }
  setSelected(cardSides, isSelected) {
    const hashValue = this._sides2hash(cardSides);
    if (isSelected) {
      this.selectedSet.add(hashValue);
    } else {
      this.selectedState.delete(hashValue);
    }
  }
  _sides2hash(cardSides) {
    return hashCode([...cardSides[0], ...cardSides[1]].join(""));
  }
}

CardsStackState.fromJSON = function (data) {
  let jsonData;
  try {
    jsonData = JSON.parse(data);
  } catch (err) {
    console.error(err);
  }
  return new CardsStackState(new Set(jsonData.selected), jsonData.reviewMode);
};
