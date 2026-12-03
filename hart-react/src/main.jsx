import React from "react";
import { createRoot } from "react-dom/client";
// One family, self-hosted: Archivo, a variable face with a width axis. Wide
// heavy italics set the headlines; the normal width sets text and prices.
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import "./style.css";
import { BrowserRouter } from "react-router-dom";
import App from "./App";

createRoot(document.getElementById("root")).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
