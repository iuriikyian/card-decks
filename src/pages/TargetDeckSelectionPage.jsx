import { use, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import DecksList from "../components/DecksList";
import AppHeader from "../components/AppHeader";
import Modal from "../components/Modal";
import { DecksContext } from "../store/decks-context";

import "./TargetDeckSelectionPage.css";

export default function TargetDeckSelectionPage() {
  const navigate = useNavigate();
  const { decksIndex, getDeck, getDeckState, moveSelectedCards } =
    use(DecksContext);
  const params = useParams();
  const [sourceDeck] = useState(getDeck(params.deckId));
  const [sourceDeckState] = useState(getDeckState(params.deckId));
  const [targetDeckId, setTargetDeckId] = useState();
  const modal = useRef();

  function onShowConfirm(deckId) {
    setTargetDeckId(deckId);
    modal.current.open();
  }
  function onMoveCards() {
    modal.current.close();
    moveSelectedCards(params.deckId, targetDeckId);
    navigate("..", { relative: "path" });
  }

  const cardsCount = sourceDeckState.getSelectedCount();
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
      <AppHeader
        onBack={() => navigate("..", { relative: "path" })}
        subTitle={sourceDeck.name}
      ></AppHeader>{" "}
      <section className="target-selection">
        <header>
          Select target deck to move the selected {cardsCount} card{cardsSuffix}{" "}
          in.
        </header>
        <section>
          {!hasTargetStacks && <p>Target cards stecks are not found.</p>}
          {hasTargetStacks && (
            <DecksList skipDeckId={params.deckId} onSelected={onShowConfirm} />
          )}
        </section>
      </section>
    </>
  );
}
