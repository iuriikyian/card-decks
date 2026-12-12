import { use } from "react";
import { fetchDecksIndex } from "../utils/http";
import "./ImportDecksList.css";

export default function ImportDecksList({ serverUrl, onSelected }) {
  console.log("rendering: ImportDecksList");
  const decksList = use(fetchDecksIndex(serverUrl));

  return (
    <>
      <div className="import-decks-list">
        <ul>
          {decksList.map((deck) => {
            return (
              <li
                key={deck.file}
                className="deck"
                onClick={() => onSelected(serverUrl + deck.file)}
              >
                <div className="name">{deck.name}</div>
                <div className="file">{deck.file}</div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
