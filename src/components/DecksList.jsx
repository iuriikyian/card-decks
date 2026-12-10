import "./DecksList.css";

export default function DecksList({ decksIndex, onSelected }) {
  return (
    <>
      <div className="decks-list">
        <ul>
          {Object.entries(decksIndex).map(([deckId, item]) => {
            const suffix = item.size == 1 ? "" : "s";
            return (
              <li
                key={deckId}
                className="deck"
                onClick={() => onSelected(deckId)}
              >
                <div className="name">{item.name}</div>
                <div className="counts">
                  {item.size} card{suffix}, {item.selected || 0} selected
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </>
  );
}
