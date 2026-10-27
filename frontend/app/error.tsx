"use client";

import { Body1, Button, MessageBar, MessageBarBody, Title2 } from "@fluentui/react-components";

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
      <Title2 as="h1">Product</Title2>
      <div className="notice">
        <MessageBar intent="error" politeness="assertive">
          <MessageBarBody>
            <Body1>{message}</Body1>
          </MessageBarBody>
        </MessageBar>
      </div>
      <Button type="button" appearance="primary" onClick={() => retry()}>
        Try again
      </Button>
    </section>
  );
}
