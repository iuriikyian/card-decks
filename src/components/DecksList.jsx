import DecksListItem from "./DecksListItem";
import classes from "./DecksList.module.css";

export default function DecksList({
  decksIndex,
  onSelected,
  hasNewDeckOption = false,
}) {
  let preparedDecksIndex = { ...(decksIndex ? decksIndex : {}) };
  if (hasNewDeckOption) {
    preparedDecksIndex = {
      __new_deck__: {
        name: "Create New Deck",
        size: null,
        selected: 0,
      },
      ...preparedDecksIndex,
    };
  }
  function onSelectedDeck(deckId) {
    onSelected(deckId === "__new_deck__" ? null : deckId);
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
