import { use } from "react";
import "./App.css";
import DeckEditorPage from "./components/DeckEditorPage";
import DeckViewPage from "./components/DeckViewPage";
import HelpPage from "./components/HelpPage";
import TargetDeckSelectionPage from "./components/TargetDeckSelectionPage";
import DecksListPage from "./components/DecksListPage";
import { DecksContextProvider } from "./store/decks-context-provider";
import { PAGE, PageContext } from "./store/page-context";
import ImportDeckFromWebPage from "./components/ImportDeckFromWebPage";

function App() {
  const { pageId } = use(PageContext);
  return (
    <>
      <DecksContextProvider>
        {pageId === PAGE.HOME && <DecksListPage />}
        {pageId === PAGE.EDIT_DECK && <DeckEditorPage />}
        {pageId === PAGE.VIEW_DECK && <DeckViewPage loop={true} />}
        {pageId == PAGE.SELECT_DECK && <TargetDeckSelectionPage />}
        {pageId == PAGE.IMPORT_WEB_DECK && <ImportDeckFromWebPage />}
      </DecksContextProvider>

      {pageId === PAGE.HELP && <HelpPage />}
    </>
  );
}

export default App;
