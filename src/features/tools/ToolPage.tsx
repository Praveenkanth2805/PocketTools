import { lazy, Suspense, useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import { PageLayout } from "../../components/layout/PageLayout";
import { Panel } from "../../components/layout/Panel";
import {
  getSaved,
  save,
  STORAGE_KEYS,
} from "../../services/storage/local-storage";

const QRTools = lazy(() =>
  import("../qr-tools/QRTools").then((module) => ({ default: module.QRTools })),
);
const NotesPage = lazy(() =>
  import("../notes/NotesPage").then((module) => ({
    default: module.NotesPage,
  })),
);
const TodoPage = lazy(() =>
  import("../todo/TodoPage").then((module) => ({ default: module.TodoPage })),
);
const CalculatorPage = lazy(() =>
  import("../calculator/CalculatorPage").then((module) => ({
    default: module.CalculatorPage,
  })),
);
const PasswordPage = lazy(() =>
  import("../password/PasswordPage").then((module) => ({
    default: module.PasswordPage,
  })),
);
const TextPage = lazy(() =>
  import("../text-tools/TextPage").then((module) => ({
    default: module.TextPage,
  })),
);
const ConverterPage = lazy(() =>
  import("../converter/ConverterPage").then((module) => ({
    default: module.ConverterPage,
  })),
);
const TimePage = lazy(() =>
  import("../time-tools/TimePage").then((module) => ({
    default: module.TimePage,
  })),
);
const FavoritesPage = lazy(() =>
  import("../favorites/FavoritesPage").then((module) => ({
    default: module.FavoritesPage,
  })),
);
const HistoryPage = lazy(() =>
  import("../history/HistoryPage").then((module) => ({
    default: module.HistoryPage,
  })),
);
const SettingsPage = lazy(() =>
  import("../settings/SettingsPage").then((module) => ({
    default: module.SettingsPage,
  })),
);
const AboutPage = lazy(() =>
  import("../settings/AboutPage").then((module) => ({
    default: module.AboutPage,
  })),
);
const BillSplitterPage = lazy(() =>
  import("../bill-splitter/BillSplitterPage").then((module) => ({
    default: module.BillSplitterPage,
  })),
);
const SpiritLevelPage = lazy(() =>
  import("../spirit-level/SpiritLevelPage").then((module) => ({
    default: module.SpiritLevelPage,
  })),
);
const CompassPage = lazy(() =>
  import("../compass/CompassPage").then((module) => ({
    default: module.CompassPage,
  })),
);

const tools: Record<string, { title: string; component: React.ReactNode }> = {
  qr: { title: "QR & Barcode", component: <QRTools /> },
  notes: { title: "Notes", component: <NotesPage /> },
  todo: { title: "To-do List", component: <TodoPage /> },
  calculator: { title: "Calculator", component: <CalculatorPage /> },
  password: { title: "Password Generator", component: <PasswordPage /> },
  text: { title: "Text Tools", component: <TextPage /> },
  "bill-splitter": { title: "Bill Splitter", component: <BillSplitterPage /> },
  converter: { title: "Unit Converter", component: <ConverterPage /> },
  time: { title: "Time Tools", component: <TimePage /> },
  "spirit-level": { title: "Spirit Level", component: <SpiritLevelPage /> },
  compass: { title: "Compass", component: <CompassPage /> },
  favorites: { title: "Favorites", component: <FavoritesPage /> },
  history: { title: "History", component: <HistoryPage /> },
  settings: { title: "Settings", component: <SettingsPage /> },
  about: { title: "About PocketTools", component: <AboutPage /> },
};

export function ToolPage() {
  const { toolId: routeToolId = "" } = useParams();
  const location = useLocation();
  const toolId =
    routeToolId || (location.pathname === "/setting" ? "settings" : "");
  const tool = tools[toolId];

  useEffect(() => {
    if (
      !tool ||
      ["favorites", "history", "settings", "about"].includes(toolId)
    ) {
      return;
    }

    const history = getSaved<(string | { value: string; timestamp: number })[]>(
      STORAGE_KEYS.history,
      [],
    );

    save(
      STORAGE_KEYS.history,
      [
        { value: tool.title, timestamp: Date.now() },
        ...history.filter(
          (item) =>
            (typeof item === "string" ? item : item.value) !== tool.title,
        ),
      ].slice(0, 50),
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
      <Suspense
        fallback={
          <Panel>
            <p
              className="py-8 text-center text-sm text-slate-500"
              role="status"
            >
              Loading tool…
            </p>
          </Panel>
        }
      >
        {tool.component}
      </Suspense>
    </PageLayout>
  );
}
