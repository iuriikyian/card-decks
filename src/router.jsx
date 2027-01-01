import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";

import LoadingFallback from "./components/LoadingFallback";
import MainLayout from "./layouts/MainLayout";
import DeckEditorPage, {
  loaderFactory as editorLoaderFactory,
} from "./pages/DeckEditorPage";
import DecksListPage, {
  loader as decksIndexLoader,
} from "./pages/DecksListPage";
import DeckViewPage, { loader as deckViewLoader } from "./pages/DeckViewPage";
import ErrorPage from "./pages/ErrorPage";
import SelectTargetDeckPage, {
  loaderFactory as selectTargetDeckLoaderFactory,
} from "./pages/SelectTargetDeckPage";

const HelpPage = lazy(() => import("./pages/HelpPage"));
const ImportDeckFromWebPage = lazy(
  () => import("./pages/ImportDeckFromWebPage"),
);
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const settingsPageLoader = async () =>
  (await import("./pages/SettingsPage")).loader();

export const router = createBrowserRouter(
  [
    {
      path: "/",
      element: <MainLayout />,
      errorElement: <ErrorPage />,
      children: [
        { index: true, element: <DecksListPage />, loader: decksIndexLoader },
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
                    {
                      index: true,
                      element: (
                        <Suspense fallback={<LoadingFallback />}>
                          <ImportDeckFromWebPage />
                        </Suspense>
                      ),
                    },
                    {
                      path: "select-target",
                      element: <SelectTargetDeckPage />,
                      loader: selectTargetDeckLoaderFactory("web-import"),
                    },
                  ],
                },
              ],
            },
            {
              path: ":deckId",
              children: [
                {
                  index: true,
                  element: <DeckViewPage />,
                  loader: deckViewLoader,
                },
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
                    {
                      index: true,
                      element: <SelectTargetDeckPage />,
                      loader: selectTargetDeckLoaderFactory("move"),
                    },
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
          path: "settings",
          element: (
            <>
              <Suspense fallback={<LoadingFallback />}>
                <SettingsPage />
              </Suspense>
            </>
          ),
          loader: settingsPageLoader,
        },
        {
          path: "help",
          element: (
            <>
              <Suspense fallback={<LoadingFallback />}>
                <HelpPage />
              </Suspense>
            </>
          ),
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
);
