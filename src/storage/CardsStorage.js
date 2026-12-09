import CardsStack from "../utils/CardsStack";
import CardsStackState from "../utils/CardsStackState";

const KEY_PREFIX = "cards-";
const KEY_STATE_PREFIX = "c-state-";
const INDEX_KEY = `${KEY_PREFIX}index`;

export default class CardsStorage {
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
          index[key] = cardsSet;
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
  save(cardsStack) {
    // save cards stack
    const key = `${KEY_PREFIX}${cardsStack.id}`;
    this.storage.setItem(key, cardsStack.toText());
    // update index
    const index = this.get_index();
    index[cardsStack.id] = {
      name: cardsStack.name,
      size: cardsStack.cards.length,
    };
    this.save_index();
  }
  remove(cardsStackId) {
    // remove entry
    const key = `${KEY_PREFIX}${cardsStackId}`;
    try {
      this.storage.removeItem(key);
    } catch {
      // ignore
    }
    // update index
    const index = this.get_index();
    if (index[cardsStackId]) {
      delete index[cardsStackId];
      this.save_index();
    }
  }
  load(cardsStackId) {
    const key = `${KEY_PREFIX}${cardsStackId}`;
    const data = this.storage.getItem(key);
    if (data) {
      try {
        return CardsStack.fromText(data);
      } catch {
        // ignore
      }
    }
    return undefined;
  }
  load_state(cardsStackId) {
    const key = `${KEY_STATE_PREFIX}${cardsStackId}`;
    const data = this.storage.getItem(key);
    if (data) {
      try {
        return CardsStackState.fromJSON(data);
      } catch {
        // ignore
      }
    }
    return new CardsStackState(new Set());
  }
  save_state(cardsStackId, cardsStackState) {
    const key = `${KEY_STATE_PREFIX}${cardsStackId}`;
    this.storage.setItem(key, cardsStackState.toJSON());
  }
  remove_state(cardsStackId) {
    const key = `${KEY_STATE_PREFIX}${cardsStackId}`;
    try {
      this.storage.removeItem(key);
    } catch {
      // ignore
    }
  }
}
