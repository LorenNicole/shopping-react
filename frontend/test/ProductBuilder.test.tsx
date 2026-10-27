import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ProductBuilder } from "@/components/product/ProductBuilder";
import { shirt, shirtOptions } from "@/test/catalog";
import { renderWithProviders } from "@/test/renderWithProviders";

describe("ProductBuilder", () => {
  it("renders the four colors, four sizes, and three artworks", () => {
    renderWithProviders(<ProductBuilder product={shirt} options={shirtOptions} />);

    for (const name of ["White", "Navy", "Forest", "Sand"]) {
      expect(screen.getByRole("radio", { name: new RegExp(name) })).toBeInTheDocument();
    }

    for (const name of [/^Small\b/, /^Medium\b/, /^Large\b/, /^Extra Large\b/]) {
      expect(screen.getByRole("radio", { name })).toBeInTheDocument();
    }

    for (const name of ["Mountain Line", "Sun Circle", "Wave"]) {
      expect(screen.getByRole("radio", { name: new RegExp(name) })).toBeInTheDocument();
    }
  });

  it("updates the preview and unit price for Navy, Extra Large, and Wave", async () => {
    const user = userEvent.setup();
    renderWithProviders(<ProductBuilder product={shirt} options={shirtOptions} />);

    await user.click(screen.getByRole("radio", { name: /^Navy\b/ }));
    await user.click(screen.getByRole("radio", { name: /^Extra Large\b/ }));
    await user.click(screen.getByRole("radio", { name: /^Wave\b/ }));

    expect(screen.getByText("Classic Cotton T-shirt: Navy with Wave")).toBeInTheDocument();
    expect(screen.getByText("Unit price $39.00")).toBeInTheDocument();
  });
});
