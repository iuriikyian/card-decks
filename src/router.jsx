import { createBrowserRouter } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DeckEditorPage from "./pages/DeckEditorPage";
import DeckViewPage from "./pages/DeckViewPage";
import HelpPage from "./pages/HelpPage";
import TargetDeckSelectionPage from "./pages/TargetDeckSelectionPage";
import DecksListPage from "./pages/DecksListPage";
import ImportDeckFromWebPage from "./pages/ImportDeckFromWebPage";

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
