import CardsStack from "../utils/CardsStack";

export default class CardsStorage {
  constructor(storageKey, storage = localStorage) {
    this.storage = storage;
    this.storageKey = storageKey;
  }
  load() {
    const data = this.storage.getItem(this.storageKey);
    if (!data) {
      return [];
    }
    try {
      return (JSON.parse(data) || []).map(
        (item) => new CardsStack(item.name, item.cards),
      );
    } catch {
      return [];
    }
  }
  save(cardStacks) {
    this.storage.setItem(this.storageKey, JSON.stringify(cardStacks));
  }
}
