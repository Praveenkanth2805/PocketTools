import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { BrowserMultiFormatReader } from "@zxing/browser";
import { Download, Share2 } from "lucide-react";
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

      const history = getSaved<string[]>(STORAGE_KEYS.history, []);
      save(STORAGE_KEYS.history, [value, ...history].slice(0, 50));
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
        <h2 className="mb-3 text-lg font-bold">QR Code Generator</h2>

        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter text, URL or other content..."
          className="min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
        />

        <button
          onClick={generate}
          className="mt-3 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white"
        >
          Generate QR
        </button>

        {image && (
          <div className="mt-5 flex flex-col items-center gap-3">
            <img
              src={image}
              alt="Generated QR code"
              className="w-52 rounded-xl border p-2"
            />

            <div className="flex flex-wrap justify-center gap-2">
            <a
              href={image}
              download="pockettools-qr.png"
              className="flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold"
            >
              <Download size={16} />
              Download QR
            </a>
            <button onClick={share} className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
              <Share2 size={16} /> Share QR
            </button>
            </div>
          </div>
        )}
      </Panel>

      <Panel>
        <h2 className="mb-3 text-lg font-bold">QR Code Scanner</h2>

        {scanning && (
          <video
            ref={videoRef}
            className="mb-3 w-full rounded-xl bg-black"
          />
        )}

        <button
          onClick={() => {
            setResult("");
            setScanning(!scanning);
          }}
          className="rounded-xl border px-4 py-3 text-sm font-semibold"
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
