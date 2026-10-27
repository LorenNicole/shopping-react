import type { ProductOptions, ProductSummary } from "@/types/catalog";
import type { Order } from "@/types/order";

const defaultApiBaseUrl = "http://localhost:5080";

export async function getProduct(id: number): Promise<ProductSummary> {
  return getJson<ProductSummary>(`${apiBaseUrl()}/api/products/${id}`);
}

export async function getProductOptions(id: number): Promise<ProductOptions> {
  return getJson<ProductOptions>(`${apiBaseUrl()}/api/products/${id}/options`);
}

export async function getOrder(id: number): Promise<Order | null> {
  let response: Response;
  try {
    response = await fetch(`${apiBaseUrl()}/api/orders/${id}`, { cache: "no-store" });
  } catch {
    throw new Error("The order could not be loaded.");
  }

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error("The order could not be loaded.");
  }

  return (await response.json()) as Order;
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
