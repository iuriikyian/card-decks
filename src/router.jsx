import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import MainLayout from "./layouts/MainLayout";
import DeckEditorPage, {
  loaderFactory as editorLoaderFactory,
} from "./pages/DeckEditorPage";
import DecksListPage from "./pages/DecksListPage";
import DeckViewPage from "./pages/DeckViewPage";
import ErrorPage from "./pages/ErrorPage";
import SelectTargetDeckPage from "./pages/SelectTargetDeckPage";

const HelpPage = lazy(() => import("./pages/HelpPage"));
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
      {
        path: "deck",
        children: [
          {
            index: true,
            element: <DeckEditorPage />,
            loader: editorLoaderFactory("new"),
          },
          {
            path: "import",
            children: [
              {
                index: true,
                element: <DeckEditorPage />,
                loader: editorLoaderFactory("new-import"),
              },
              {
                path: "web",
                children: [
                  { index: true, element: <ImportDeckFromWebPage /> },
                  {
                    path: "select-target",
                    element: <SelectTargetDeckPage mode="web-import" />,
                  },
                ],
              },
            ],
          },
          {
            path: ":deckId",
            children: [
              { index: true, element: <DeckViewPage loop={true} /> },
              {
                path: "edit",
                element: <DeckEditorPage />,
                loader: editorLoaderFactory("edit"),
              },
              {
                path: "import",
                element: <DeckEditorPage />,
                loader: editorLoaderFactory("merge-import"),
              },
              {
                path: "move",
                children: [
                  { index: true, element: <SelectTargetDeckPage /> },
                  {
                    path: ":targetDeckId",
                    element: <DeckEditorPage />,
                    loader: editorLoaderFactory("move"),
                  },
                  {
                    path: "new",
                    element: <DeckEditorPage />,
                    loader: editorLoaderFactory("move-new"),
                  },
                ],
              },
            ],
          },
        ],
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
