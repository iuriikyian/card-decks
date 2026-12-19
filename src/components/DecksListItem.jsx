import CardsDeckIcon from "../assets/CardsDeckIcon";
import classes from "./DecksListItem.module.css";

export default function DecksListItem({
  deckId,
  name,
  deckSize = null,
  selectedCount = 0,
  fileName = null,
  onSelected,
}) {
  const suffix = deckSize === null ? "" : deckSize === 1 ? "" : "s";
  return (
    <li
      key={deckId}
      className={classes.deck}
      onClick={() => onSelected(deckId)}
    >
      <div className={classes.icon}>
        <CardsDeckIcon size={32} />
      </div>
      <div className={classes.info}>
        <div className={classes.name}>{name}</div>
        <div className={classes.counts}>
          {deckSize !== null && (
            <span>
              {deckSize} card{suffix}
            </span>
          )}
          {selectedCount !== 0 && <span>, {selectedCount} selected</span>}
          {fileName && <span> in {fileName}</span>}
        </div>
      </div>
    </li>
  );
}
