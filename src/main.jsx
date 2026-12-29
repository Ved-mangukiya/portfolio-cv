import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./styles/cinema.css";
import "./styles/print.css";
import { PerformanceTierProvider } from "./hooks/usePerformanceTier";
import App from "./App";

const rootEl = document.getElementById("root");
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <PerformanceTierProvider>
        <App />
      </PerformanceTierProvider>
    </StrictMode>
  );
}
