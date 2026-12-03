import "./CardStacksList.css";

export default function CardStacksList({
  cardStacks,
  onCreateCardsStack,
  onOpenCardsStack,
  onEditCardsStack,
}) {
  const hasStacks = cardStacks && cardStacks.length > 0;
  return (
    <>
      {hasStacks && (
        <div className="card-stacks-list">
          <ul>
            {cardStacks.map((s) => {
              return (
                <li key={s.name} className="cards-stack">
                  <span>
                    {s.name}({s.cards.length})
                  </span>
                  <button onClick={() => onOpenCardsStack(s.name)}>open</button>
                  <button onClick={() => onEditCardsStack(s.name)}>edit</button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      {!hasStacks && (
        <div className="card-stacks-list empty">
          <h2>There are no cards stacks</h2>
          <button onClick={onCreateCardsStack}>Create cards stack</button>
        </div>
      )}
    </>
  );
}
