import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import DecksListItem from "./DecksListItem";

describe("DecksListItem", () => {
  test("empty deck", () => {
    render(<DecksListItem deckId="empty" name="empty-deck" deckSize={0} />);
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.getByText("0 cards")).toBeTruthy();
  });
  test("no cards info deck", () => {
    render(<DecksListItem deckId="empty" name="empty-deck" />);
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.queryByText("card", { exact: false })).toBeFalsy();
  });
  test("1 card deck", () => {
    render(<DecksListItem deckId="a" name="a-deck" deckSize={1} />);
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.getByText("1 card")).toBeTruthy();
  });
  test("2 cards deck", () => {
    render(<DecksListItem deckId="a" name="a-deck" deckSize={2} />);
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.getByText("2 cards")).toBeTruthy();
  });
  test("0 selected cards deck", () => {
    render(
      <DecksListItem deckId="a" name="a-deck" deckSize={1} selectedCount={0} />,
    );
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.getByText("1 card")).toBeTruthy();
    expect(screen.queryByText("selected", { exact: false })).toBeFalsy();
  });
  test("1 selected card deck", () => {
    render(
      <DecksListItem deckId="a" name="a-deck" deckSize={1} selectedCount={1} />,
    );
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.getByText("1 card")).toBeTruthy();
    expect(screen.getByText(", 1 selected")).toBeTruthy();
  });
  test("1 card deck with file name", () => {
    render(
      <DecksListItem
        deckId="a"
        name="a-deck"
        deckSize={1}
        fileName="test-file.txt"
      />,
    );
    expect(screen.getByRole("listitem")).not.toBeEmptyDOMElement();
    expect(screen.getByText("1 card")).toBeTruthy();
    expect(screen.getByText("in test-file.txt")).toBeTruthy();
  });
  test("card click", async () => {
    const onSelected = vi.fn();
    render(<DecksListItem deckId="a" name="a-deck" onSelected={onSelected} />);

    const options = screen.getAllByRole("listitem");
    expect(options).toHaveLength(1);
    await userEvent.click(options[0]);

    expect(onSelected).toHaveBeenCalledOnce();
    expect(onSelected).toHaveBeenCalledWith("a");
  });
});
