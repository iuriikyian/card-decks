import "./CardStacksList.css";

export default function CardStacksList({
  cardStacksIndex,
  onCreateCardsStack,
  onOpenCardsStack,
}) {
  const hasStacks = cardStacksIndex && Object.keys(cardStacksIndex).length > 0;
  return (
    <>
      {hasStacks && (
        <div className="card-stacks-list">
          <ul>
            {Object.entries(cardStacksIndex).map(([id, item]) => {
              return (
                <li
                  key={id}
                  className="cards-stack"
                  onClick={() => onOpenCardsStack(id)}
                >
                  <span>
                    {item.name}({item.size})
                  </span>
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
