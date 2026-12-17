import { useCallback, useState } from "react";
import Deck from "../models/Deck";
import { DecksContext } from "./decks-context";
import { getStorage } from "../storage/index";

export function DecksContextProvider({ children }) {
  const [decksIndex, setDecksIndex] = useState(null);

  function reloadDecksIndex() {
    setDecksIndex(getStorage().load_index());
  }

  if (!decksIndex) {
    // initialization
    reloadDecksIndex();
  }

  const getDeck = useCallback(function getDeck(deckId) {
    return getStorage().load(deckId);
  }, []);

  const saveDeck = useCallback(function saveDeck(deck, reloadIndex = true) {
    getStorage().save(deck);
    if (reloadIndex) {
      reloadDecksIndex();
    }
  }, []);

  const getDeckState = useCallback(function getDeckState(deckId) {
    return getStorage().load_state(deckId);
  }, []);

  const saveDeckState = useCallback(function saveDeckState(
    deckId,
    deckState,
    reloadIndex = true,
  ) {
    getStorage().save_state(deckId, deckState);
    if (reloadIndex) {
      reloadDecksIndex();
    }
  }, []);

  function createDeck(deck) {
    getStorage().save(deck, 0);
    reloadDecksIndex();
  }

  function deleteDeck(deckId) {
    getStorage().remove(deckId);
    reloadDecksIndex();
  }

  function getBackupData() {
    const decks = Object.keys(decksIndex).map((deckId) => {
      return getStorage().load(deckId).toText();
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
        getStorage().save(deck);
      });
      reloadDecksIndex();
    }
  }

  const contextValue = {
    decksIndex,
    reloadDecksIndex,
    createDeck: createDeck,
    deleteDeck: deleteDeck,
    getBackupData: getBackupData,
    restoreBackup: restoreBackup,
    getDeck,
    saveDeck,
    getDeckState,
    saveDeckState,
  };

  return <DecksContext value={contextValue}>{children}</DecksContext>;
}
