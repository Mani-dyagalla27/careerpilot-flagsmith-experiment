
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";
import { initializeFlagsmith } from "./services/flagsmith";

async function startApplication() {
  try {
    await initializeFlagsmith();

    ReactDOM.createRoot(
      document.getElementById("root")!
    ).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  } catch (error) {
    console.error("CareerPilot initialization failed:", error);

    document.getElementById("root")!.innerHTML =
      "Unable to initialize CareerPilot. Check the console.";
  }
}

startApplication();
