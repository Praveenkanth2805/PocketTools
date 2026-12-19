import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { CapacitorUpdater } from "@capgo/capacitor-updater";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import { Providers } from "./app/providers";
import { router } from "./app/router";
import "./styles/index.css";

if (Capacitor.isNativePlatform()) {
  void CapacitorUpdater.notifyAppReady().catch(() => {});

  void CapacitorApp.addListener("backButton", () => {
    const historyIndex = window.history.state?.idx;
    const currentPath = router.state.location.pathname;

    if (typeof historyIndex === "number" && historyIndex > 0) {
      void router.navigate(-1);
    } else if (currentPath !== "/") {
      void router.navigate("/", { replace: true });
    } else {
      void CapacitorApp.exitApp();
    }
  }).catch(() => {});
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <Providers>
      <RouterProvider router={router} />
    </Providers>
  </StrictMode>
);
