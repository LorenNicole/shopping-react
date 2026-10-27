import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ShoppingCart } from "@/components/cart/ShoppingCart";
import { ProductBuilder } from "@/components/product/ProductBuilder";
import { shirt, shirtOptions } from "@/test/catalog";
import { renderWithProviders } from "@/test/renderWithProviders";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

function renderShop() {
  return renderWithProviders(
    <>
      <ProductBuilder product={shirt} options={shirtOptions} />
      <ShoppingCart product={shirt} options={shirtOptions} />
    </>,
  );
}

async function chooseNavyExtraLargeWave(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: /^Navy\b/ }));
  await user.click(screen.getByRole("radio", { name: /^Extra Large\b/ }));
  await user.click(screen.getByRole("radio", { name: /^Wave\b/ }));
}

describe("ShoppingCart", () => {
  beforeEach(() => {
    push.mockReset();
    vi.unstubAllGlobals();
  });

  it("merges a second add of the same shirt into one line with quantity 2", async () => {
    renderShop();
    const user = userEvent.setup();
    await chooseNavyExtraLargeWave(user);
    await user.click(screen.getByRole("button", { name: "Add to cart" }));
    await user.click(screen.getByRole("button", { name: "Add to cart" }));

    const lines = screen.getAllByRole("listitem");
    expect(lines).toHaveLength(1);
    expect(lines[0]).toHaveTextContent("Navy, Extra Large, Wave");
    expect(screen.getByRole("spinbutton", { name: "Quantity for Navy, Extra Large, Wave" })).toHaveValue(2);
  });

  it("updates the line total and order total when the quantity changes, then clears the cart", async () => {
    renderShop();
    const user = userEvent.setup();
    await chooseNavyExtraLargeWave(user);
    await user.click(screen.getByRole("button", { name: "Add to cart" }));
    await user.click(screen.getByRole("button", { name: "Add to cart" }));
    await user.click(screen.getByRole("button", { name: "Decrease quantity for Navy, Extra Large, Wave" }));

    const summary = screen.getByRole("region", { name: "Order summary" });
    expect(screen.getByText("$39.00 each, line total $39.00")).toBeInTheDocument();
    expect(summary).toHaveTextContent("Total $44.00");

    await user.click(screen.getByRole("button", { name: "Remove Navy, Extra Large, Wave" }));

    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(summary).toHaveTextContent("Subtotal $0.00");
    expect(summary).toHaveTextContent("Shipping $0.00");
    expect(summary).toHaveTextContent("Total $0.00");
  });

  it("charges $5.00 shipping and an $83.00 total when the shirt subtotal is $78.00", async () => {
    renderShop();
    const user = userEvent.setup();
    await chooseNavyExtraLargeWave(user);
    await user.click(screen.getByRole("button", { name: "Increase quantity" }));
    await user.click(screen.getByRole("button", { name: "Add to cart" }));

    const summary = screen.getByRole("region", { name: "Order summary" });
    expect(within(summary).getByText("Subtotal $78.00")).toBeInTheDocument();
    expect(within(summary).getByText("Shipping $5.00")).toBeInTheDocument();
    expect(within(summary).getByText("Total $83.00")).toBeInTheDocument();
  });

  it("shows the API message and stays on the cart when the order is rejected", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ errors: { items: ["The order must contain at least one item."] } }), {
        status: 400,
        headers: { "Content-Type": "application/problem+json" },
      }),
    );

    renderWithProviders(<ShoppingCart product={shirt} options={shirtOptions} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Place order" }));

    expect(await screen.findByText("The order must contain at least one item.")).toBeInTheDocument();
    expect(screen.getByText("Your cart is empty.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });
});
