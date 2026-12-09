import { useState, useRef, useImperativeHandle } from "react";
import "./CardStackEditor.css";
import CardsStack from "../utils/CardsStack";
import Modal from "./Modal";

export default function CardStackEditor({ cardsStack, ref, onDelete }) {
  const [text, setText] = useState(cardsStack ? cardsStack.toText() : "");
  const textarea = useRef();
  const modal = useRef();

  useImperativeHandle(ref, () => {
    return {
      getCardsStack() {
        return CardsStack.fromText(text);
      },
      setCardsStack(cardsStack) {
        setText(cardsStack ? cardsStack.toText() : "");
      },
      confirmDeletion() {
        modal.current.open();
      },
    };
  }, [text]);

  function onDeleteCardsStack() {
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
          <p>
            Delete cards stack {cardsStack ? "'" + cardsStack.name + "'" : ""}?
          </p>
          <form method="dialog" className="modal-commands">
            <button>Cancel</button>
            <button type="button" onClick={onDeleteCardsStack}>
              Delete
            </button>
          </form>
        </section>
      </Modal>

      <section className="card-stack-editor">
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
