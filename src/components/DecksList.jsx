import { use } from "react";
import { DecksContext } from "../store/decks-context";
import CardsDeckIcon from "../assets/CardsDeckIcon";
import "./DecksList.css";

export default function DecksList({
  onSelected,
  skipDeckId = null,
  hasNewDeckOption = false,
}) {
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
          {hasNewDeckOption && (
            <li
              key="new-deck"
              className="deck"
              onClick={() => onSelected(null)}
            >
              <div className="icon">
                <CardsDeckIcon size={32} />
              </div>
              <div className="info">
                <div className="name">Create New Deck</div>
                <div className="counts"></div>
              </div>
            </li>
          )}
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
