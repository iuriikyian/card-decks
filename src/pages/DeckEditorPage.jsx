import { useState } from "react";
import { useNavigate, useLoaderData } from "react-router-dom";
import Deck from "../models/Deck";
import { create_uuid } from "../utils/uuid";
import AppHeader from "../components/AppHeader";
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
    isNew: true,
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
    isNew: true,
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
    isNew: true,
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
  const navigate = useNavigate();

  const [text, setText] = useState(data.text);
  const [changed, setChanged] = useState(data.isNew ? true : false);

  function onSave() {
    const deck = Deck.fromText(text);
    getStorage().save(deck);
    navigate(data.savePath(deck));
  }

  function onBack() {
    navigate(data.backPath);
  }

  function onChanged(evt) {
    const changedText = evt.target.value;
    setText(changedText);
    setChanged(changedText !== data.text);
  }

  const rightButton = (
    <button
      className={classes.saveButton}
      onClick={onSave}
      data-testid="save-button"
      disabled={!changed}
    >
      Save & Close
    </button>
  );

  return (
    <>
      <AppHeader
        subTitle={data.title}
        onBack={onBack}
        onSave={onSave}
        rightButton={rightButton}
      ></AppHeader>
      <main className={classes.editor}>
        <div className={classes.content}>
          <textarea
            placeholder={PLACEHOLDER_TEXT}
            value={text}
            onChange={onChanged}
          ></textarea>
        </div>
      </main>
    </>
  );
}
