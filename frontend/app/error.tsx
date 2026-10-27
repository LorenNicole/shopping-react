"use client";

import { Button, Title2 } from "@fluentui/react-components";
import { ErrorNotice } from "@/components/feedback/ErrorNotice";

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
      <Title2 as="h1">This page could not be loaded</Title2>
      <ErrorNotice message={message} />
      <Button type="button" appearance="primary" onClick={() => retry()}>
        Try again
      </Button>
    </section>
  );
}
