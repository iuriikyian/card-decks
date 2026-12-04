import "./CardStacksList.css";

export default function CardStacksList({
  cardStacksIndex,
  onCreateCardsStack,
  onOpenCardsStack,
  onEditCardsStack,
}) {
  const hasStacks = cardStacksIndex && Object.keys(cardStacksIndex).length > 0;
  return (
    <>
      {hasStacks && (
        <div className="card-stacks-list">
          <ul>
            {Object.entries(cardStacksIndex).map(([id, item]) => {
              return (
                <li key={id} className="cards-stack">
                  <span>
                    {item.name}({item.size})
                  </span>
                  <button onClick={() => onOpenCardsStack(id)}>open</button>
                  <button onClick={() => onEditCardsStack(id)}>edit</button>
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
