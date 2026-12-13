import { use } from "react";
import { fetchDecksIndex } from "../utils/http";
import CardsDeckIcon from "../assets/CardsDeckIcon";
import "./ImportDecksList.css";

export default function ImportDecksList({ serverUrl, onSelected }) {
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
                <div className="icon">
                  <CardsDeckIcon size={32} />
                </div>
                <div className="info">
                  <div className="name">{deck.name}</div>
                  <div className="file">{deck.file}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
