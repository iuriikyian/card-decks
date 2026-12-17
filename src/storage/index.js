import DecksStorage from "./DecksStorage";

const storage = new DecksStorage("cdecks", localStorage);

export function getStorage() {
  return storage;
}
