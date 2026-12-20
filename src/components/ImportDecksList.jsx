import DecksListItem from "./DecksListItem";
import classes from "./ImportDecksList.module.css";

export default function ImportDecksList({ serverUrl, onSelected, decks }) {
  return (
    <>
      <div className={classes.decksList}>
        <ul>
          {decks.map((deck) => {
            const deckId = serverUrl + deck.file;
            return (
              <DecksListItem
                key={deck.file}
                deckId={deckId}
                name={deck.name}
                deckSize={deck.size}
                fileName={deck.file}
                onSelected={() => onSelected(deckId)}
              />
            );
          })}
        </ul>
      </div>
    </>
  );
}
