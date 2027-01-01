import Deck from "../models/Deck";
import DeckState from "../models/DeckState";

const KEY_PREFIX = "deck";
const KEY_STATE_PREFIX = "state";
const INDEX_KEY = "index";
const IMPORT_KEY = "import";
const SETTINGS_KEY = "settings";

const DEFAULT_SETTINGS = {
  hideNavigationButtons: false,
  renderMarkdown: false,
};

export default class DecksStorage {
  constructor(storageKey, storage = localStorage) {
    this.storage = storage;
    this.storageKey = storageKey;
    this.index = undefined;
  }
  _get_key(prefix, key = "") {
    const parts = [this.storageKey, prefix];
    if (key) {
      parts.push(key);
    }
    return parts.join("-");
  }
  get_index() {
    if (this.index === undefined) {
      return this.load_index();
    }
    return this.index;
  }
  load_index() {
    this.index = {};
    const key = this._get_key(INDEX_KEY);
    const data = this.storage.getItem(key);
    if (data) {
      try {
        this.index = JSON.parse(data || {});
      } catch {
        // ignore
      }
    }
    return this.index;
  }
  save_index() {
    const index = this.get_index();
    const key = this._get_key(INDEX_KEY);
    this.storage.setItem(key, JSON.stringify(index));
  }
  update_index() {
    // re-read index from local storage
    const knownKeys = {};
    const index = this.get_index();
    const indexKey = this._get_key(INDEX_KEY);
    const deckPrefix = this._get_key(KEY_PREFIX);
    for (let i = 0; i < this.storage.length; i++) {
      const storageKey = this.storage.key(i);
      if (storageKey.startsWith(this.storageKey)) {
        if (storageKey === indexKey) {
          continue;
        }
        let key = storageKey.substring(deckPrefix.length + 1);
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
  save(deck) {
    // save cards stack
    const key = this._get_key(KEY_PREFIX, deck.id);
    this.storage.setItem(key, deck.toText());
    // update index
    const index = this.get_index();
    const deckInfo = index[deck.id];
    if (deckInfo) {
      index[deck.id] = {
        ...deckInfo,
        name: deck.name,
        size: deck.cards.length,
      };
    } else {
      index[deck.id] = {
        name: deck.name,
        size: deck.cards.length,
        selected: 0,
      };
    }
    this.save_index();
  }
  remove(deckId) {
    // remove entry
    const key = this._get_key(KEY_PREFIX, deckId);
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
  _load_deck(key) {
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
  load(deckId) {
    const key = this._get_key(KEY_PREFIX, deckId);
    return this._load_deck(key);
  }
  load_state(deckId) {
    const key = this._get_key(KEY_STATE_PREFIX, deckId);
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
    const key = this._get_key(KEY_STATE_PREFIX, deckId);
    this.storage.setItem(key, deckState.toJSON());
    const index = this.get_index();
    index[deckId].selected = deckState.getSelectedCount();
    this.save_index();
  }
  remove_state(deckId) {
    const key = this._get_key(KEY_STATE_PREFIX, deckId);
    try {
      this.storage.removeItem(key);
    } catch {
      // ignore
    }
  }
  save_import(deck) {
    const key = this._get_key(IMPORT_KEY);
    this.storage.setItem(key, deck.toText());
  }
  load_import() {
    const key = this._get_key(IMPORT_KEY);
    return this._load_deck(key);
  }
  load_settings() {
    const data = this.storage.getItem(this._get_key(SETTINGS_KEY));
    if (data) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      } catch {
        // ignore
      }
    }
    return { ...DEFAULT_SETTINGS };
  }
  save_settings(settings) {
    const key = this._get_key(SETTINGS_KEY);
    this.storage.setItem(key, JSON.stringify(settings));
  }
  get_backup() {
    const decksIndex = this.get_index();
    const decks = Object.keys(decksIndex).map((deckId) => {
      return this.load(deckId).toText();
    });
    return decks.join("\n**\n");
  }
  restore_backup(data) {
    if (data) {
      const chunks = data
        .split(/^\*{2,}[ \t]*$/m) // cut at ** lines, but not at **bold** text
        .map((chunk) => chunk.trim())
        .filter((chunk) => chunk !== "");
      chunks.forEach((chunk) => {
        const deck = Deck.fromText(chunk);
        this.save(deck);
      });
      this.load_index();
    }
  }
}
