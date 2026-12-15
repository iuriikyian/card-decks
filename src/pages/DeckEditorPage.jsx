import { useState, useRef, use } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Deck from "../models/Deck";
import Modal from "../components/Modal";
import AppHeader from "../components/AppHeader";
import { DecksContext } from "../store/decks-context";
import { uploadFile } from "../utils/FileUtils";
import "./DeckEditorPage.css";

const PLACEHOLDER_TEXT = [
  "deck-name",
  "==",
  "card 1 front side lines",
  "--",
  "card 1 back side lines",
  "==",
  "card 2 front side lines",
  "--",
  "card 2 back side lines",
  "==",
].join("\n");
export default function DeckEditorPage() {
  const params = useParams();
  const { createDeck, saveDeck, deleteDeck, getDeck } = use(DecksContext);
  const navigate = useNavigate();
  let deck;
  if (params.deckId) {
    deck = getDeck(params.deckId);
  }
  if (deck === undefined) {
    throw Error(`Deck is not found for id: ${params.deckId}`);
  }

  const [text, setText] = useState(deck ? deck.toText() : "");
  const modal = useRef();

  function onSave() {
    const deck = Deck.fromText(text);
    if (params.deckId) {
      saveDeck(deck);
      navigate("../deck/" + deck);
    } else {
      createDeck(deck);
      navigate("..");
    }
  }

  function confirmDeletion() {
    modal.current.open();
  }

  function onDeleteDeck() {
    modal.current.close();
    deleteDeck(deck.id);
    navigate("..");
  }

  async function onDeckImport() {
    const data = await uploadFile();
    const importDeck = Deck.fromText(data);
    if (data) {
      const existingDeck = Deck.fromText(text);
      if (existingDeck.cards.length === 0) {
        setText(data);
      } else {
        existingDeck.cards = [...existingDeck.cards, ...importDeck.cards];
        setText(existingDeck.toText());
      }
    }
  }

  const menuItems = [
    {
      label: "save",
      onClick: onSave,
    },
    {
      label: "delete",
      onClick: confirmDeletion,
    },
    {
      label: "import",
      onClick: onDeckImport,
    },
  ];

  function onBack() {
    if (params.deckId) {
      navigate("..", { relative: "path" });
    } else {
      navigate("..");
    }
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

      <AppHeader
        onBack={onBack}
        menuItems={menuItems}
        subTitle={deck ? deck.name : "<< new deck >>"}
      ></AppHeader>
      <main>
        <section className="deck-editor">
          <div className="content">
            <textarea
              placeholder={PLACEHOLDER_TEXT}
              value={text}
              onChange={(evt) => setText(evt.target.value)}
            ></textarea>
          </div>
        </section>
      </main>
    </>
  );
}
