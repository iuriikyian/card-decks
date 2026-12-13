import { use } from "react";
import { DecksContext } from "../store/decks-context";
import CardsDeckIcon from "../assets/CardsDeckIcon";
import "./DecksList.css";

export default function DecksList({ onSelected, skipDeckId = null }) {
  const { decksIndex } = use(DecksContext);

  let index = decksIndex;
  if (skipDeckId) {
    const filteredDeckIds = Object.keys(index).filter(
      (stackId) => stackId != skipDeckId,
    );
    index = Object.fromEntries(
      filteredDeckIds.map((deckId) => [deckId, decksIndex[deckId]]),
    );
  }
  return (
    <>
      <div className="decks-list">
        <ul>
          {Object.entries(index).map(([deckId, item]) => {
            const suffix = item.size == 1 ? "" : "s";
            return (
              <li
                key={deckId}
                className="deck"
                onClick={() => onSelected(deckId)}
              >
                <div className="icon">
                  <CardsDeckIcon size={32} />
                </div>
                <div className="info">
                  <div className="name">{item.name}</div>
                  <div className="counts">
                    {item.size} card{suffix}, {item.selected || 0} selected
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
