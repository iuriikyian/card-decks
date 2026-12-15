import { useState } from "react";
import DecksStorage from "../storage/DecksStorage";
import Deck from "../models/Deck";
import { DecksContext } from "./decks-context";

const storage = new DecksStorage("cdecks", localStorage);

export function DecksContextProvider({ children }) {
  const [decksIndex, setDecksIndex] = useState(null);

  function reloadDecksIndex() {
    setDecksIndex(storage.load_index());
  }

  if (!decksIndex) {
    // initialization
    reloadDecksIndex();
  }

  function getDeck(deckId) {
    return storage.load(deckId);
  }

  function saveDeck(deck) {
    storage.save(deck);
    reloadDecksIndex();
  }

  function getDeckState(deckId) {
    return storage.load_state(deckId);
  }

  function saveDeckState(deckId, deckState) {
    storage.save_state(deckId, deckState);
    reloadDecksIndex();
  }

  function createDeck(deck) {
    storage.save(deck, 0);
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

  function moveSelectedCards(sourceDeckId, targetDeckId) {
    console.log("target: ", targetDeckId);
    const sourceDeck = getDeck(sourceDeckId);
    const sourceDeckState = getDeckState(sourceDeckId);
    const targetDeck = storage.load(targetDeckId);
    const sourceCards = [];
    sourceDeck.cards.forEach((card) => {
      if (sourceDeckState.selected(card)) {
        if (!targetDeck.hasCard(card)) {
          targetDeck.cards.push(card);
        }
      } else {
        sourceCards.push(card);
      }
    });
    sourceDeck.cards = sourceCards;
    storage.save(sourceDeck);
    storage.save_state(sourceDeckId, sourceDeckState.clone(true));
    storage.save(targetDeck);
    reloadDecksIndex();
  }

  const contextValue = {
    decksIndex,
    reloadDecksIndex,
    createDeck: createDeck,
    deleteDeck: deleteDeck,
    getBackupData: getBackupData,
    restoreBackup: restoreBackup,
    moveSelectedCards: moveSelectedCards,
    getDeck,
    saveDeck,
    getDeckState,
    saveDeckState,
  };

  return <DecksContext value={contextValue}>{children}</DecksContext>;
}
