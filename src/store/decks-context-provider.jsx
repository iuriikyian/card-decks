import { useCallback, useState } from "react";
import DecksStorage from "../storage/DecksStorage";
import Deck from "../models/Deck";
import { DecksContext } from "./decks-context";

const storage = new DecksStorage("cdecks", localStorage);

export function DecksContextProvider({ children }) {
  const [decksIndex, setDecksIndex] = useState(null);
  const [deckToImport, setDeckToImport] = useState(null);

  function reloadDecksIndex() {
    setDecksIndex(storage.load_index());
  }

  if (!decksIndex) {
    // initialization
    reloadDecksIndex();
  }

  const getDeck = useCallback(function getDeck(deckId) {
    return storage.load(deckId);
  }, []);

  const saveDeck = useCallback(function saveDeck(deck, reloadIndex = true) {
    storage.save(deck);
    if (reloadIndex) {
      reloadDecksIndex();
    }
  }, []);

  const getDeckState = useCallback(function getDeckState(deckId) {
    return storage.load_state(deckId);
  }, []);

  const saveDeckState = useCallback(function saveDeckState(
    deckId,
    deckState,
    reloadIndex = true,
  ) {
    storage.save_state(deckId, deckState);
    if (reloadIndex) {
      reloadDecksIndex();
    }
  }, []);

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

  const moveSelectedCards = useCallback(
    function moveSelectedCards(sourceDeckId, targetDeckId) {
      const sourceDeck = getDeck(sourceDeckId);
      const sourceDeckState = getDeckState(sourceDeckId);
      const targetDeck = getDeck(targetDeckId);

      const selectedCards = sourceDeckState.getSelectCards(sourceDeck.cards);
      sourceDeck.cards = sourceDeckState.getNotSelectCards(sourceDeck.cards);
      targetDeck.cards = [...targetDeck.cards, ...selectedCards];

      saveDeck(sourceDeck, false);
      saveDeckState(sourceDeckId, sourceDeckState.clone(true), false);
      saveDeck(targetDeck);
      return selectedCards.length;
    },
    [saveDeck, saveDeckState, getDeck, getDeckState],
  );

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
    deckToImport,
    setDeckToImport,
  };

  return <DecksContext value={contextValue}>{children}</DecksContext>;
}
