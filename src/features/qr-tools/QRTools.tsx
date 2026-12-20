import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Download, QrCode, ScanLine, Share2 } from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import { getSaved, save, STORAGE_KEYS } from "../../services/storage/local-storage";

export function QRTools() {
  const [value, setValue] = useState("");
  const [image, setImage] = useState("");
  const [result, setResult] = useState("");
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const generate = async () => {
    if (!value.trim()) return;

    try {
      const data = await QRCode.toDataURL(value, {
        width: 400,
        margin: 2,
      });

      setImage(data);
      setResult("");

const history = getSaved<(string | { value: string; timestamp: number })[]>(
  STORAGE_KEYS.history,
  []
);

save(STORAGE_KEYS.history, [
  { value, timestamp: Date.now() },
  ...history.filter((item) => (typeof item === "string" ? item : item.value) !== value),
].slice(0, 50));
    } catch {
      setResult("Unable to generate QR code.");
    }
  };

  const share = async () => {
    if (!image) return;
    try {
      const response = await fetch(image);
      const file = new File([await response.blob()], "pockettools-qr.png", { type: "image/png" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({ title: "PocketTools QR code", files: [file] });
      } else if (navigator.share) {
        await navigator.share({ title: "PocketTools QR code", text: value });
      } else {
        await navigator.clipboard.writeText(value);
        setResult("QR content copied to clipboard. Share it from any app.");
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") setResult("Unable to share QR code.");
    }
  };

  useEffect(() => {
    if (!scanning || !videoRef.current) return;

    const reader = new BrowserMultiFormatReader();
    let active = true;
    let controls: { stop: () => void } | undefined;

    reader.decodeFromVideoDevice(undefined, videoRef.current, (res) => {
      if (res && active) {
        setResult(res.getText());
        setScanning(false);
      }
    }).then((cameraControls) => {
      controls = cameraControls;
      if (!active) controls.stop();
    }).catch(() => {
      if (active) {
        setResult("Unable to access camera. Check camera permission.");
        setScanning(false);
      }
    });

    return () => {
      active = false;
      controls?.stop();
    };
  }, [scanning]);

  return (
    <div className="space-y-5">
      <Panel>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"><QrCode size={21} /></span>
          <div><h2 className="font-bold">Create a QR code</h2><p className="text-xs text-slate-500">Turn text or a link into a shareable code.</p></div>
        </div>

        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter text, URL or other content..."
          className="min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
        />

        <button
          onClick={generate}
          className="mt-3 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 sm:w-auto"
        >
          Generate QR
        </button>

        {image && (
          <div className="mt-5 flex flex-col items-center gap-3">
            <img
              src={image}
              alt="Generated QR code"
              className="w-52 rounded-xl border bg-white! p-2"
            />

            <div className="grid w-full max-w-sm grid-cols-2 gap-2">
            <a
              href={image}
              download="pockettools-qr.png"
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold transition hover:bg-slate-50"
            >
              <Download size={16} />
              Download QR
            </a>
            <button onClick={share} className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700">
              <Share2 size={16} /> Share QR
            </button>
            </div>
          </div>
        )}
      </Panel>

      <Panel>
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><ScanLine size={21} /></span>
          <div><h2 className="font-bold">Scan a QR code</h2><p className="text-xs text-slate-500">Use your camera to read a code.</p></div>
        </div>

        {scanning && (
          <video
            ref={videoRef}
            className="mb-3 w-full rounded-2xl bg-black"
          />
        )}

        <button
          onClick={() => {
            setResult("");
            setScanning(!scanning);
          }}
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold transition hover:bg-slate-50 sm:w-auto"
        >
          {scanning ? "Stop Scanner" : "Start Camera Scanner"}
        </button>

        {result && (
          <p className="mt-3 break-all rounded-lg bg-slate-50 p-3 text-sm">
            {result}
          </p>
        )}
      </Panel>
    </div>
  );
}
