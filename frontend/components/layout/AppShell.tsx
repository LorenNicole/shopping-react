"use client";

import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { Header } from "@/components/layout/Header";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <FluentProvider theme={webLightTheme} className="app-shell">
      <Header />
      <main>{children}</main>
    </FluentProvider>
  );
}
