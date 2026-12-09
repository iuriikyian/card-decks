import { useState, useRef } from "react";
import "./App.css";
import AppHeader from "./components/AppHeader";
import CardStacksList from "./components/CardStacksList";
import CardStackEditor from "./components/CardStackEditor";
import CardsStackView from "./components/CardsStackView";
import CardsStorage from "./storage/CardsStorage";
import { downloadFilePicker, uploadFile } from "./utils/FileUtils";
import CardsStack from "./utils/CardsStack";
import HelpPage from "./components/HelpPage";

const storage = new CardsStorage("word-card-decks", localStorage);
storage.update_index();

const PAGE = {
  TO_INIT: "",
  HOME: "home",
  VIEW_CARDS_STACK: "view-cards-stack",
  EDIT_CARDS_STACK: "edit-cards-stack",
  HELP: "help",
};

function App() {
  const [cardStacksIndex, setCardStacksIndex] = useState(storage.load_index());
  const [currentStack, setCurrentStack] = useState();
  const [currentStackReviewMode, setCurrentStackReviewMode] = useState("front");
  const [page, setPage] = useState({
    name: PAGE.TO_INIT,
    menuItems: [],
  });
  const cardsStackEditor = useRef();

  function onOpenCreateCardsStack() {
    setCurrentStack(null);
    setPage_Edit();
  }

  function onSaveCreatedCardsStack() {
    const cardsStack = cardsStackEditor.current.getCardsStack();
    storage.save(cardsStack);
    setCardStacksIndex(storage.get_index());
    setPage_Home();
  }

  function onOpenCardsStack(stackId) {
    const currentCardsStack = storage.load(stackId);
    setCurrentStack(currentCardsStack);
    setPage_View(stackId);
  }

  function onDeleteCardsStack() {
    const stackId = currentStack.id;
    storage.remove(stackId);
    setCardStacksIndex(storage.get_index());
    setPage_Home();
  }

  async function onBackup() {
    const index = storage.get_index();
    const stacks = Object.keys(index).map((stackId) => {
      return storage.load(stackId).toText();
    });
    const content = stacks.join("\n**\n");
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
        const cardsStack = CardsStack.fromText(chunk);
        storage.save(cardsStack);
      });
      setCardStacksIndex(storage.get_index());
    }
  }

  function setPage_Home() {
    setPage(() => ({
      name: PAGE.HOME,
      menuItems: [
        { label: "create", onClick: () => onOpenCreateCardsStack() },
        { label: "help", onClick: setPage_Help },
        { label: "backup", isSeparator: true },
        { label: "create backup", onClick: onBackup },
        { label: "restore from backup", onClick: onRestore },
      ],
    }));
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

  function setPage_Edit(stackId) {
    const menuItems = [
      {
        label: "save",
        onClick: () =>
          stackId ? onSaveEditedCardsStack(stackId) : onSaveCreatedCardsStack(),
      },
    ];
    if (stackId) {
      menuItems.push({
        label: "delete",
        onClick: () => cardsStackEditor.current.confirmDeletion(),
      });
    } else {
      menuItems.push({
        label: "import",
        onClick: () => onImportCardsStack(),
      });
    }
    setPage(() => ({
      name: PAGE.EDIT_CARDS_STACK,
      menuItems: menuItems,
    }));
  }

  async function onImportCardsStack() {
    const data = await uploadFile();
    if (data) {
      const cardsStack = CardsStack.fromText(data);
      setCurrentStack(cardsStack);
      cardsStackEditor.current.setCardsStack(cardsStack);
    }
  }

  async function onExportCurrentStack(stackId) {
    const currentCardsStack = storage.load(stackId);
    await downloadFilePicker(
      currentCardsStack.toText(),
      `${currentCardsStack.name}.cards-stack.txt`,
    );
  }

  function setPage_View(stackId) {
    setPage({
      name: PAGE.VIEW_CARDS_STACK,
      menuItems: [
        { label: "review-mode", isSeparator: true },
        {
          label: "front side",
          checked: true,
          onClick: () => onSetCardsReviewMode("front"),
        },
        { label: "back side", onClick: () => onSetCardsReviewMode("back") },
        { label: "mixed sides", onClick: () => onSetCardsReviewMode("mixed") },
        { label: "commands", isSeparator: true },
        { label: "shuffle", onClick: onShuffleCards },
        { label: "edit", onClick: () => onOpenEditCardsStack(stackId) },
        { label: "export", onClick: () => onExportCurrentStack(stackId) },
      ],
    });
  }

  function onSaveEditedCardsStack(stackId) {
    const cardsStack = cardsStackEditor.current.getCardsStack();
    console.log(cardsStack);
    if (currentStack.id != cardsStack.id) {
      // update id if it is changed
      storage.remove(currentStack.id);
    }
    storage.save(cardsStack);
    setCardStacksIndex(storage.get_index());
    setCurrentStack(cardsStack);
    setPage_View(stackId);
  }

  function onOpenEditCardsStack(stackId) {
    const currentCardsStack = storage.load(stackId);
    setCurrentStack(currentCardsStack);
    setPage_Edit(stackId);
  }

  function onShuffleCards() {
    setCurrentStack((prev) => {
      const newStack = prev.clone();
      newStack.shuffleCards();
      return newStack;
    });
  }

  function onSetCardsReviewMode(mode) {
    setCurrentStackReviewMode(mode);
    setPage((prev) => {
      return {
        ...prev,
        menuItems: prev.menuItems.map((item) => {
          if (item.label.startsWith(mode)) {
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

  function onHeaderBack() {
    if (page.name === PAGE.VIEW_CARDS_STACK || page.name === PAGE.HELP) {
      return setPage_Home();
    } else if (page.name === PAGE.EDIT_CARDS_STACK) {
      if (currentStack) {
        return setPage_View(currentStack.id);
      } else {
        return setPage_Home();
      }
    }
  }

  return (
    <>
      <AppHeader
        onBack={
          page.name === PAGE.VIEW_CARDS_STACK ||
          page.name === PAGE.EDIT_CARDS_STACK ||
          page.name === PAGE.HELP
            ? onHeaderBack
            : undefined
        }
        menuItems={page.menuItems}
      ></AppHeader>
      <main>
        {page.name === PAGE.HOME && (
          <CardStacksList
            cardStacksIndex={cardStacksIndex}
            onCreateCardsStack={onOpenCreateCardsStack}
            onOpenCardsStack={onOpenCardsStack}
          />
        )}
        {page.name === PAGE.EDIT_CARDS_STACK && (
          <CardStackEditor
            ref={cardsStackEditor}
            cardsStack={currentStack}
            onDelete={onDeleteCardsStack}
          />
        )}
        {page.name === PAGE.VIEW_CARDS_STACK && (
          <CardsStackView
            cards={currentStack.cards}
            loop={true}
            viewMode={currentStackReviewMode}
          />
        )}
        {page.name === PAGE.HELP && <HelpPage />}
      </main>
    </>
  );
}

export default App;
