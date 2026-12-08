import { useState, useRef, useImperativeHandle } from "react";
import "./CardStackEditor.css";
import CardsStack from "../utils/CardsStack";

export default function CardStackEditor({ cardsStack, ref }) {
  console.log("CardStackEditor render");
  const [text, setText] = useState(cardsStack ? cardsStack.toText() : "");
  const textarea = useRef();

  useImperativeHandle(ref, () => {
    return {
      getCardsStack() {
        return CardsStack.fromText(text);
      },
      setCardsStack(cardsStack) {
        setText(cardsStack ? cardsStack.toText() : "");
      },
    };
  }, [text]);

  return (
    <section className="card-stack-editor">
      <div className="content">
        <textarea
          ref={textarea}
          value={text}
          onChange={(evt) => setText(evt.target.value)}
        ></textarea>
      </div>
    </section>
  );
}
