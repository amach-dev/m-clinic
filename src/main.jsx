import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import ServerConnectionStatus from "./components/ui/ServerConnectionStatus.jsx";
import ServerConnectionSkeleton from "./components/ui/ServerConnectionSkeleton.jsx";

import { ThemeProvider } from "./context/ThemeContext";
import { LanguageProvider } from "./context/LanguageContext";

import useServerConnectionStatus from "./hooks/useServerConnectionStatus";
import { initializeServerConnection } from "./services/serverDiscoveryService";

import "./i18n/i18n";

import "./styles/animations.css";
import "./styles/components.css";
import "./styles/globals.css";
import "./styles/layout.css";
import "./styles/reset.css";
import "./styles/scrollbar.css";
import "./styles/typography.css";
import "./styles/utilities.css";
import "./styles/variables.css";

const root = createRoot(document.getElementById("root"));

function Application({ initialStatus }) {
  const connection = useServerConnectionStatus(initialStatus);

  return (
    <>
      <App serverConnected={connection.isConnected} />
      <ServerConnectionStatus
        isConnected={connection.isConnected}
        retrying={connection.retrying}
        onRetry={connection.retry}
      />
    </>
  );
}

function renderApplication(connectionStatus) {
  root.render(
    <StrictMode>
      <ThemeProvider>
        <LanguageProvider>
          <Application initialStatus={connectionStatus} />
        </LanguageProvider>
      </ThemeProvider>
    </StrictMode>
  );
}

async function start() {
  root.render(<ServerConnectionSkeleton fullScreen />);

  try {
    const serverUrl = await initializeServerConnection();

    console.info("Clinic server connected:", serverUrl);
    renderApplication("connected");
  } catch (error) {
    console.warn("Clinic server is unavailable:", error);
    renderApplication("disconnected");
  }
}

start();