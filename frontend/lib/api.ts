import type { ProductOptions, ProductSummary } from "@/types/catalog";

const defaultApiBaseUrl = "http://localhost:5080";

export async function getProduct(id: number): Promise<ProductSummary> {
  return getJson<ProductSummary>(`${apiBaseUrl()}/api/products/${id}`);
}

export async function getProductOptions(id: number): Promise<ProductOptions> {
  return getJson<ProductOptions>(`${apiBaseUrl()}/api/products/${id}/options`);
}

function apiBaseUrl(): string {
  return process.env.API_BASE_URL ?? defaultApiBaseUrl;
}

async function getJson<T>(url: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, { cache: "no-store" });
  } catch {
    throw new Error("The catalog could not be loaded.");
  }

  if (!response.ok) {
    throw new Error("The catalog could not be loaded.");
  }

  return (await response.json()) as T;
}
