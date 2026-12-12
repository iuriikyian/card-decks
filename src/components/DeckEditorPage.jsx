import { useState, useRef, use } from "react";
import Deck from "../utils/Deck";
import Modal from "./Modal";
import "./DeckEditorPage.css";
import AppHeader from "./AppHeader";
import { DecksContext } from "../store/decks-context";
import { PAGE, PageContext } from "../store/page-context";
import { uploadFile } from "../utils/FileUtils";

export default function DeckEditorPage() {
  const { selectPage } = use(PageContext);
  const { createDeck, saveDeck, currentDeck, selectCurrentDeck, deleteDeck } =
    use(DecksContext);
  const [text, setText] = useState(currentDeck ? currentDeck.toText() : "");
  const modal = useRef();

  function onSave() {
    const deck = Deck.fromText(text);
    if (currentDeck) {
      saveDeck(deck);
      selectCurrentDeck(deck.id);
      selectPage(PAGE.VIEW_DECK);
    } else {
      createDeck(deck);
      selectPage(PAGE.HOME);
    }
  }

  function confirmDeletion() {
    modal.current.open();
  }

  function onDeleteDeck() {
    modal.current.close();
    deleteDeck(currentDeck.id);
    selectCurrentDeck(null);
    selectPage(PAGE.HOME);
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
    selectPage(currentDeck ? PAGE.VIEW_DECK : PAGE.HOME);
  }

  return (
    <>
      <Modal ref={modal}>
        <header>
          <h2>Confirmation</h2>
        </header>
        <section className="modal-delete">
          <p>
            Delete cards stack {currentDeck ? "'" + currentDeck.name + "'" : ""}
            ?
          </p>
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
        subTitle={currentDeck ? currentDeck.name : "<< new deck >>"}
      ></AppHeader>
      <main>
        <section className="deck-editor">
          <div className="content">
            <textarea
              value={text}
              onChange={(evt) => setText(evt.target.value)}
            ></textarea>
          </div>
        </section>
      </main>
    </>
  );
}
