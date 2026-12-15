import Deck from "../models/Deck";

const cache = new Map();

function fetchFile(url, isJson = true) {
  if (!cache[url]) {
    cache[url] = new Promise((resolve, reject) => {
      fetch(url)
        .then((response) => {
          if (!response.ok) {
            reject(`fail fetch: ${url}`);
          }
          if (isJson) {
            return response.json();
          }
          return response.text();
        })
        .then((data) => {
          resolve(data);
        });
    });
  }
  return cache[url];
}

export function fetchDecksIndex(serverUrl) {
  // returns Promise
  return fetchFile(serverUrl + "decks.json");
}

export async function fetchDeck(deckUrl) {
  const data = await fetchFile(deckUrl, false);
  return Deck.fromText(data);
}
