import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router-dom";

import Deck from "../models/Deck";
import { getStorage } from "../storage";
import DecksListPage, { loader as decksLoader } from "./DecksListPage";
import DeckViewPage, { loader as deckLoader } from "./DeckViewPage";
import SettingsPage, { loader as settingsLoader } from "./SettingsPage";

function renderAt(path) {
  const router = createMemoryRouter(
    [
      { path: "/", element: <DecksListPage />, loader: decksLoader },
      { path: "/settings", element: <SettingsPage />, loader: settingsLoader },
      { path: "/deck/:deckId", element: <DeckViewPage />, loader: deckLoader },
    ],
    { initialEntries: [path] },
  );
  return render(<RouterProvider router={router} />);
}

let modalRoot;

describe("SettingsPage", () => {
  beforeEach(() => {
    // the deck view page renders its dialog into #modal
    modalRoot = document.createElement("div");
    modalRoot.id = "modal";
    document.body.appendChild(modalRoot);
    HTMLDialogElement.prototype.close ??= vi.fn(); // missing in jsdom

    localStorage.clear();
    getStorage().save(new Deck("d1", "deck", [[["one"], ["eins"]]]));
  });

  afterEach(() => modalRoot.remove());

  test("opens from the home page menu", async () => {
    renderAt("/");
    await userEvent.click(
      await screen.findByRole("button", { name: "More options" }),
    );
    await userEvent.click(screen.getByRole("button", { name: "settings" }));
    const options = await screen.findAllByRole("checkbox");
    expect(options).toHaveLength(2);
    options.forEach((option) => expect(option).not.toBeChecked());
  });

  test("hides and shows the deck view navigation buttons", async () => {
    for (const hidden of [true, false]) {
      const settings = renderAt("/settings");
      await userEvent.click(
        await screen.findByRole("checkbox", {
          name: "Hide navigation buttons",
        }),
      );
      settings.unmount();

      const deckView = renderAt("/deck/d1");
      expect(await screen.findByText("1 / 1")).toBeInTheDocument();
      for (const name of [/Prev/, "Flip", /Next/]) {
        expect(screen.queryAllByRole("button", { name })).toHaveLength(
          hidden ? 0 : 1,
        );
      }
      deckView.unmount();
    }
  });

  test("renders markdown in cards only when it is turned on", async () => {
    getStorage().save(new Deck("d1", "deck", [[["das **Haus**"], ["x"]]]));

    const plain = renderAt("/deck/d1");
    expect(await screen.findByText("das **Haus**")).toBeInTheDocument();
    plain.unmount();

    const settings = renderAt("/settings");
    await userEvent.click(
      await screen.findByRole("checkbox", { name: "Render markdown in cards" }),
    );
    settings.unmount();

    renderAt("/deck/d1");
    expect((await screen.findByText("Haus")).tagName).toBe("STRONG");
  });

  test("falls back to defaults when stored settings are broken", () => {
    localStorage.setItem("cdecks-settings", "{broken");
    expect(getStorage().load_settings()).toEqual({
      hideNavigationButtons: false,
      renderMarkdown: false,
    });
  });
});
