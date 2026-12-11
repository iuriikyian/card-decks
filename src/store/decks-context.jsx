import { createContext } from "react";

export const DecksContext = createContext({
  decksIndex: {},
  currentDeck: null,
  currentDeckState: null,
  reloadDecksIndex: () => {},
  selectCurrentDeck: (/*deckId*/) => {},
  shuffleCurrentDeckCards: () => {},
  createDeck: (/*deck */) => {},
  deleteDeck: (/*deckId*/) => {},
  getBackupData: () => {},
  restoreBackup: (/*data*/) => {},
  saveCurrentDeckState: () => {},
  toggleCardSelection: (/*cardSides*/) => {},
  selectDeckReviewMode: (/*mode*/) => {},
  moveSelectedCards: (/*targetDeckId*/) => {},
});
