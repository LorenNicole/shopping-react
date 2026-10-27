import { afterEach, describe, expect, it, vi } from "vitest";
import { getProduct } from "@/lib/api";

describe("getProduct", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    delete process.env.API_BASE_URL;
  });

  it("requests the product url and throws when the catalog response is not ok", async () => {
    const fetchMock = vi.fn<typeof fetch>();
    vi.stubGlobal("fetch", fetchMock);

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 1, name: "Classic Cotton T-shirt", description: "A shirt.", basePrice: 28 }), {
        status: 200,
      }),
    );

    await expect(getProduct(1)).resolves.toMatchObject({ id: 1, name: "Classic Cotton T-shirt" });
    expect(fetchMock).toHaveBeenCalledWith("http://localhost:5080/api/products/1", { cache: "no-store" });

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 500 }));
    await expect(getProduct(1)).rejects.toThrow("The catalog could not be loaded.");
  });
});
