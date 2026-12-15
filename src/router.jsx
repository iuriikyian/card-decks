import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DeckEditorPage from "./pages/DeckEditorPage";
import DecksListPage from "./pages/DecksListPage";
import DeckViewPage from "./pages/DeckViewPage";
import ErrorPage from "./pages/ErrorPage";

const HelpPage = lazy(() => import("./pages/HelpPage"));
const TargetDeckSelectionPage = lazy(
  () => import("./pages/TargetDeckSelectionPage"),
);
const ImportDeckFromWebPage = lazy(
  () => import("./pages/ImportDeckFromWebPage"),
);

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <DecksListPage /> },
      { path: "deck-create", element: <DeckEditorPage /> },
      {
        path: "deck-import-web",
        element: (
          <>
            <Suspense fallback="Loading ...">
              <ImportDeckFromWebPage />
            </Suspense>
          </>
        ),
      },
      { path: "deck/:deckId", element: <DeckViewPage loop={true} /> },
      { path: "deck/:deckId/edit", element: <DeckEditorPage /> },
      {
        path: "deck/:deckId/move-selected",
        element: (
          <>
            <Suspense fallback="Loading ...">
              <TargetDeckSelectionPage />
            </Suspense>
          </>
        ),
      },
      {
        path: "help",
        element: (
          <>
            <Suspense fallback="Loading ...">
              <HelpPage />
            </Suspense>
          </>
        ),
      },
    ],
  },
]);
