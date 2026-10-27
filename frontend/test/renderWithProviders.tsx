import { render, type RenderOptions } from "@testing-library/react";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "@/lib/store";

export function renderWithProviders(ui: React.ReactElement, options?: Omit<RenderOptions, "wrapper">) {
  const store = makeStore();

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <FluentProvider theme={webLightTheme}>
        <Provider store={store}>{children}</Provider>
      </FluentProvider>
    );
  }

  return { store, ...render(ui, { wrapper: Wrapper, ...options }) };
}

export type { AppStore };
