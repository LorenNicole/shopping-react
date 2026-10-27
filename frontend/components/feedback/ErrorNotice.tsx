"use client";

import { Body1, MessageBar, MessageBarBody } from "@fluentui/react-components";

type ErrorNoticeProps = {
  message: string;
};

export function ErrorNotice({ message }: ErrorNoticeProps) {
  return (
    <div className="notice">
      <MessageBar intent="error" politeness="assertive">
        <MessageBarBody>
          <Body1>{message}</Body1>
        </MessageBarBody>
      </MessageBar>
    </div>
  );
}
