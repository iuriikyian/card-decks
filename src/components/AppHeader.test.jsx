import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import AppHeader from "./AppHeader";

describe("AppHeader", () => {
  test("empty", () => {
    render(<AppHeader />);
    const menu = screen.queryByTestId("popup-menu");
    expect(menu).toBeNull();
    const subTitle = screen.queryByTestId("sub-title");
    expect(subTitle).toBeNull();
    const button = screen.queryByTestId("back-button");
    expect(button).toBeNull();
  });
  test("with back button", () => {
    render(<AppHeader onBack={() => {}} />);
    const menu = screen.queryByTestId("popup-menu");
    expect(menu).toBeNull();
    const subTitle = screen.queryByTestId("sub-title");
    expect(subTitle).toBeNull();
    const button = screen.queryByTestId("back-button");
    expect(button).toBeTruthy();
  });
  test("with subtitle", () => {
    render(<AppHeader subTitle="test subtitle" />);
    const menu = screen.queryByTestId("popup-menu");
    expect(menu).toBeNull();
    const subTitle = screen.queryByTestId("sub-title");
    expect(subTitle).toBeTruthy();
    const button = screen.queryByTestId("back-button");
    expect(button).toBeNull();
  });
  test("with menu", () => {
    render(<AppHeader menuItems={[{ label: "test", onClick: () => {} }]} />);
    const menu = screen.queryByTestId("popup-menu");
    expect(menu).toBeTruthy();
    const subTitle = screen.queryByTestId("sub-title");
    expect(subTitle).toBeNull();
    const button = screen.queryByTestId("back-button");
    expect(button).toBeNull();
  });
});
