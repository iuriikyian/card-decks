import { use, useRef, useState } from "react";
import DecksList from "./DecksList";
import Modal from "./Modal";
import "./TargetDeckSelectionPage.css";
import { DecksContext } from "../store/decks-context";
import { PageContext, PAGE } from "../store/page-context";

export default function TargetDeckSelectionPage() {
  const { decksIndex, currentDeck, currentDeckState, moveSelectedCards } =
    use(DecksContext);
  const { selectPage } = use(PageContext);
  const [targetDeckId, setTargetDeckId] = useState();
  const modal = useRef();

  function onShowConfirm(deckId) {
    setTargetDeckId(deckId);
    modal.current.open();
  }
  function onMoveCards() {
    modal.current.close();
    moveSelectedCards(targetDeckId);
    selectPage(PAGE.EDIT_DECK);
  }

  const cardsCount = currentDeckState.getSelectedCount();
  const cardsSuffix = cardsCount === 1 ? "" : "s";
  const targetDeckName = targetDeckId
    ? decksIndex[targetDeckId].name
    : "unknown";

  const hasTargetStacks = Object.keys(decksIndex).length - 1 > 0;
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
            <DecksList skipDeckId={currentDeck.id} onSelected={onShowConfirm} />
          )}
        </section>
      </section>
    </>
  );
}
