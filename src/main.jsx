import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { ThemeProvider } from "./context/ThemeContext";
import "./i18n/i18n";
import { LanguageProvider } from "./context/LanguageContext";

import "./styles/animations.css";
import "./styles/components.css";
import "./styles/globals.css";
import "./styles/layout.css";
import "./styles/reset.css";
import "./styles/scrollbar.css";
import "./styles/typography.css";
import "./styles/utilities.css";
import "./styles/variables.css";

async function start() {
  try {
    

    createRoot(document.getElementById("root")).render(
      <StrictMode>
        <ThemeProvider>
          <LanguageProvider>
            <App />
          </LanguageProvider>
        </ThemeProvider>
      </StrictMode>,
    );
  } catch (e) {
    console.error("creation root failed:", e);
  }
}

start();