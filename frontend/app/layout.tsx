import type { Metadata } from "next";
import { StoreProvider } from "@/app/StoreProvider";
import { AppShell } from "@/components/layout/AppShell";
import "@/styles/global.css";

export const metadata: Metadata = {
  title: "Custom Product Builder",
  description: "Customize a Classic Cotton T-shirt and place a mock order.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
