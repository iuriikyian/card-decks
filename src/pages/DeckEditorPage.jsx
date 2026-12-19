import { useState, useRef, use } from "react";
import { useNavigate, useLoaderData } from "react-router-dom";
import Deck from "../models/Deck";
import { create_uuid } from "../utils/uuid";
import Modal from "../components/Modal";
import AppHeader from "../components/AppHeader";
import { DecksContext } from "../store/decks-context";
import { getStorage } from "../storage/index";

import classes from "./DeckEditorPage.module.css";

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

function loader_new() {
  return {
    title: "<< new deck >>",
    text: "",
    backPath: "..",
    savePath: (deck) => deck.id,
  };
}

function loader_edit({ params }) {
  const deck = getStorage().load(params.deckId);
  if (deck === undefined) {
    throw Error(`Deck is not found for id: ${params.deckId}`);
  }
  return {
    title: deck.name,
    text: deck.toText(),
    backPath: "..",
    savePath: () => "..",
  };
}

function loader_newImport() {
  const deck = getStorage().load_import();
  if (deck === undefined) {
    throw Error("Deck to import is not found");
  }
  return {
    title: deck.name,
    text: deck.toText(),
    backPath: "../..",
    savePath: (deck) => `../${deck.id}`,
  };
}

function loader_mergeImport({ params }) {
  const storage = getStorage();
  let deck;
  if (params.deckId) {
    deck = storage.load(params.deckId);
  }
  if (deck === undefined) {
    throw Error(`Deck is not found for id: ${params.deckId}`);
  }
  const deckToImport = storage.load_import();
  if (deckToImport === undefined) {
    throw Error("Deck to import is not found");
  }
  deck.cards = [...deck.cards, ...deckToImport.cards];
  return {
    title: deck.name,
    text: deck.toText(),
    backPath: "..",
    savePath: () => "../../..",
  };
}

function loader_move({ params }) {
  const storage = getStorage();
  let sourceDeck;
  if (params.deckId) {
    sourceDeck = storage.load(params.deckId);
  }
  if (sourceDeck === undefined) {
    throw Error(`Source deck is not found for id: ${params.deckId}`);
  }
  const deck = storage.load(params.targetDeckId);
  if (deck === undefined) {
    throw Error(`Deck is not found for id: ${params.targetDeckId}`);
  }

  const sourceDeckState = storage.load_state(params.deckId);
  deck.cards = [
    ...deck.cards,
    ...sourceDeckState.getSelectCards(sourceDeck.cards),
  ];
  sourceDeck.cards = sourceDeckState.getNotSelectCards(sourceDeck.cards);
  storage.save(sourceDeck);
  storage.save_state(params.deckId, sourceDeckState.clone(true));

  return {
    title: deck.name,
    text: deck.toText(),
    backPath: "../..",
    savePath: () => `../../../${sourceDeck.id}`,
  };
}

function loader_moveNew({ params }) {
  const storage = getStorage();
  const sourceDeck = storage.load(params.deckId);
  if (sourceDeck === undefined) {
    throw Error(`Source deck is not found for id: ${params.deckId}`);
  }
  const sourceDeckState = storage.load_state(params.deckId);
  const deck = new Deck(create_uuid(), "", []);
  deck.cards = sourceDeckState.getSelectCards(sourceDeck.cards);
  sourceDeck.cards = sourceDeckState.getNotSelectCards(sourceDeck.cards);
  storage.save(sourceDeck);
  storage.save_state(params.deckId, sourceDeckState.clone(true));

  return {
    title: "<< new deck >>",
    text: deck.toText(),
    backPath: "../..",
    savePath: () => "../..",
  };
}
const loaders_map = {
  new: loader_new,
  edit: loader_edit,
  "new-import": loader_newImport,
  "merge-import": loader_mergeImport,
  move: loader_move,
  "move-new": loader_moveNew,
};

// modes: new|edit(default)|new-import|merge-import|move-import
export function loaderFactory(mode) {
  return loaders_map[mode];
}

export default function DeckEditorPage() {
  const data = useLoaderData();

  const { reloadDecksIndex } = use(DecksContext);
  const navigate = useNavigate();

  const [text, setText] = useState(data.text);
  const [deckTitle, setDeckTitle] = useState(data.title);
  const modal = useRef();

  function onSave() {
    const deck = Deck.fromText(text);
    getStorage().save(deck);
    reloadDecksIndex();

    navigate(data.savePath(deck));
  }

  function confirmDeletion() {
    const deck = Deck.fromText(text);
    setDeckTitle(deck.name);
    modal.current.open();
  }

  function onDeleteDeck() {
    modal.current.close();
    const deck = Deck.fromText(text);
    loaderFactory.remove(deck.id);
    loaderFactory.remove_state(deck.id);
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
    navigate(data.backPath);
  }

  return (
    <>
      <Modal ref={modal}>
        <header>
          <h2>Confirmation</h2>
        </header>
        <section className={classes.modalDelete}>
          <p>Delete cards decl "{deckTitle}"?</p>
          <form method="dialog" className={classes.modalForm}>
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
        subTitle={deckTitle}
      ></AppHeader>
      <main className={classes.editor}>
        <div className={classes.content}>
          <textarea
            placeholder={PLACEHOLDER_TEXT}
            value={text}
            onChange={(evt) => setText(evt.target.value)}
          ></textarea>
        </div>
      </main>
    </>
  );
}
