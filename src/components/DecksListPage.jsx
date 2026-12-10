import DecksList from "./DecksList";

export default function DecksListPage({
  decksIndex,
  onCreateDeck,
  onOpenDeck,
}) {
  const hasDecks = decksIndex && Object.keys(decksIndex).length > 0;
  return (
    <>
      {hasDecks && (
        <DecksList decksIndex={decksIndex} onSelected={onOpenDeck} />
      )}
      {!hasDecks && (
        <div className="decks-list empty">
          <h2>There are no card decks</h2>
          <button onClick={onCreateDeck}>Create deck</button>
        </div>
      )}
    </>
  );
}
