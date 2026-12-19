
import { createBrowserRouter, Navigate } from "react-router-dom";
import { App } from "./App";
import { ToolPage } from "../features/tools/ToolPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/setting",
    element: <ToolPage />,
  },
  {
    path: "/tools/:toolId",
    element: <ToolPage />,
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
