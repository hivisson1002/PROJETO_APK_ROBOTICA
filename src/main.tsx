import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { initializePhysicalDisplayScale } from "./services/physicalDisplay";
import "./styles.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Elemento raiz do aplicativo não encontrado.");
}

void initializePhysicalDisplayScale();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
