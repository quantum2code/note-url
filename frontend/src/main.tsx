import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import App from "./App";

const root = document.querySelector<HTMLDivElement>("#app");

if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
