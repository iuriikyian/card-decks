import { useRef, useState } from "react";
import "./TargetCardsStackSelection.css";
import Modal from "./Modal";

export default function TargetCardsStackSelection({
  cardStacksIndex,
  sourceStackId,
  cardsCount,
  onSelected,
}) {
  const [targetStackId, setTargetStackId] = useState();
  const modal = useRef();
  const filteredStackIds = Object.keys(cardStacksIndex).filter(
    (stackId) => stackId != sourceStackId,
  );
  function onShowConfirm(stackId) {
    setTargetStackId(stackId);
    modal.current.open();
  }
  function onMoveCards() {
    modal.current.close();
    onSelected(targetStackId);
  }

  const hasTargetStacks = filteredStackIds.length !== 0;
  return (
    <>
      <Modal ref={modal}>
        <header>
          <h2>Confirmation</h2>
        </header>
        <section className="modal-move-confirm">
          <p>Move the selected {cardsCount} in TARGET STACK?</p>
          <form method="dialog" className="modal-commands">
            <button>Cancel</button>
            <button type="button" onClick={onMoveCards}>
              Move
            </button>
          </form>
        </section>
      </Modal>
      <section className="target-selection">
        <header>
          Select target cards stack to move the selected {cardsCount} cards in.
        </header>
        <section>
          {!hasTargetStacks && <p>Target cards stecks are not found.</p>}
          {hasTargetStacks && (
            <div className="card-stacks-list">
              <ul>
                {Object.entries(cardStacksIndex).map(([stackId, item]) => {
                  if (stackId === sourceStackId) {
                    return undefined;
                  }
                  return (
                    <li
                      key={stackId}
                      className="cards-stack"
                      onClick={() => onShowConfirm(stackId)}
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
        </section>
      </section>
    </>
  );
}
