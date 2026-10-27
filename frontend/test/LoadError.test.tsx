import { screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProductError from "@/app/error";
import { renderWithProviders } from "@/test/renderWithProviders";

describe("load error", () => {
  it("shows a failed catalog load and a failed order load", () => {
    const { rerender } = renderWithProviders(
      <ProductError error={new Error("The catalog could not be loaded.")} retry={vi.fn()} />,
    );

    expect(screen.getByRole("heading", { name: "This page could not be loaded" })).toBeInTheDocument();
    expect(screen.getByText("The catalog could not be loaded.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();

    rerender(<ProductError error={new Error("The order could not be loaded.")} retry={vi.fn()} />);
    expect(screen.getByText("The order could not be loaded.")).toBeInTheDocument();
  });
});
