import { useState, useRef, useImperativeHandle } from "react";
import Deck from "../utils/Deck";
import Modal from "./Modal";
import "./DeckEditorPage.css";

export default function DeckEditorPage({ deck, ref, onDelete }) {
  const [text, setText] = useState(deck ? deck.toText() : "");
  const textarea = useRef();
  const modal = useRef();

  useImperativeHandle(ref, () => {
    return {
      getDeck() {
        return Deck.fromText(text);
      },
      setDeck(deck) {
        setText(deck ? deck.toText() : "");
      },
      confirmDeletion() {
        modal.current.open();
      },
    };
  }, [text]);

  function onDeleteDeck() {
    modal.current.close();
    onDelete();
  }

  return (
    <>
      <Modal ref={modal}>
        <header>
          <h2>Confirmation</h2>
        </header>
        <section className="modal-delete">
          <p>Delete cards stack {deck ? "'" + deck.name + "'" : ""}?</p>
          <form method="dialog" className="modal-commands">
            <button>Cancel</button>
            <button type="button" onClick={onDeleteDeck}>
              Delete
            </button>
          </form>
        </section>
      </Modal>

      <section className="deck-editor">
        <div className="content">
          <textarea
            ref={textarea}
            value={text}
            onChange={(evt) => setText(evt.target.value)}
          ></textarea>
        </div>
      </section>
    </>
  );
}
