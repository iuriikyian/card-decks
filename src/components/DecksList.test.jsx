import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DecksList from "./DecksList";

describe("DecksList", () => {
  test("empty", () => {
    render(<DecksList />);
    const newDeckOption = screen.queryByTestId("new-deck-option");
    expect(newDeckOption).toBeNull();
    expect(screen.getByRole("list")).toBeEmptyDOMElement();
  });

  // test("not empty", () => {
  //   render(
  //     <DecksList decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }} />,
  //   );
  //   const newDeckOption = screen.queryByTestId("new-deck-option");
  //   expect(newDeckOption).toBeNull();
  //   expect(screen.getByRole("list")).not.toBeEmptyDOMElement();
  // });

  // test("not empty with newDeck option", () => {
  //   render(
  //     <DecksList
  //       decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }}
  //       hasNewDeckOption={true}
  //     />,
  //   );
  //   const newDeckOption = screen.queryByTestId("new-deck-option");
  //   expect(newDeckOption).toBeTruthy();
  //   expect(screen.getByRole("list")).not.toBeEmptyDOMElement();
  // });

  // test("onSelect new", async () => {
  //   const onSelected = vi.fn();
  //   render(
  //     <DecksList
  //       decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }}
  //       hasNewDeckOption={true}
  //       onSelected={onSelected}
  //     />,
  //   );

  //   const newDeckOption = screen.queryByTestId("new-deck-option");
  //   await userEvent.click(newDeckOption);

  //   expect(onSelected).toHaveBeenCalledOnce();
  //   expect(onSelected).toHaveBeenCalledWith(null);
  // });
  test("onSelect existing", async () => {
    const onSelected = vi.fn();
    render(
      <DecksList
        decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }}
        hasNewDeckOption={true}
        onSelected={onSelected}
      />,
    );

    const options = screen.getAllByRole("listitem");
    expect(options).toHaveLength(2);
    await userEvent.click(options[1]);

    expect(onSelected).toHaveBeenCalledOnce();
    expect(onSelected).toHaveBeenCalledWith("a");
  });
});
