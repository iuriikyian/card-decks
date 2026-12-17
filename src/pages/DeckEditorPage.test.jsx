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

  describe("loaderFactory", () => {
    test("new", () => {
      const loader = loaderFactory("new");
      const res = loader();
      expect(res.title).toEqual("<< new deck >>");
      expect(res.text).toEqual("");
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
    });
  });
});
