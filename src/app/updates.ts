import { createContext, useContext } from "react";
import type {
  ApkUpdateInfo,
  OtaUpdateInfo,
} from "../services/updates/ota-update.service";

export type UpdateStatus =
  | "idle"
  | "checking"
  | "current"
  | "available"
  | "downloading"
  | "pending"
  | "error";

export interface UpdatesContextValue {
  status: UpdateStatus;
  otaUpdate: OtaUpdateInfo | null;
  apkUpdate: ApkUpdateInfo | null;
  webUpdateVersion: string | null;
  hasUpdate: boolean;
  latestLabel: string | null;
  installing: boolean;
  pending: boolean;
  error: string | null;
  checkUpdates: (options?: { silent?: boolean }) => Promise<void>;
  installOta: () => Promise<void>;
  downloadApk: () => Promise<void>;
  refreshWeb: () => void;
}

export const UpdatesContext = createContext<UpdatesContextValue | null>(null);

export function useUpdates(): UpdatesContextValue {
  const context = useContext(UpdatesContext);
  if (!context) {
    throw new Error("useUpdates must be used within Providers");
  }
  return context;
}
