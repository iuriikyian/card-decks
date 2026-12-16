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

  isSelected(cardSides) {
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
  setSelectedCards(cards, isSelected) {
    cards.forEach((cardSides) => this.setSelected(cardSides, isSelected));
  }
  getSelectedCount() {
    return this.selectedSet.size;
  }
  selectAll(cards) {
    this.selectedSet = new Set();
    cards.forEach((cardSides) => {
      const hashValue = cardSides2hash(cardSides);
      this.selectedSet.add(hashValue);
    });
    return this;
  }
  invertSelection(allCards) {
    const newSelectedSet = new Set();
    allCards.forEach((cardSides) => {
      const hashValue = cardSides2hash(cardSides);
      if (!this.selectedSet.has(hashValue)) {
        newSelectedSet.add(hashValue);
      }
    });
    this.selectedSet = newSelectedSet;
    return this;
  }
  getSelectCards(allCards) {
    return allCards.filter((cardSides) => this.isSelected(cardSides));
  }
  getNotSelectCards(allCards) {
    return allCards.filter((cardSides) => !this.isSelected(cardSides));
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
