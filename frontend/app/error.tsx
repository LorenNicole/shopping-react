"use client";

type ProductErrorProps = {
  error: unknown;
  retry: () => void;
};

export default function ProductError({ error, retry }: ProductErrorProps) {
  const message =
    error instanceof Error && error.message
      ? error.message
      : "The catalog could not be loaded.";

  return (
    <section>
      <h1>Product</h1>
      <p role="alert">{message}</p>
      <button type="button" onClick={() => retry()}>
        Try again
      </button>
    </section>
  );
}
