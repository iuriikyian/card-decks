import { useState } from "react";
import "./App.css";
import AppHeader from "./components/AppHeader";
import CardStacksList from "./components/CardStacksList";
import CardStackEditor from "./components/CardStackEditor";
import CardsStackView from "./components/CardsStackView";
import CardsStorage from "./storage/CardsStorage";

const storage = new CardsStorage("word-card-decks", localStorage);
storage.update_index();

function App() {
  const [cardStacksIndex, setCardStacksIndex] = useState(storage.load_index());
  const [currentStack, setCurrentStack] = useState(-1);
  const [page, setPage] = useState("home");

  function onOpenCreateCardsStack() {
    setCurrentStack(null);
    setPage("edit-cards-stack");
  }

  function onOpenEditCardsStack(stackId) {
    const currentCardsStack = storage.load(stackId);
    setCurrentStack(currentCardsStack);
    setPage("edit-cards-stack");
  }

  function onOpenCardsStack(stackId) {
    const currentCardsStack = storage.load(stackId);
    setCurrentStack(currentCardsStack);
    setPage("view-cards-stack");
  }

  function onSaveCardsStack(cardsStack) {
    console.log(cardsStack);
    if (currentStack) {
      // update
      if (currentStack.id != cardsStack.id) {
        storage.remove(currentStack.id);
      }
    }
    storage.save(cardsStack);
    setCardStacksIndex(storage.get_index());
    setPage("home");
  }

  return (
    <>
      <AppHeader
        onCreate={onOpenCreateCardsStack}
        onBack={() => setPage("home")}
        mode={
          page === "home"
            ? "show-add"
            : page === "view-cards-stack" || page === "edit-cards-stack"
              ? "show-back"
              : ""
        }
      ></AppHeader>
      <main>
        {page === "home" && (
          <CardStacksList
            cardStacksIndex={cardStacksIndex}
            onCreateCardsStack={onOpenCreateCardsStack}
            onEditCardsStack={onOpenEditCardsStack}
            onOpenCardsStack={onOpenCardsStack}
          />
        )}
        {page === "edit-cards-stack" && (
          <CardStackEditor
            cardsStack={currentStack}
            onCancel={() => setPage("home")}
            onSave={onSaveCardsStack}
          />
        )}
        {page === "view-cards-stack" && (
          <CardsStackView cards={currentStack.cards} loop={true} />
        )}
      </main>
    </>
  );
}

export default App;
