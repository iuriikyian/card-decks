import { useRef, useState } from "react";
import DecksList from "./DecksList";
import Modal from "./Modal";
import "./TargetDeckSelectionPage.css";

export default function TargetDeckSelectionPage({
  decksIndex,
  sourceDeckId,
  cardsCount,
  onSelected,
}) {
  const [targetDeckId, setTargetDeckId] = useState();
  const modal = useRef();
  const filteredDeckIds = Object.keys(decksIndex).filter(
    (stackId) => stackId != sourceDeckId,
  );
  const filteredDecksIndex = Object.fromEntries(
    filteredDeckIds.map((deckId) => [deckId, decksIndex[deckId]]),
  );

  function onShowConfirm(deckId) {
    setTargetDeckId(deckId);
    modal.current.open();
  }
  function onMoveCards() {
    modal.current.close();
    onSelected(targetDeckId);
  }

  const cardsSuffix = cardsCount === 1 ? "" : "s";
  const targetDeckName = targetDeckId
    ? decksIndex[targetDeckId].name
    : "unknown";

  const hasTargetStacks = filteredDeckIds.length !== 0;
  return (
    <>
      <Modal ref={modal}>
        <header>
          <h2>Confirmation</h2>
        </header>
        <section className="modal-move-confirm">
          <p>
            Move {cardsCount} selected card{cardsSuffix} in the deck "
            {targetDeckName}"?
          </p>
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
          Select target deck to move the selected {cardsCount} card{cardsSuffix}{" "}
          in.
        </header>
        <section>
          {!hasTargetStacks && <p>Target cards stecks are not found.</p>}
          {hasTargetStacks && (
            <DecksList
              decksIndex={filteredDecksIndex}
              onSelected={onShowConfirm}
            />
          )}
        </section>
      </section>
    </>
  );
}
