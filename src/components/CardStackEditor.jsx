import { useState } from "react";
import { CARD_STACKS } from "../utils/card_stacks";
import CardsStack from "../utils/CardsStack.js";
import "./CardStackEditor.css";

export default function CardStackEditor({ onCancel, onSave, cardsStack }) {
  const [text, setText] = useState(cardsStack ? cardsStack.toText() : "");

  function onSaveCardsStack() {
    onSave(CardsStack.fromText(text));
  }

  function onImport() {
    // TODO: select set to import
    setText(CARD_STACKS[0].toText());
  }

  return (
    <section className="card-stack-editor">
      <header>
        <h2>New cards stack</h2>
        <div className="commands">
          <button onClick={onCancel}>Cancel</button>
          <button onClick={onImport}>Import</button>
          <button onClick={onSaveCardsStack}>
            {cardsStack ? "Save" : "Create"}
          </button>
        </div>
      </header>
      <div className="content">
        <textarea
          value={text}
          onChange={(evt) => setText(evt.target.value)}
        ></textarea>
      </div>
    </section>
  );
}
