import Deck from "../utils/Deck";
import DeckState from "../utils/DeckState";

const KEY_PREFIX = "cards-";
const KEY_STATE_PREFIX = "c-state-";
const INDEX_KEY = `${KEY_PREFIX}index`;

export default class DecksStorage {
  constructor(storageKey, storage = localStorage) {
    this.storage = storage;
    this.storageKey = storageKey;
    this.index = undefined;
  }
  get_index() {
    // object of  {id: {name, size}}
    if (this.index === undefined) {
      this.load_index();
    }
    return this.index;
  }
  load_index() {
    this.index = {};
    const data = this.storage.getItem(INDEX_KEY);
    if (data) {
      try {
        this.index = JSON.parse(data) || {};
      } catch {
        // ignore
      }
    }
    return this.index;
  }
  save_index() {
    const index = this.get_index();
    this.storage.setItem(INDEX_KEY, JSON.stringify(index));
  }
  update_index() {
    // re-read index from local storage
    const knownKeys = {};
    const index = this.get_index();
    for (let i = 0; i < this.storage.length; i++) {
      const storageKey = this.storage.key(i);
      if (storageKey.startsWith(KEY_PREFIX)) {
        if (storageKey === INDEX_KEY) {
          continue;
        }
        let key = storageKey.substring(KEY_PREFIX.length);
        if (index[key]) {
          knownKeys[key] = true;
          continue; // already exists
        }
        // add not known
        const cardsSet = this.load(key);
        if (cardsSet) {
          index[key] = {
            name: cardsSet.name,
            size: cardsSet.cards.length,
            selected: 0,
          };
          knownKeys[key] = true;
        }
      }
    }
    // skip not found in storage sets
    for (let key of Object.keys(index)) {
      if (!knownKeys[key]) {
        delete index[key];
      }
    }
    this.save_index();
  }
  save(deck, selectedCount = 0) {
    // save cards stack
    const key = `${KEY_PREFIX}${deck.id}`;
    this.storage.setItem(key, deck.toText());
    // update index
    const index = this.get_index();
    index[deck.id] = {
      name: deck.name,
      size: deck.cards.length,
      selected: selectedCount,
    };
    this.save_index();
  }
  remove(deckId) {
    // remove entry
    const key = `${KEY_PREFIX}${deckId}`;
    try {
      this.storage.removeItem(key);
    } catch {
      // ignore
    }
    // update index
    const index = this.get_index();
    if (index[deckId]) {
      delete index[deckId];
      this.save_index();
    }
  }
  load(deckId) {
    const key = `${KEY_PREFIX}${deckId}`;
    const data = this.storage.getItem(key);
    if (data) {
      try {
        return Deck.fromText(data);
      } catch {
        // ignore
      }
    }
    return undefined;
  }
  load_state(deckId) {
    const key = `${KEY_STATE_PREFIX}${deckId}`;
    const data = this.storage.getItem(key);
    if (data) {
      try {
        return DeckState.fromJSON(data);
      } catch {
        // ignore
      }
    }
    return new DeckState(new Set());
  }
  save_state(deckId, deckState) {
    const key = `${KEY_STATE_PREFIX}${deckId}`;
    this.storage.setItem(key, deckState.toJSON());
    const index = this.get_index();
    index[deckId].selected = deckState.getSelectedCount();
    this.save_index();
  }
  remove_state(deckId) {
    const key = `${KEY_STATE_PREFIX}${deckId}`;
    try {
      this.storage.removeItem(key);
    } catch {
      // ignore
    }
  }
}
