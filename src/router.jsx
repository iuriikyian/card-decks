import { createBrowserRouter } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DeckEditorPage from "./components/DeckEditorPage";
import DeckViewPage from "./components/DeckViewPage";
import HelpPage from "./components/HelpPage";
import TargetDeckSelectionPage from "./components/TargetDeckSelectionPage";
import DecksListPage from "./components/DecksListPage";
import ImportDeckFromWebPage from "./components/ImportDeckFromWebPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <DecksListPage /> },
      { path: "deck-create", element: <DeckEditorPage /> },
      { path: "deck-import-web", element: <ImportDeckFromWebPage /> },
      { path: "deck/:deckId", element: <DeckViewPage loop={true} /> },
      { path: "deck/:deckId/edit", element: <DeckEditorPage /> },
      {
        path: "deck/:deckId/move-selected",
        element: <TargetDeckSelectionPage />,
      },
      { path: "help", element: <HelpPage /> },
    ],
  },
]);
