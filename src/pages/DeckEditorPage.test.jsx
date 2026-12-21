import { describe, expect, test, beforeEach, afterEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import DeckEditorPage, { loaderFactory } from "./DeckEditorPage";
import { getStorage } from "../storage/index";
import Deck from "../models/Deck";

let modalRoot;

vi.mock("../storage/index", () => ({
  getStorage: vi.fn(),
}));

describe("DeckEditorPage", () => {
  beforeEach(() => {
    modalRoot = document.createElement("div");
    modalRoot.id = "modal";
    document.body.appendChild(modalRoot);
  });

  afterEach(() => modalRoot.remove());

  test("new mode", async () => {
    const router = createMemoryRouter(
      [
        {
          path: "/deck",
          element: (
            <>
              <div id="modal"></div>
              <DeckEditorPage />
            </>
          ),
          loader: () => ({
            title: "<< new deck >>",
            text: "",
            backPath: "..",
            savePath: (deck) => deck.id,
          }),
        },
      ],
      { initialEntries: ["/deck"] },
    );
    render(<RouterProvider router={router} />);
    const editor = await screen.findByRole("textbox");
    expect(editor).toBeInTheDocument();
    expect(editor.value).toEqual("");
  });

  test("edit mode", async () => {
    const deckText = "test-deck\n==\na\n--\nb\n==";
    const router = createMemoryRouter(
      [
        {
          path: "/deck/:deckId",
          element: (
            <>
              <div id="modal"></div>
              <DeckEditorPage />
            </>
          ),
          loader: () => ({
            title: "test-deck",
            text: deckText,
            backPath: "..",
            savePath: () => "..",
          }),
        },
      ],
      { initialEntries: ["/deck/123"] },
    );
    render(<RouterProvider router={router} />);
    const editor = await screen.findByRole("textbox");
    expect(editor).toBeInTheDocument();
    expect(editor.value).toEqual(deckText);
  });

  test("new import mode", async () => {
    const deckText = "test-deck\n==\na\n--\nb\n==";
    const router = createMemoryRouter(
      [
        {
          path: "/deck/import",
          element: (
            <>
              <div id="modal"></div>
              <DeckEditorPage />
            </>
          ),
          loader: () => ({
            title: "test-deck",
            text: deckText,
            backPath: "../..",
            savePath: (deck) => `../${deck.id}`,
          }),
        },
      ],
      { initialEntries: ["/deck/import"] },
    );
    render(<RouterProvider router={router} />);
    const editor = await screen.findByRole("textbox");
    expect(editor).toBeInTheDocument();
    expect(editor.value).toEqual(deckText);
  });

  test("merge import mode", async () => {
    const deckText = "test-deck\nid:123\n==\na\n--\nb\n==";
    // const importDeckText = "test-deck\n==\nc\n--\nd\n==";
    const router = createMemoryRouter(
      [
        {
          path: "/deck/:deckId/import",
          element: (
            <>
              <div id="modal"></div>
              <DeckEditorPage />
            </>
          ),
          loader: () => ({
            title: "test-deck",
            text: deckText,
            backPath: "..",
            savePath: () => "../../..",
          }),
        },
      ],
      { initialEntries: ["/deck/123/import"] },
    );
    render(<RouterProvider router={router} />);
    const editor = await screen.findByRole("textbox");
    expect(editor).toBeInTheDocument();
    expect(editor.value).toEqual(deckText);
  });

  describe("loaderFactory", () => {
    test("new", () => {
      const loader = loaderFactory("new");
      const res = loader();
      expect(res.title).toEqual("<< new deck >>");
      expect(res.text).toEqual("");
      expect(res.isNew).toBeTruthy();
      expect(res.backPath).toEqual("..");
      expect(res.savePath({ id: "123" })).toEqual("123");
    });
    test("edit", () => {
      const loader = loaderFactory("edit");
      vi.mocked(getStorage).mockReturnValue({
        load: (deckId) => {
          return new Deck(deckId, "deck-" + deckId, [[["a"], ["b"]]]);
        },
      });
      const res = loader({ params: { deckId: "23" } });
      const EXPECTED_DECK_TEXT = "deck-23\nid:23\n==\na\n--\nb\n==";
      expect(res.title).toEqual("deck-23");
      expect(res.text).toEqual(EXPECTED_DECK_TEXT);
      expect(res.backPath).toEqual("..");
      expect(res.savePath()).toEqual("..");
      expect(res.isNew).toBeFalsy();
    });

    test("loader_edit with wrong id", () => {
      vi.mocked(getStorage).mockReturnValue({
        load: () => {},
      });
      const loader = loaderFactory("edit");
      expect(() => loader({ params: { deckId: "wrong" } })).toThrow(
        "Deck is not found for id: wrong",
      );
    });

    test("new-import", () => {
      const loader = loaderFactory("new-import");
      vi.mocked(getStorage).mockReturnValue({
        load_import: () => {
          return new Deck("24", "deck-24", [[["a"], ["b"]]]);
        },
      });
      const res = loader({ params: { deckId: "23" } });
      const EXPECTED_DECK_TEXT = "deck-24\nid:24\n==\na\n--\nb\n==";
      expect(res.title).toEqual("deck-24");
      expect(res.text).toEqual(EXPECTED_DECK_TEXT);
      expect(res.backPath).toEqual("../..");
      expect(res.savePath({ id: "aa" })).toEqual("../aa");
      expect(res.isNew).toBeTruthy();
    });

    test("loader_newImport with missing import deck", () => {
      vi.mocked(getStorage).mockReturnValue({
        load_import: () => {},
      });
      const loader = loaderFactory("new-import");
      expect(() => loader()).toThrow("Deck to import is not found");
    });

    test("loader_mergeImport with wrong id", () => {
      vi.mocked(getStorage).mockReturnValue({
        load: () => {},
      });
      const loader = loaderFactory("merge-import");
      expect(() => loader({ params: { deckId: "wrong" } })).toThrow(
        "Deck is not found for id: wrong",
      );
    });

    test("loader_mergeImport with no import deck", () => {
      vi.mocked(getStorage).mockReturnValue({
        load: () => {
          return new Deck("ok", "deck-a", []);
        },
        load_import: () => {},
      });
      const loader = loaderFactory("merge-import");
      expect(() => loader({ params: { deckId: "ok" } })).toThrow(
        "Deck to import is not found",
      );
    });
    test("loader_mergeImport", () => {
      const deckText = "test-deck\nid:123\n==\na\n--\nb\n==";
      const importDeckText = "test-deck\n==\nc\n--\nd\n==";
      const mergedDeckText =
        "test-deck\nid:123\n==\na\n--\nb\n==\nc\n--\nd\n==";
      vi.mocked(getStorage).mockReturnValue({
        load: () => Deck.fromText(deckText),
        load_import: () => Deck.fromText(importDeckText),
      });
      const loader = loaderFactory("merge-import");
      const res = loader({ params: { deckId: "123" } });
      expect(res.title).toEqual("test-deck");
      expect(res.text).toEqual(mergedDeckText);
      expect(res.backPath).toEqual("..");
      expect(res.savePath()).toEqual("../../..");
      expect(res.isNew).toBeFalsy();
    });
    test("loader_move", () => {
      const decks = {
        123: "test-deck-1\nid:123\n==\na\n--\nb\n==",
        321: "test-deck-2\nid:321\n==\nc\n--\nd\n==",
      };
      const mergedDeckText =
        "test-deck-2\nid:321\n==\nc\n--\nd\n==\na\n--\nb\n==";
      vi.mocked(getStorage).mockReturnValue({
        load: (deckId) => Deck.fromText(decks[deckId]),
        load_state: () => {
          const mockDeckState = {
            getSelectCards: (cards) => cards,
            getNotSelectCards: () => [],
            clone: () => this,
          };
          return mockDeckState;
        },
        save: () => {},
        save_state: () => {},
      });
      const loader = loaderFactory("move");
      const res = loader({ params: { deckId: "123", targetDeckId: "321" } });
      expect(res.title).toEqual("test-deck-2");
      expect(res.text).toEqual(mergedDeckText);
      expect(res.backPath).toEqual("../..");
      expect(res.savePath()).toEqual("../../../123");
      expect(res.isNew).toBeFalsy();
    });

    test("loader_move with wrong id", () => {
      vi.mocked(getStorage).mockReturnValue({
        load: () => undefined,
      });
      const loader = loaderFactory("move");
      expect(() => loader({ params: { deckId: "wrong" } })).toThrow(
        "Source deck is not found for id: wrong",
      );
    });
    test("loader_move with wrong target id", () => {
      vi.mocked(getStorage).mockReturnValue({
        load: (deckId) => {
          if (deckId === "ok") {
            return new Deck("ok", "ok-deck", []);
          }
        },
      });
      const loader = loaderFactory("move");
      expect(() =>
        loader({ params: { deckId: "ok", targetDeckId: "wrong" } }),
      ).toThrow("Deck is not found for id: wrong");
    });

    test("loader_moveNew", () => {
      const decks = {
        123: "test-deck-1\nid:123\n==\na\n--\nb\n==",
      };
      vi.mocked(getStorage).mockReturnValue({
        load: (deckId) => Deck.fromText(decks[deckId]),
        load_state: () => {
          const mockDeckState = {
            getSelectCards: (cards) => cards,
            getNotSelectCards: () => [],
            clone: () => this,
          };
          return mockDeckState;
        },
        save: () => {},
        save_state: () => {},
      });
      const loader = loaderFactory("move-new");
      const res = loader({ params: { deckId: "123" } });
      expect(res.title).toEqual("<< new deck >>");
      const newDeck = Deck.fromText(res.text);
      expect(newDeck.name).toEqual("");
      expect(newDeck.id).toBeTruthy();
      expect(newDeck.cards).toHaveLength(1);
      expect(res.backPath).toEqual("../..");
      expect(res.savePath()).toEqual("../..");
      expect(res.isNew).toBeTruthy();
    });

    test("loader_moveNew with wrong id", () => {
      vi.mocked(getStorage).mockReturnValue({
        load: () => undefined,
      });
      const loader = loaderFactory("move-new");
      expect(() => loader({ params: { deckId: "wrong" } })).toThrow(
        "Source deck is not found for id: wrong",
      );
    });
  });
});
