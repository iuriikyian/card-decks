import { useState } from "react";
import { useLoaderData, useNavigate } from "react-router-dom";

import AppHeader from "../components/AppHeader";
import Modal from "../components/Modal";
import DeckView from "../components/DeckView";

import { downloadFilePicker } from "../utils/FileUtils";
import { getStorage } from "../storage";

import classes from "./DeckViewPage.module.css";

export function loader({ params }) {
  const storage = getStorage();
  const deck = storage.load(params.deckId);
  if (deck === undefined) {
    throw new Error(`deck is not found for id: ${params.deckId}`);
  }
  const deckState = storage.load_state(params.deckId);
  return {
    deck,
    deckState,
    settings: storage.load_settings(),
  };
}

export default function DeckViewPage() {
  const data = useLoaderData();
  const navigate = useNavigate();
  const [deck, setDeck] = useState(data.deck);
  const [deckState, setDeckState] = useState(data.deckState);
  const [modalIsVisible, setModalIsVisible] = useState(false);

  const cards = deck.cards;
  const count = Array.isArray(cards) ? cards.length : 0;

  if (count === 0) {
    const menuItems = [
      { label: "commands", isSeparator: true },
      { label: "edit", onClick: () => navigate("edit") },
    ];
    return (
      <>
        <AppHeader
          menuItems={menuItems}
          onBack={onBack}
          subTitle={deck.name}
        ></AppHeader>
        <main className={classes.empty}>No cards to show.</main>
      </>
    );
  }

  function selectDeckReviewMode(reviewMode) {
    setDeckState((prev) => {
      const newState = prev.clone();
      newState.reviewMode = reviewMode;
      return newState;
    });
  }

  function onChangeSelection(command) {
    if (command === "clear") {
      setDeckState((prev) => prev.clone(true));
    } else if (command === "select-all") {
      setDeckState((prev) => prev.clone().selectAll(deck.cards));
    } else if (command === "invert") {
      setDeckState((prev) => prev.clone().invertSelection(deck.cards));
    }
  }

  function shuffleCurrentDeckCards() {
    setDeck((prev) => prev.clone().shuffleCards());
  }

  async function onExport() {
    await downloadFilePicker(deck.toText(), `${deck.name}.cards-stack.txt`);
  }

  function onExportEmail() {
    const subject = `cards deck: ${deck.name}`;
    const body = deck.toText(false);
    const href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.open(href, "_blank", "noopener,noreferrer");
  }

  async function onExportToClipboard() {
    const body = deck.toText(false);
    await navigator.clipboard.writeText(body);
  }

  function onMoveSelectedCards() {
    getStorage().save_state(deck.id, deckState);
    navigate("move");
  }

  function onToggleSelection(cardsSides) {
    setDeckState((prev) => {
      const state = prev.clone();
      state.setSelected(cardsSides, !prev.isSelected(cardsSides));
      return state;
    });
  }

  function confirmDeletion() {
    setModalIsVisible(true);
  }

  function onDeleteDeck() {
    setModalIsVisible(false);
    const storage = getStorage();
    storage.remove(deck.id);
    storage.remove_state(deck.id);
    navigate("/");
  }

  function onModalEscapeClose() {
    setModalIsVisible(false);
  }

  const menuItems = [
    { label: "review-mode", isSeparator: true },
    {
      label: "front side",
      checked: deckState.reviewMode === "front",
      onClick: () => selectDeckReviewMode("front"),
    },
    {
      label: "back side",
      checked: deckState.reviewMode === "back",
      onClick: () => selectDeckReviewMode("back"),
    },
    {
      label: "mixed sides",
      checked: deckState.reviewMode == "mixed",
      onClick: () => selectDeckReviewMode("mixed"),
    },
    { label: "selection", isSeparator: true },
    { label: "select all", onClick: () => onChangeSelection("select-all") },
    { label: "invert selection", onClick: () => onChangeSelection("invert") },
    { label: "clear selection", onClick: () => onChangeSelection("clear") },
    {
      label: "move selected",
      onClick: onMoveSelectedCards,
    },
    { label: "commands", isSeparator: true },
    { label: "shuffle", onClick: shuffleCurrentDeckCards },
    { label: "edit", onClick: () => navigate("edit") },
    { label: "delete", onClick: confirmDeletion },
    { label: "export as File", onClick: onExport },
    { label: "export as Email", onClick: onExportEmail },
    { label: "export to Clipboard", onClick: onExportToClipboard },
  ];

  function onBack() {
    const storage = getStorage();
    storage.save(deck);
    getStorage().save_state(deck.id, deckState);
    navigate("../..");
  }

  return (
    <>
      <Modal open={modalIsVisible} onClose={onModalEscapeClose}>
        <header>
          <h2>Confirmation</h2>
        </header>
        <section className={classes.modalDelete}>
          <p>Delete cards deck "{deck.name}"?</p>
          <form method="dialog" className={classes.modalForm}>
            <button>Cancel</button>
            <button type="button" onClick={onDeleteDeck}>
              Delete
            </button>
          </form>
        </section>
      </Modal>

      <AppHeader
        menuItems={menuItems}
        onBack={onBack}
        subTitle={deck.name}
      ></AppHeader>
      <DeckView
        deckCards={deck.cards}
        deckState={deckState}
        onToggleSelection={onToggleSelection}
        loop
        showControls={!data.settings.hideNavigationButtons}
        isMarkdown={data.settings.renderMarkdown}
      />
    </>
  );
}
