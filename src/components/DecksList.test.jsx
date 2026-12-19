import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DecksList from "./DecksList";

describe("DecksList", () => {
  test("empty", () => {
    render(<DecksList />);
    expect(screen.getByRole("list")).toBeEmptyDOMElement();
  });

  test("not empty", () => {
    render(
      <DecksList decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }} />,
    );
    const options = screen.getAllByRole("listitem");
    expect(options).toHaveLength(1);
    expect(screen.getByRole("list")).not.toBeEmptyDOMElement();
  });

  test("not empty with newDeck option", () => {
    render(
      <DecksList
        decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }}
        newDeckKey="_new_"
      />,
    );
    const options = screen.getAllByRole("listitem");
    expect(options).toHaveLength(2);
    expect(screen.getByRole("list")).not.toBeEmptyDOMElement();
  });

  test("onSelect new", async () => {
    const onSelected = vi.fn();
    render(
      <DecksList
        decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }}
        newDeckKey="_new_"
        onSelected={onSelected}
      />,
    );

    const options = screen.getAllByRole("listitem");
    await userEvent.click(options[0]);

    expect(onSelected).toHaveBeenCalledOnce();
    expect(onSelected).toHaveBeenCalledWith(null);
  });

  test("onSelect existing", async () => {
    const onSelected = vi.fn();
    render(
      <DecksList
        decksIndex={{ a: { id: "a", name: "a-deck", size: 2 } }}
        newDeckKey="_new_"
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
