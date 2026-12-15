import { cardSides2hash } from "../utils/HashCode";

export default class DeckState {
  constructor(selectedSet, reviewMode) {
    this.reviewMode = reviewMode || "front";
    if (!selectedSet) {
      this.selectedSet = new Set();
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
    const res = DeckState.fromJSON(this.toJSON());
    if (resetSelection) {
      res.selectedSet = new Set();
    }
    return res;
  }

  selected(cardSides) {
    const hashValue = cardSides2hash(cardSides);
    return this.selectedSet.has(hashValue);
  }
  setSelected(cardSides, isSelected) {
    const hashValue = cardSides2hash(cardSides);
    if (isSelected) {
      this.selectedSet.add(hashValue);
    } else {
      this.selectedSet.delete(hashValue);
    }
  }
  getSelectedCount() {
    return this.selectedSet.size;
  }
}

DeckState.fromJSON = function (data) {
  let jsonData;
  try {
    jsonData = JSON.parse(data);
  } catch (err) {
    console.error(err);
  }
  return new DeckState(new Set(jsonData.selected), jsonData.reviewMode);
};
