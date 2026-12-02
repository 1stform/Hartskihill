import React from "react";
import { createRoot } from "react-dom/client";
// Brand kit faces (brand/fonts/README.md): Montserrat for headlines and
// labels, Open Sans for text. Self-hosted, latin subset (D-021).
import "@fontsource/montserrat/latin-600.css";
import "@fontsource/montserrat/latin-700.css";
import "@fontsource/montserrat/latin-800.css";
import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-700.css";
import "./style.css";
import App from "./App";

createRoot(document.getElementById("root")).render(<App />);
