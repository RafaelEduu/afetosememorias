import { Theme } from "@radix-ui/themes";
import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Header } from "./components/Header.tsx";
import "./index.css";
import { queryClient } from "./lib/react-query.ts";
import { Root } from "./routes/Root.tsx";

createRoot(document.getElementById("root")!).render(
  <Theme /* accentColor="indigo" */ radius="large" scaling="95%">
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <div className="h-screen">
          <Header />
          <Root />
        </div>
      </QueryClientProvider>
    </StrictMode>
  </Theme>,
);
