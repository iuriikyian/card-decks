import DecksListItem from "./DecksListItem";
import classes from "./DecksList.module.css";

export default function DecksList({
  decksIndex,
  onSelected,
  newDeckKey = null, // if not null -> key for new deck entry
}) {
  let preparedDecksIndex = { ...(decksIndex ? decksIndex : {}) };
  if (newDeckKey) {
    preparedDecksIndex = {
      [newDeckKey]: {
        name: "Create New Deck",
        size: null,
        selected: 0,
      },
      ...preparedDecksIndex,
    };
  }
  function onSelectedDeck(deckId) {
    onSelected(deckId === newDeckKey ? null : deckId);
  }

  return (
    <>
      <div className={classes.decksList}>
        <ul data-testid="decks-list">
          {preparedDecksIndex &&
            Object.entries(preparedDecksIndex).map(([deckId, item]) => {
              return (
                <DecksListItem
                  key={deckId}
                  deckId={deckId}
                  name={item.name}
                  deckSize={item.size}
                  fileName={item.file}
                  selectedCount={item.selected || 0}
                  onSelected={onSelectedDeck}
                />
              );
            })}
        </ul>
      </div>
    </>
  );
}
