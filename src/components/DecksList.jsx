import "./DecksList.css";

export default function DecksList({ decksIndex, onSelected }) {
  return (
    <>
      <div className="decks-list">
        <ul>
          {Object.entries(decksIndex).map(([deckId, item]) => {
            return (
              <li
                key={deckId}
                className="deck"
                onClick={() => onSelected(deckId)}
              >
                <span>
                  {item.name}({item.size})
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
