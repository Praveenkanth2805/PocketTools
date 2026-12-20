import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { APP_VERSION } from "../config/app";
import { STORAGE_KEYS } from "../services/storage/local-storage";
import {
  checkForApkUpdate,
  checkForOtaUpdate,
  checkForWebUpdate,
  installOtaUpdate,
  type ApkUpdateInfo,
  type OtaUpdateInfo,
} from "../services/updates/ota-update.service";
import {
  ThemeContext,
  type ResolvedTheme,
  type ThemeMode,
} from "./theme";
import { UpdatesContext, type UpdateStatus } from "./updates";

function readStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.theme);
    if (saved === "light" || saved === "dark" || saved === "system") {
      return saved;
    }
  } catch {
    // Ignore storage read errors.
  }
  return "system";
}

function getSystemTheme(): ResolvedTheme {
  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function applyThemeToDocument(resolved: ResolvedTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;

  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );
  if (meta) {
    meta.setAttribute("content", resolved === "dark" ? "#0f172a" : "#ffffff");
  }
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>(getSystemTheme);

  const resolvedTheme: ResolvedTheme =
    theme === "system" ? systemTheme : theme;

  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEYS.theme) {
        setThemeState(readStoredTheme());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, next);
    } catch {
      // Ignore storage write errors.
    }
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

function UpdateProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<UpdateStatus>("idle");
  const [otaUpdate, setOtaUpdate] = useState<OtaUpdateInfo | null>(null);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateInfo | null>(null);
  const [webUpdateVersion, setWebUpdateVersion] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkUpdates = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent ?? false;

    if (!silent) {
      setStatus("checking");
      setError(null);
    }

    try {
      if (Capacitor.isNativePlatform()) {
        const [otaResult, apkResult] = await Promise.allSettled([
          checkForOtaUpdate(),
          checkForApkUpdate(),
        ]);

        const nextOta = otaResult.status === "fulfilled" ? otaResult.value : null;
        const nextApk = apkResult.status === "fulfilled" ? apkResult.value : null;
        const bothFailed =
          otaResult.status === "rejected" && apkResult.status === "rejected";

        setOtaUpdate(nextOta);
        setApkUpdate(nextApk);
        setWebUpdateVersion(null);

        if (nextOta || nextApk) {
          setStatus("available");
          setError(null);
        } else if (bothFailed) {
          if (!silent) {
            setStatus("error");
            setError("Couldn’t check for updates. Please try again.");
          }
        } else {
          setStatus("current");
          setError(null);
        }

        return;
      }

      const nextWebVersion = await checkForWebUpdate(APP_VERSION);
      setOtaUpdate(null);
      setApkUpdate(null);
      setWebUpdateVersion(nextWebVersion);
      setStatus(nextWebVersion ? "available" : "current");
      setError(null);
    } catch {
      if (!silent) {
        setStatus("error");
        setError("Couldn’t check for updates. Please try again.");
      }
    }
  }, []);

  useEffect(() => {
    void checkUpdates({ silent: true });
  }, [checkUpdates]);

  const installOta = useCallback(async () => {
    if (!otaUpdate) return;

    setInstalling(true);
    setStatus("downloading");
    setError(null);

    try {
      await installOtaUpdate(otaUpdate);
      setPending(true);
      setStatus("pending");
    } catch {
      setStatus("error");
      setError("Failed to download OTA update. Please try again.");
    } finally {
      setInstalling(false);
    }
  }, [otaUpdate]);

  const downloadApk = useCallback(async () => {
    if (!apkUpdate) return;

    try {
      await Browser.open({ url: apkUpdate.downloadUrl });
    } catch {
      window.open(apkUpdate.downloadUrl, "_blank", "noopener,noreferrer");
    }
  }, [apkUpdate]);

  const refreshWeb = useCallback(() => {
    window.location.reload();
  }, []);

  const hasUpdate = Boolean(otaUpdate || apkUpdate || webUpdateVersion);
  const latestLabel =
    otaUpdate?.version ?? apkUpdate?.version ?? webUpdateVersion ?? null;

  const value = useMemo(
    () => ({
      status,
      otaUpdate,
      apkUpdate,
      webUpdateVersion,
      hasUpdate,
      latestLabel,
      installing,
      pending,
      error,
      checkUpdates,
      installOta,
      downloadApk,
      refreshWeb,
    }),
    [
      status,
      otaUpdate,
      apkUpdate,
      webUpdateVersion,
      hasUpdate,
      latestLabel,
      installing,
      pending,
      error,
      checkUpdates,
      installOta,
      downloadApk,
      refreshWeb,
    ],
  );

  return (
    <UpdatesContext.Provider value={value}>{children}</UpdatesContext.Provider>
  );
}

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <ThemeProvider>
      <UpdateProvider>{children}</UpdateProvider>
    </ThemeProvider>
  );
}
