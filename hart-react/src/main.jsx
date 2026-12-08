import React from "react";
import { createRoot } from "react-dom/client";
// The faces (Gabarito and Figtree) and the design kit load from index.html.
import "./style.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
