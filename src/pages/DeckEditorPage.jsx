import { useState, useRef, use, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Deck, { create_uuid } from "../models/Deck";
import Modal from "../components/Modal";
import AppHeader from "../components/AppHeader";
import { DecksContext } from "../store/decks-context";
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

// modes: new|edit(default)|new-import|merge-import|move-import
export default function DeckEditorPage({ mode = "edit" }) {
  const params = useParams();
  const {
    createDeck,
    saveDeck,
    deleteDeck,
    getDeck,
    deckToImport,
    moveSelectedCards,
  } = use(DecksContext);
  const navigate = useNavigate();

  let deck;
  if (mode === "edit") {
    if (params.deckId) {
      deck = getDeck(params.deckId);
    }
    if (deck === undefined) {
      throw Error(`Deck is not found for id: ${params.deckId}`);
    }
  } else if (mode === "new-import") {
    if (deckToImport === undefined) {
      throw Error("Deck to import is not found");
    }
    deck = deckToImport.clone();
  } else if (mode === "merge-import") {
    if (params.deckId) {
      deck = getDeck(params.deckId);
    }
    if (deck === undefined) {
      throw Error(`Deck is not found for id: ${params.deckId}`);
    }
    if (deckToImport === undefined) {
      throw Error("Deck to import is not found");
    }
    deck.cards = [...deck.cards, ...deckToImport.cards];
  } else if (mode === "move") {
    deck = getDeck(params.targetDeckId);
    if (deck === undefined) {
      throw Error(`Deck is not found for id: ${params.targetDeckId}`);
    }
  } else if (mode === "move-new") {
    deck = new Deck("new-deck", create_uuid(), []);
    saveDeck(deck);
    moveSelectedCards(params.deckId, deck.id);
    deck = getDeck(deck.id);
  } else {
    console.log("TODO: handle unknown state");
  }

  const [text, setText] = useState(deck ? deck.toText() : "");
  const modal = useRef();

  useEffect(() => {
    if (mode === "move") {
      let sourceDeck;
      if (params.deckId) {
        sourceDeck = getDeck(params.deckId);
      }
      if (sourceDeck === undefined) {
        console.error(`Source deck is not found for id: ${params.deckId}`);
      }
      let deck = getDeck(params.targetDeckId);
      if (deck === undefined) {
        console.error(`Deck is not found for id: ${params.targetDeckId}`);
      }
      const movedCardsCount = moveSelectedCards(
        params.deckId,
        params.targetDeckId,
      );
      if (movedCardsCount === 0) {
        return;
      }
      deck = getDeck(params.targetDeckId);
      const cardText = deck.toText();
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setText(cardText);
    }
    if (mode === "move-new") {
      let deck = new Deck("new-deck", create_uuid(), []);
      saveDeck(deck);
      const movedCardsCount = moveSelectedCards(params.deckId, deck.id);
      if (movedCardsCount === 0) {
        return;
      }
      deck = getDeck(deck.id);
      const cardText = deck.toText();
      setText(cardText);
    }
  }, [params, getDeck, saveDeck, mode, moveSelectedCards, text]);

  function onSave() {
    const deck = Deck.fromText(text);
    if (params.deckId) {
      saveDeck(deck);
    } else {
      createDeck(deck);
    }
    if (mode === "new") {
      navigate(deck.id);
    }
    if (mode === "edit") {
      navigate("..");
    }
    if (mode == "new-import") {
      navigate(`../${deck.id}`);
    }
    if (mode == "merge-import") {
      navigate("..");
    }
    if (mode == "move") {
      navigate("../..");
    }
    if (mode == "move-new") {
      navigate("../..");
    }
  }

  function confirmDeletion() {
    modal.current.open();
  }

  function onDeleteDeck() {
    modal.current.close();
    deleteDeck(deck.id);
    navigate("/");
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
  ];

  function onBack() {
    if (mode === "new") {
      navigate("..");
    }
    if (mode === "edit") {
      navigate("..");
    }
    if (mode === "new-import") {
      navigate("../..");
    }
    if (mode === "merge-import") {
      navigate("../../..");
    } else if (mode === "move-import") {
      navigate(`../../${params.sourceDeckId}`);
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
