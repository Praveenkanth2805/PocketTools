
import { useEffect, useState } from "react";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { Download, RefreshCw, Smartphone, X } from "lucide-react";
import {
  checkForApkUpdate,
  checkForOtaUpdate,
  installOtaUpdate,
  type ApkUpdateInfo,
  type OtaUpdateInfo,
} from "../../services/updates/ota-update.service";

export function UpdatePrompt() {
  const [otaUpdate, setOtaUpdate] = useState<OtaUpdateInfo | null>(null);
  const [apkUpdate, setApkUpdate] = useState<ApkUpdateInfo | null>(null);
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;

    const checkUpdates = async () => {
      if (!Capacitor.isNativePlatform()) return;

      const [ota, apk] = await Promise.allSettled([
        checkForOtaUpdate(),
        checkForApkUpdate(),
      ]);

      if (!active) return;

      const otaResult = ota.status === "fulfilled" ? ota.value : null;
      const apkResult = apk.status === "fulfilled" ? apk.value : null;

      setOtaUpdate(otaResult);
      setApkUpdate(apkResult);
      setVisible(Boolean(otaResult || apkResult));
    };

    void checkUpdates().catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handleOtaInstall = async () => {
    if (!otaUpdate) return;

    setInstalling(true);

    try {
      await installOtaUpdate(otaUpdate);
      setPending(true);
    } catch {
      setInstalling(false);
    }
  };

const handleApkDownload = async () => {
  if (!apkUpdate) return;

  await Browser.open({ url: apkUpdate.downloadUrl });
};

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl"
      >
        <button
          onClick={() => setVisible(false)}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 hover:bg-slate-100"
        >
          <X size={18} />
        </button>

        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          {pending ? <RefreshCw size={27} /> : <Download size={27} />}
        </div>

        <h2 className="text-center text-xl font-bold text-slate-900">
          {pending ? "Update ready" : "Update available"}
        </h2>

        <p className="mt-2 text-center text-sm leading-6 text-slate-500">
          {pending
            ? "OTA update downloaded. Restart PocketTools to apply it."
            : "A newer version of PocketTools is available."}
        </p>

        {!pending && (
          <div className="mt-5 space-y-3">
            {otaUpdate && (
              <button
                onClick={handleOtaInstall}
                disabled={installing}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
              >
                <Download size={17} />
                {installing ? "Downloading OTA..." : `Install OTA ${otaUpdate.version}`}
              </button>
            )}

            {apkUpdate && (
              <button
                onClick={handleApkDownload}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 active:bg-blue-800"
              >
                <Smartphone size={17} />
                Download APK {apkUpdate.version}
              </button>
            )}
          </div>
        )}

        <button
          onClick={() => setVisible(false)}
          disabled={installing}
          className="mt-3 w-full rounded-xl px-4 py-3 text-sm font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-60"
        >
          {pending ? "Close and restart later" : "Later"}
        </button>
      </div>
    </div>
  );
}
