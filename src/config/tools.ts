import {
  ArrowRight,
  Calculator,
  CheckSquare,
  Clock,
  Compass,
  FileText,
  Gauge,
  LockKeyhole,
  QrCode,
  Receipt,
  Type,
  type LucideIcon,
} from "lucide-react";

export interface ToolDefinition {
  id: string;
  name: string;
  shortName?: string;
  description: string;
  icon: LucideIcon;
  color: string;
}

export const TOOLS: ToolDefinition[] = [
  {
    id: "qr",
    name: "QR & Barcode",
    shortName: "QR / Bar",
    description: "Create and scan QR codes and barcodes.",
    icon: QrCode,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300",
  },
  {
    id: "notes",
    name: "Notes",
    description: "Capture your thoughts and ideas.",
    icon: FileText,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  },
  {
    id: "todo",
    name: "To-do List",
    description: "Organize tasks and stay productive.",
    icon: CheckSquare,
    color:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  {
    id: "calculator",
    name: "Calculator",
    description: "Quick calculations whenever you need.",
    icon: Calculator,
    color:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  },
  {
    id: "password",
    name: "Password Generator",
    shortName: "Password",
    description: "Generate strong and secure passwords.",
    icon: LockKeyhole,
    color: "bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300",
  },
  {
    id: "text",
    name: "Text Tools",
    description: "Format, transform and analyze text.",
    icon: Type,
    color: "bg-cyan-50 text-cyan-600 dark:bg-cyan-500/15 dark:text-cyan-300",
  },
  {
    id: "bill-splitter",
    name: "Bill Splitter",
    shortName: "Bill Split",
    description: "Split a shared bill and tip fairly.",
    icon: Receipt,
    color:
      "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-500/15 dark:text-fuchsia-300",
  },
  {
    id: "converter",
    name: "Unit Converter",
    shortName: "Converter",
    description: "Convert units quickly and accurately.",
    icon: ArrowRight,
    color:
      "bg-orange-50 text-orange-600 dark:bg-orange-500/15 dark:text-orange-300",
  },
  {
    id: "time",
    name: "Time Tools",
    description: "Timers, stopwatch and time utilities.",
    icon: Clock,
    color:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300",
  },
  {
    id: "spirit-level",
    name: "Spirit Level",
    shortName: "Level",
    description: "Check horizontal, vertical, and surface level.",
    icon: Gauge,
    color: "bg-lime-50 text-lime-700 dark:bg-lime-500/15 dark:text-lime-300",
  },
  {
    id: "compass",
    name: "Compass",
    description: "Find your heading and cardinal direction.",
    icon: Compass,
    color: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
  },
];
