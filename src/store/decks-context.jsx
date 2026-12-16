import { createContext } from "react";

export const DecksContext = createContext({
  decksIndex: {},
  reloadDecksIndex: () => {},
  createDeck: (/*deck */) => {},
  deleteDeck: (/*deckId*/) => {},
  getBackupData: () => {},
  restoreBackup: (/*data*/) => {},
  moveSelectedCards: (/*sourceDeckId, targetDeckId*/) => {},
  getDeck: (/*deckId*/) => {},
  saveDeck: (/*deck*/) => {},
  getDeckState: (/*deckId*/) => {},
  saveDeckState: (/*deckId, deckState*/) => {},
  setDeckToImport: (/*deck*/) => {},
  deckToImport: {},
});
