import CardsDeckIcon from "../assets/CardsDeckIcon";
import "./ImportDecksList.css";

export default function ImportDecksList({ serverUrl, onSelected, decks }) {
  return (
    <>
      <div className="import-decks-list">
        <ul>
          {decks.map((deck) => {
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
                  <div className="file">
                    {deck.size} cards in {deck.file}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
