import { useState, useRef } from "react";
import "./App.css";
import AppHeader from "./components/AppHeader";
import DeckEditorPage from "./components/DeckEditorPage";
import DeckViewPage from "./components/DeckViewPage";
import DecksStorage from "./storage/DecksStorage";
import { downloadFilePicker, uploadFile } from "./utils/FileUtils";
import Deck from "./utils/Deck";
import HelpPage from "./components/HelpPage";
import TargetDeckSelectionPage from "./components/TargetDeckSelectionPage";
import DecksListPage from "./components/DecksListPage";

const storage = new DecksStorage("word-card-decks", localStorage);
storage.update_index();

const PAGE = {
  TO_INIT: "",
  HOME: "home",
  VIEW_DECK: "view-deck",
  EDIT_DECK: "edit-deck",
  HELP: "help",
  SELECT_DECK: "select-deck",
};

function App() {
  const [decksIndex, setDecksIndex] = useState(storage.load_index());
  const [currentDeck, setCurrentDeck] = useState();
  const [currentDeckState, setCurrentDeckState] = useState();
  const [page, setPage] = useState({
    name: PAGE.TO_INIT,
    menuItems: [],
    subTitle: null,
  });
  const deckEditorPage = useRef();

  function onOpenCreateDeck() {
    setCurrentDeck(null);
    setPage_Edit(null, "new deck");
  }

  function onSaveCreatedDeck() {
    const deck = deckEditorPage.current.getDeck();
    storage.save(deck, 0);
    setDecksIndex(storage.get_index());
    setPage_Home();
  }

  function onOpenDeck(deckId) {
    const currentDeck = storage.load(deckId);
    setCurrentDeck(currentDeck);
    const currentDeckState = storage.load_state(deckId);
    setCurrentDeckState(currentDeckState);
    setPage_View(deckId, currentDeckState.reviewMode, currentDeck.name);
  }

  function onDeleteDeck() {
    storage.remove(currentDeck.id);
    setDecksIndex(storage.get_index());
    setPage_Home();
  }

  async function onBackup() {
    const index = storage.get_index();
    const decks = Object.keys(index).map((deckId) => {
      return storage.load(deckId).toText();
    });
    const content = decks.join("\n**\n");
    await downloadFilePicker(content, "cards-stacks.backup.txt");
  }

  async function onRestore() {
    const data = await uploadFile();
    if (data) {
      const chunks = data
        .split(/^\*\*.*$/m) // cut at lines starting with **
        .map((chunk) => chunk.trim())
        .filter((chunk) => chunk !== "");
      chunks.forEach((chunk) => {
        const deck = Deck.fromText(chunk);
        storage.save(deck);
      });
      setDecksIndex(storage.get_index());
    }
  }

  function setPage_Home() {
    setPage(() => ({
      name: PAGE.HOME,
      menuItems: [
        { label: "create", onClick: () => onOpenCreateDeck() },
        { label: "help", onClick: setPage_Help },
        { label: "backup", isSeparator: true },
        { label: "create backup", onClick: onBackup },
        { label: "restore from backup", onClick: onRestore },
      ],
    }));
  }

  function setPage_Select() {
    setPage(() => ({
      name: PAGE.SELECT_DECK,
      menuItems: undefined,
    }));
  }

  function onTargetDeckSelected(targetDeckId) {
    console.log("target: ", targetDeckId);
    setCurrentDeck((prev) => {
      const targetDeck = storage.load(targetDeckId);
      const sourceCards = [];
      prev.cards.forEach((card) => {
        if (currentDeckState.selected(card)) {
          if (!targetDeck.hasCard(card)) {
            targetDeck.cards.push(card);
          }
        } else {
          sourceCards.push(card);
        }
      });
      storage.save(targetDeck);
      const newDeck = prev.clone();
      newDeck.cards = sourceCards;
      storage.save(newDeck);
      return newDeck;
    });
    setCurrentDeckState((prev) => {
      const newState = prev.clone(true);
      storage.save_state(targetDeckId, newState);
      return newState;
    });
    setDecksIndex(storage.get_index());
    setPage_View(currentDeck.id, currentDeckState.reviewMode, currentDeck.name);
  }

  function setPage_Help() {
    setPage(() => ({
      name: PAGE.HELP,
      menuItems: undefined,
    }));
  }

  if (page.name === PAGE.TO_INIT) {
    setPage_Home();
  }

  function setPage_Edit(deckId, subTitle) {
    const menuItems = [
      {
        label: "save",
        onClick: () =>
          deckId ? onSaveEditedDeck(deckId) : onSaveCreatedDeck(),
      },
    ];
    if (deckId) {
      menuItems.push({
        label: "delete",
        onClick: () => deckEditorPage.current.confirmDeletion(),
      });
    } else {
      menuItems.push({
        label: "import",
        onClick: () => onImportCardsStack(),
      });
    }
    setPage(() => ({
      name: PAGE.EDIT_DECK,
      subTitle: subTitle,
      menuItems: menuItems,
    }));
  }

  async function onImportCardsStack() {
    const data = await uploadFile();
    if (data) {
      const deck = Deck.fromText(data);
      setCurrentDeck(deck);
      deckEditorPage.current.setDeck(deck);
    }
  }

  async function onExportCurrentStack(stackId) {
    const currentCardsStack = storage.load(stackId);
    await downloadFilePicker(
      currentCardsStack.toText(),
      `${currentCardsStack.name}.cards-stack.txt`,
    );
  }

  function setPage_View(deckId, reviewMode, subTitle) {
    // const mode = currentStackState.reviewMode;
    setPage({
      name: PAGE.VIEW_DECK,
      subTitle: subTitle,
      menuItems: [
        { label: "review-mode", isSeparator: true },
        {
          label: "front side",
          checked: reviewMode === "front",
          onClick: () => onSetCardsReviewMode("front"),
        },
        {
          label: "back side",
          checked: reviewMode === "back",
          onClick: () => onSetCardsReviewMode("back"),
        },
        {
          label: "mixed sides",
          checked: reviewMode == "mixed",
          onClick: () => onSetCardsReviewMode("mixed"),
        },
        { label: "commands", isSeparator: true },
        { label: "shuffle", onClick: onShuffleCards },
        { label: "edit", onClick: () => onOpenEditDeck(deckId) },
        {
          label: "move selected",
          onClick: setPage_Select,
        },
        { label: "export", onClick: () => onExportCurrentStack(deckId) },
      ],
    });
  }

  function onSaveEditedDeck(deckId) {
    const deck = deckEditorPage.current.getDeck();
    console.log(deck);
    if (currentDeck.id != deck.id) {
      // update id if it is changed
      storage.remove(currentDeck.id);
    }
    storage.save(deck);
    setDecksIndex(storage.get_index());
    setCurrentDeck(deck);
    setPage_View(deckId, currentDeckState.reviewMode, deck.name);
  }

  function onOpenEditDeck(deckId) {
    const currentDeck = storage.load(deckId);
    setCurrentDeck(currentDeck);
    setPage_Edit(deckId, currentDeck.name);
  }

  function onShuffleCards() {
    setCurrentDeck((prev) => {
      const newDeck = prev.clone();
      newDeck.shuffleCards();
      return newDeck;
    });
  }

  function onSetCardsReviewMode(viewMode) {
    onViewModeChanged(viewMode);
    setPage((prev) => {
      return {
        ...prev,
        menuItems: prev.menuItems.map((item) => {
          if (item.label.startsWith(viewMode)) {
            return {
              ...item,
              checked: true,
            };
          } else {
            return {
              ...item,
              checked: false,
            };
          }
        }),
      };
    });
  }

  function onCardSelectionChanged(cardSides) {
    setCurrentDeckState((prev) => {
      const state = prev.clone();
      state.setSelected(cardSides, !prev.selected(cardSides));
      return state;
    });
  }

  function onViewModeChanged(viewMode) {
    setCurrentDeckState((prev) => {
      const state = prev.clone();
      state.reviewMode = viewMode;
      return state;
    });
  }

  function onHeaderBack() {
    if (page.name === PAGE.VIEW_DECK) {
      storage.save_state(currentDeck.id, currentDeckState);
      setDecksIndex(storage.get_index());
      return setPage_Home();
    } else if (page.name == PAGE.SELECT_DECK) {
      return setPage_View(
        currentDeck.id,
        currentDeckState.reviewMode,
        currentDeck.name,
      );
    } else if (page.name === PAGE.HELP) {
      return setPage_Home();
    } else if (page.name === PAGE.EDIT_DECK) {
      if (currentDeck) {
        return setPage_View(
          currentDeck.id,
          currentDeckState.reviewMode,
          currentDeck.name,
        );
      } else {
        return setPage_Home();
      }
    }
  }

  const selectedCardsCount = currentDeckState
    ? currentDeckState.getSelectedCount()
    : 0;

  return (
    <>
      <AppHeader
        onBack={
          page.name === PAGE.VIEW_DECK ||
          page.name === PAGE.EDIT_DECK ||
          page.name === PAGE.SELECT_DECK ||
          page.name === PAGE.HELP
            ? onHeaderBack
            : undefined
        }
        menuItems={page.menuItems}
        subTitle={page.subTitle}
      ></AppHeader>
      <main>
        {page.name === PAGE.HOME && (
          <DecksListPage
            decksIndex={decksIndex}
            onCreateDeck={onOpenCreateDeck}
            onOpenDeck={onOpenDeck}
          />
        )}
        {page.name === PAGE.EDIT_DECK && (
          <DeckEditorPage
            ref={deckEditorPage}
            deck={currentDeck}
            onDelete={onDeleteDeck}
          />
        )}
        {page.name === PAGE.VIEW_DECK && (
          <DeckViewPage
            cards={currentDeck.cards}
            loop={true}
            onChangedSelection={onCardSelectionChanged}
            onChangedViewMode={onViewModeChanged}
            deckState={currentDeckState}
          />
        )}
        {page.name == PAGE.SELECT_DECK && (
          <TargetDeckSelectionPage
            decksIndex={decksIndex}
            sourceDeckId={currentDeck.id}
            cardsCount={selectedCardsCount}
            onSelected={onTargetDeckSelected}
          />
        )}
        {page.name === PAGE.HELP && <HelpPage />}
      </main>
    </>
  );
}

export default App;
