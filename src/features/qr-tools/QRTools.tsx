import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser";
import {
  Barcode,
  Camera,
  Check,
  Copy,
  Download,
  ExternalLink,
  Flashlight,
  FlashlightOff,
  Image as ImageIcon,
  QrCode,
  RefreshCw,
  ScanLine,
  Share2,
  SwitchCamera,
} from "lucide-react";
import { Panel } from "../../components/layout/Panel";
import {
  getSaved,
  save,
  STORAGE_KEYS,
} from "../../services/storage/local-storage";
import {
  encodeBarcode,
  renderBarcodeToDataUrl,
  type BarcodeFormat,
} from "./barcode";

type ActiveTab = "generate" | "scan";
type GeneratorType = "qr" | "barcode";

interface ScanResult {
  text: string;
  format: string;
}

const FORMAT_LABELS: Record<string, string> = {
  "0": "AZTEC",
  "1": "CODABAR",
  "2": "Code 39",
  "3": "Code 93",
  "4": "Code 128",
  "5": "Data Matrix",
  "6": "EAN-8",
  "7": "EAN-13",
  "8": "ITF",
  "9": "MaxiCode",
  "10": "PDF 417",
  "11": "QR Code",
  "12": "RSS-14",
  "13": "RSS Expanded",
  "14": "UPC-A",
  "15": "UPC-E",
  "16": "UPC/EAN Ext",
};

const BARCODE_FORMAT_HINTS: Record<BarcodeFormat, string> = {
  CODE128: "Letters, numbers & symbols (printable ASCII)",
  EAN13: "12 or 13 numeric digits (auto check digit for 12 digits)",
  CODE39: "A–Z, 0–9, space, and - . $ / + %",
};

function saveToHistory(entry: string) {
  const trimmed = entry.trim();
  if (!trimmed) return;

  const history = getSaved<(string | { value: string; timestamp: number })[]>(
    STORAGE_KEYS.history,
    [],
  );

  save(
    STORAGE_KEYS.history,
    [
      { value: trimmed, timestamp: Date.now() },
      ...history.filter(
        (item) => (typeof item === "string" ? item : item.value) !== trimmed,
      ),
    ].slice(0, 50),
  );
}

function getSafeHttpUrl(value: string): string | null {
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Not a URL.
  }
  return null;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

export function QRTools() {
  const [tab, setTab] = useState<ActiveTab>("generate");
  const [genType, setGenType] = useState<GeneratorType>("qr");
  const [barcodeFormat, setBarcodeFormat] = useState<BarcodeFormat>("CODE128");
  const [value, setValue] = useState("");
  const [image, setImage] = useState("");
  const [generatedLabel, setGeneratedLabel] = useState("");
  const [genError, setGenError] = useState("");
  const [shareNote, setShareNote] = useState("");

  // Scanner state
  const [scanning, setScanning] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanError, setScanError] = useState("");
  const [copied, setCopied] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">(
    "environment",
  );
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchOn, setTorchOn] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopScanner = useCallback(() => {
    controlsRef.current?.stop();
    controlsRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setTorchOn(false);
    setTorchSupported(false);
    setStartingCamera(false);
    setScanning(false);
  }, []);

  // Stop camera automatically when leaving Scan tab or unmounting.
  useEffect(() => {
    if (tab !== "scan") {
      stopScanner();
    }
  }, [tab, stopScanner]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  const generate = async () => {
    const input = value.trim();
    if (!input) {
      setGenError("Enter text or numbers to generate a code.");
      return;
    }

    setGenError("");
    setShareNote("");

    try {
      if (genType === "qr") {
        const data = await QRCode.toDataURL(input, {
          width: 512,
          margin: 2,
        });
        setImage(data);
        setGeneratedLabel("QR Code");
      } else {
        const encoded = encodeBarcode(input, barcodeFormat);
        const data = renderBarcodeToDataUrl(encoded);
        setImage(data);
        setGeneratedLabel(barcodeFormat === "EAN13" ? "EAN-13" : barcodeFormat);
      }

      saveToHistory(input);
    } catch (error) {
      setImage("");
      setGenError(
        error instanceof Error ? error.message : "Unable to generate code.",
      );
    }
  };

  const downloadImage = async () => {
    if (!image) return;
    setShareNote("");

    try {
      const response = await fetch(image);
      const blob = await response.blob();
      const filename =
        genType === "qr"
          ? "pockettools-qr.png"
          : `pockettools-barcode-${barcodeFormat.toLowerCase()}.png`;
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setShareNote("Use Share to save this image on your device.");
    }
  };

  const shareImage = async () => {
    if (!image) return;
    setShareNote("");

    try {
      const response = await fetch(image);
      const blob = await response.blob();
      const filename =
        genType === "qr"
          ? "pockettools-qr.png"
          : `pockettools-barcode-${barcodeFormat.toLowerCase()}.png`;
      const file = new File([blob], filename, { type: "image/png" });

      if (
        navigator.share &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: `PocketTools ${generatedLabel || "code"}`,
          files: [file],
        });
      } else if (navigator.share) {
        await navigator.share({
          title: `PocketTools ${generatedLabel || "code"}`,
          text: value,
        });
      } else {
        const ok = await copyToClipboard(value);
        setShareNote(
          ok
            ? "Content copied to clipboard."
            : "Unable to share on this device.",
        );
      }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        setShareNote("Unable to share image right now.");
      }
    }
  };

  // Start camera stream whenever scanning is active.
  useEffect(() => {
    if (!scanning || tab !== "scan") return;

    let cancelled = false;
    const reader = new BrowserMultiFormatReader();

    const start = async () => {
      setScanError("");
      setStartingCamera(true);

      if (!navigator.mediaDevices?.getUserMedia) {
        setScanError(
          "Camera scanning is not supported on this browser/device. Try scanning from an image instead.",
        );
        setStartingCamera(false);
        setScanning(false);
        return;
      }

      try {
        const constraints: MediaStreamConstraints = selectedDeviceId
          ? { video: { deviceId: { exact: selectedDeviceId } }, audio: false }
          : {
              video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1280 },
                height: { ideal: 720 },
              },
              audio: false,
            };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        // Detect torch support
        const [track] = stream.getVideoTracks();
        const caps = track?.getCapabilities?.() as
          | { torch?: boolean }
          | undefined;
        setTorchSupported(Boolean(caps?.torch));

        // Enumerate cameras for switching after permission is granted
        try {
          const allDevices = await navigator.mediaDevices.enumerateDevices();
          const videoDevices = allDevices.filter(
            (device) => device.kind === "videoinput",
          );
          setDevices(videoDevices);
        } catch {
          // Ignore enumeration failure.
        }

        if (!videoRef.current) return;

        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});

        const controls = await reader.decodeFromStream(
          stream,
          videoRef.current,
          (result) => {
            if (!result || cancelled) return;

            const text = result.getText();
            const fmtKey = String(result.getBarcodeFormat());
            const format = FORMAT_LABELS[fmtKey] ?? "Code";

            navigator.vibrate?.(25);
            saveToHistory(text);
            setScanResult({ text, format });
            setCopied(false);
            cancelled = true;
            stopScanner();
          },
        );

        if (cancelled) {
          controls.stop();
          return;
        }

        controlsRef.current = controls;
      } catch (error) {
        if (cancelled) return;
        const name = error instanceof Error ? error.name : "";
        if (name === "NotAllowedError" || name === "PermissionDeniedError") {
          setScanError(
            "Camera permission denied. Allow camera access in app or browser settings and try again.",
          );
        } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
          setScanError(
            "No camera detected on this device. Use Scan from image instead.",
          );
        } else {
          setScanError(
            "Unable to start camera scanner. Check permissions or try Scan from image.",
          );
        }
        setScanning(false);
      } finally {
        if (!cancelled) setStartingCamera(false);
      }
    };

    void start();

    return () => {
      cancelled = true;
      controlsRef.current?.stop();
      controlsRef.current = null;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [scanning, tab, selectedDeviceId, facingMode, stopScanner]);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;

    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      setTorchSupported(false);
    }
  };

  const switchCamera = () => {
    setTorchOn(false);
    setTorchSupported(false);

    if (devices.length > 1) {
      const currentIndex = selectedDeviceId
        ? devices.findIndex((d) => d.deviceId === selectedDeviceId)
        : 0;
      const nextDevice = devices[(currentIndex + 1) % devices.length];
      setSelectedDeviceId(nextDevice.deviceId);
    } else {
      setSelectedDeviceId(null);
      setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
    }
  };

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    stopScanner();
    setScanError("");
    setScanResult(null);

    const objectUrl = URL.createObjectURL(file);
    try {
      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImageUrl(objectUrl);
      const text = result.getText();
      const fmtKey = String(result.getBarcodeFormat());
      const format = FORMAT_LABELS[fmtKey] ?? "Code";

      saveToHistory(text);
      setScanResult({ text, format });
      setCopied(false);
    } catch {
      setScanError(
        "No QR code or barcode found in that image. Try a clearer, well-lit photo.",
      );
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  };

  const handleCopyResult = async () => {
    if (!scanResult) return;
    const ok = await copyToClipboard(scanResult.text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const safeUrl = scanResult ? getSafeHttpUrl(scanResult.text) : null;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Generate / Scan Tabs */}
      <div
        className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
        role="tablist"
        aria-label="QR and Barcode mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "generate"}
          onClick={() => setTab("generate")}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
            tab === "generate"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <QrCode size={17} />
          Generate
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === "scan"}
          onClick={() => setTab("scan")}
          className={`flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition ${
            tab === "scan"
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
          }`}
        >
          <ScanLine size={17} />
          Scan
        </button>
      </div>

      {tab === "generate" && (
        <Panel>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300">
              {genType === "qr" ? <QrCode size={21} /> : <Barcode size={21} />}
            </span>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                {genType === "qr" ? "Create a QR code" : "Create a barcode"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {genType === "qr"
                  ? "Turn text or a link into a shareable QR code."
                  : "Generate a crisp, scannable 1D barcode."}
              </p>
            </div>
          </div>

          {/* QR / Barcode Switch */}
          <div
            className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
            role="group"
            aria-label="Code type"
          >
            <button
              type="button"
              aria-pressed={genType === "qr"}
              onClick={() => {
                setGenType("qr");
                setImage("");
                setGenError("");
                setShareNote("");
              }}
              className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition sm:text-sm ${
                genType === "qr"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <QrCode size={15} />
              QR Code
            </button>

            <button
              type="button"
              aria-pressed={genType === "barcode"}
              onClick={() => {
                setGenType("barcode");
                setImage("");
                setGenError("");
                setShareNote("");
              }}
              className={`flex min-h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition sm:text-sm ${
                genType === "barcode"
                  ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-300"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Barcode size={15} />
              Barcode
            </button>
          </div>

          {genType === "barcode" && (
            <div className="mb-4">
              <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Barcode format
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "CODE128", label: "Code 128" },
                    { id: "EAN13", label: "EAN-13" },
                    { id: "CODE39", label: "Code 39" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={barcodeFormat === item.id}
                    onClick={() => {
                      setBarcodeFormat(item.id);
                      setImage("");
                      setGenError("");
                    }}
                    className={`min-h-10 rounded-xl border text-xs font-semibold transition ${
                      barcodeFormat === item.id
                        ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-300"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                {BARCODE_FORMAT_HINTS[barcodeFormat]}
              </p>
            </div>
          )}

          {genType === "qr" ? (
            <textarea
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setGenError("");
              }}
              placeholder="Enter text, URL, Wi-Fi info, or other content..."
              className="min-h-28 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-indigo-500"
            />
          ) : (
            <input
              type={barcodeFormat === "EAN13" ? "tel" : "text"}
              inputMode={barcodeFormat === "EAN13" ? "numeric" : "text"}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setGenError("");
              }}
              placeholder={
                barcodeFormat === "EAN13"
                  ? "e.g. 590123412345"
                  : barcodeFormat === "CODE39"
                    ? "e.g. POCKET-123"
                    : "e.g. Item-2026-001"
              }
              className="w-full rounded-xl border border-slate-200 p-3 text-sm font-mono outline-none focus:border-indigo-500"
            />
          )}

          {genError && (
            <p className="mt-2.5 rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
              {genError}
            </p>
          )}

          <button
            type="button"
            onClick={() => void generate()}
            className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 active:scale-[0.99] sm:w-auto"
          >
            {genType === "qr" ? <QrCode size={17} /> : <Barcode size={17} />}
            Generate {genType === "qr" ? "QR Code" : "Barcode"}
          </button>

          {image && (
            <div className="mt-5 flex flex-col items-center gap-3.5">
              <div className="flex w-full justify-center overflow-x-auto rounded-2xl border border-slate-200 bg-white! p-4 shadow-sm">
                <img
                  src={image}
                  alt={`Generated ${generatedLabel}`}
                  className={
                    genType === "qr"
                      ? "h-52 w-52 object-contain"
                      : "max-h-48 w-auto max-w-full object-contain"
                  }
                />
              </div>

              <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {generatedLabel}
              </span>

              <div className="grid w-full max-w-sm grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => void downloadImage()}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download size={16} />
                  Download
                </button>
                <button
                  type="button"
                  onClick={() => void shareImage()}
                  className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                  <Share2 size={16} />
                  Share
                </button>
              </div>

              {shareNote && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {shareNote}
                </p>
              )}
            </div>
          )}
        </Panel>
      )}

      {tab === "scan" && (
        <Panel>
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
              <ScanLine size={21} />
            </span>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white">
                Scan QR & Barcode
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Point your camera at a QR code or barcode, or pick a photo.
              </p>
            </div>
          </div>

          {/* Scanner Viewport */}
          <div className="relative overflow-hidden rounded-2xl bg-slate-950">
            <div className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className={`h-full w-full object-cover ${
                  scanning ? "opacity-100" : "opacity-0"
                }`}
              />

              {scanning && (
                <>
                  {/* Dark edge vignette + viewfinder frame */}
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
                    <div className="relative h-52 w-52 max-w-[72%] sm:h-56 sm:w-56">
                      <span className="absolute left-0 top-0 h-8 w-8 rounded-tl-2xl border-l-4 border-t-4 border-indigo-400" />
                      <span className="absolute right-0 top-0 h-8 w-8 rounded-tr-2xl border-r-4 border-t-4 border-indigo-400" />
                      <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-2xl border-b-4 border-l-4 border-indigo-400" />
                      <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-2xl border-b-4 border-r-4 border-indigo-400" />
                      <span className="animate-scan-line absolute inset-x-3 h-0.5 rounded-full bg-indigo-400 shadow-[0_0_12px_rgba(129,140,248,0.9)]" />
                    </div>
                  </div>

                  {/* In-camera quick controls */}
                  <div className="absolute right-3 top-3 flex gap-2">
                    {torchSupported && (
                      <button
                        type="button"
                        onClick={() => void toggleTorch()}
                        aria-label={
                          torchOn ? "Turn off flashlight" : "Turn on flashlight"
                        }
                        className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/70 text-white backdrop-blur-md transition hover:bg-slate-900"
                      >
                        {torchOn ? (
                          <FlashlightOff size={18} />
                        ) : (
                          <Flashlight size={18} />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={switchCamera}
                      aria-label="Switch camera"
                      className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/70 text-white backdrop-blur-md transition hover:bg-slate-900"
                    >
                      <SwitchCamera size={18} />
                    </button>
                  </div>

                  {startingCamera && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/75 text-white">
                      <RefreshCw size={24} className="mb-2 animate-spin" />
                      <p className="text-xs font-medium">Starting camera…</p>
                    </div>
                  )}
                </>
              )}

              {!scanning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-slate-300">
                  <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-indigo-300">
                    <Camera size={28} />
                  </div>
                  <p className="text-sm font-semibold text-white">
                    Camera is ready
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-400">
                    Supports QR, EAN-13, EAN-8, UPC, Code 128, Code 39, and more.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Scanner action buttons */}
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                if (scanning) {
                  stopScanner();
                } else {
                  setScanError("");
                  setScanResult(null);
                  setScanning(true);
                }
              }}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                scanning
                  ? "border border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300"
                  : "bg-indigo-600 text-white hover:bg-indigo-700"
              }`}
            >
              <Camera size={17} />
              {scanning ? "Stop Camera" : "Start Camera"}
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ImageIcon size={17} />
              Scan from Image
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(event) => void handleImageUpload(event)}
              className="hidden"
            />
          </div>

          {scanError && (
            <p className="mt-3 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium leading-5 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300 sm:text-sm">
              {scanError}
            </p>
          )}

          {scanResult && (
            <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {scanResult.format}
                </span>
                <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                  Saved to history
                </span>
              </div>

              <p className="break-all rounded-xl bg-white p-3 font-mono text-sm leading-6 text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                {scanResult.text}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => void handleCopyResult()}
                  className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 sm:flex-none sm:px-4 sm:text-sm"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? "Copied" : "Copy"}
                </button>

                {safeUrl && (
                  <a
                    href={safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:flex-none sm:px-4 sm:text-sm"
                  >
                    <ExternalLink size={15} />
                    Open link
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setScanResult(null);
                    setScanError("");
                    setScanning(true);
                  }}
                  className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 sm:flex-none sm:px-4 sm:text-sm"
                >
                  <RefreshCw size={15} />
                  Scan again
                </button>
              </div>
            </div>
          )}
        </Panel>
      )}
    </div>
  );
}
