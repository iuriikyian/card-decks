import { useState } from "react";
import DecksStorage from "../storage/DecksStorage";
import { DecksContext } from "./decks-context";
import Deck from "../utils/Deck";

const storage = new DecksStorage("cdecks", localStorage);

export function DecksContextProvider({ children }) {
  const [decksIndex, setDecksIndex] = useState(null);
  const [currentDeck, setCurrentDeck] = useState(null);
  const [currentDeckState, setCurrentDeckState] = useState(null);

  function reloadDecksIndex() {
    setDecksIndex(storage.load_index());
  }

  if (!decksIndex) {
    // initialization
    reloadDecksIndex();
  }

  function selectCurrentDeck(deckId) {
    let deck = null;
    let deckState = null;
    if (deckId) {
      deck = storage.load(deckId);
      deckState = storage.load_state(deckId);
    }
    setCurrentDeck(deck);
    setCurrentDeckState(deckState);
  }

  function shuffleCurrentDeckCards() {
    setCurrentDeck((prev) => prev.clone().shuffleCards());
  }

  function createDeck(deck) {
    storage.save(deck, 0);
    reloadDecksIndex();
  }

  function saveDeck(deck) {
    const deckState = storage.load_state(deck.id);
    storage.save(deck, deckState.getSelectedCount());
    reloadDecksIndex();
  }

  function deleteDeck(deckId) {
    storage.remove(deckId);
    reloadDecksIndex();
  }

  function getBackupData() {
    const decks = Object.keys(decksIndex).map((deckId) => {
      return storage.load(deckId).toText();
    });
    return decks.join("\n**\n");
  }

  function restoreBackup(data) {
    if (data) {
      const chunks = data
        .split(/^\*\*.*$/m) // cut at lines starting with **
        .map((chunk) => chunk.trim())
        .filter((chunk) => chunk !== "");
      chunks.forEach((chunk) => {
        const deck = Deck.fromText(chunk);
        storage.save(deck);
      });
      reloadDecksIndex();
    }
  }

  function saveCurrentDeckState() {
    if (currentDeckState && currentDeck) {
      storage.save_state(currentDeck.id, currentDeckState);
      reloadDecksIndex();
    }
  }

  function toggleCardSelection(cardSides) {
    setCurrentDeckState((prev) => {
      const state = prev.clone();
      state.setSelected(cardSides, !prev.selected(cardSides));
      return state;
    });
  }

  function selectDeckReviewMode(reviewMode) {
    setCurrentDeckState((prev) => {
      const newState = prev.clone();
      newState.reviewMode = reviewMode;
      return newState;
    });
  }

  function moveSelectedCards(targetDeckId) {
    console.log("target: ", targetDeckId);
    setCurrentDeck((prev) => {
      const targetDeck = storage.load(targetDeckId);
      const sourceCards = [];
      prev.cards.forEach((card) => {
        if (currentDeckState.selected(card)) {
          if (!targetDeck.hasCard(card)) {
            targetDeck.cards.push(card);
          }
        } else {
          sourceCards.push(card);
        }
      });
      storage.save(targetDeck);
      const newDeck = prev.clone();
      newDeck.cards = sourceCards;
      storage.save(newDeck);
      return newDeck;
    });
    setCurrentDeckState((prev) => {
      const newState = prev.clone(true);
      storage.save_state(targetDeckId, newState);
      return newState;
    });
    reloadDecksIndex();
  }

  const contextValue = {
    decksIndex: decksIndex,
    currentDeck: currentDeck,
    currentDeckState: currentDeckState,
    reloadDecksIndex: reloadDecksIndex,
    selectCurrentDeck: selectCurrentDeck,
    shuffleCurrentDeckCards: shuffleCurrentDeckCards,
    createDeck: createDeck,
    saveDeck: saveDeck,
    deleteDeck: deleteDeck,
    getBackupData: getBackupData,
    restoreBackup: restoreBackup,
    saveCurrentDeckState: saveCurrentDeckState,
    toggleCardSelection: toggleCardSelection,
    selectDeckReviewMode: selectDeckReviewMode,
    moveSelectedCards: moveSelectedCards,
  };

  return <DecksContext value={contextValue}>{children}</DecksContext>;
}
