import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { PageLayout } from "../../components/layout/PageLayout";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

import { QRTools } from "../qr-tools/QRTools";
import { NotesPage } from "../notes/NotesPage";
import { TodoPage } from "../todo/TodoPage";
import { CalculatorPage } from "../calculator/CalculatorPage";
import { PasswordPage } from "../password/PasswordPage";
import { TextPage } from "../text-tools/TextPage";
import { ConverterPage } from "../converter/ConverterPage";
import { TimePage } from "../time-tools/TimePage";
import { FavoritesPage } from "../favorites/FavoritesPage";
import { HistoryPage } from "../history/HistoryPage";
import { SettingsPage } from "../settings/SettingsPage";
import { AboutPage } from "../settings/AboutPage";

const tools: Record<string, { title: string; component: React.ReactNode }> = {
  qr: { title: "QR Tools", component: <QRTools /> },
  notes: { title: "Notes", component: <NotesPage /> },
  todo: { title: "To-do List", component: <TodoPage /> },
  calculator: { title: "Calculator", component: <CalculatorPage /> },
  password: { title: "Password Generator", component: <PasswordPage /> },
  text: { title: "Text Tools", component: <TextPage /> },
  converter: { title: "Unit Converter", component: <ConverterPage /> },
  time: { title: "Time Tools", component: <TimePage /> },
  favorites: { title: "Favorites", component: <FavoritesPage /> },
  history: { title: "History", component: <HistoryPage /> },
  settings: { title: "Settings", component: <SettingsPage /> },
  about: { title: "About PocketTools", component: <AboutPage /> },
};

export function ToolPage() {
  const { toolId = "" } = useParams();
  const tool = tools[toolId];

  useEffect(() => {
    if (!tool || ["favorites", "history", "settings"].includes(toolId)) {
      return;
    }

    const history = getSaved<string[]>(STORAGE_KEYS.history, []);
    save(
      STORAGE_KEYS.history,
      [tool.title, ...history.filter((item) => item !== tool.title)].slice(0, 50)
    );
  }, [toolId, tool]);

  if (!tool) {
    return (
      <PageLayout title="Page not found">
        <Panel>Page not found.</Panel>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={tool.title}>
      {tool.component}
    </PageLayout>
  );
}
