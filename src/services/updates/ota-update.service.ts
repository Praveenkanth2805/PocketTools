
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { CapacitorUpdater } from "@capgo/capacitor-updater";

const GITHUB_RELEASES_URL =
  "https://api.github.com/repos/Praveenkanth2805/PocketTools/releases?per_page=100";

const OTA_ASSET_NAME = "pockettools-ota.zip";

interface GitHubRelease {
  tag_name: string;
  html_url: string;
  body: string | null;
  draft: boolean;
  prerelease: boolean;
  assets: {
    name: string;
    browser_download_url: string;
    state: string;
  }[];
}

export interface OtaUpdateInfo {
  version: string;
  downloadUrl: string;
  releaseUrl: string;
  notes: string;
}

export interface ApkUpdateInfo {
  version: string;
  downloadUrl: string;
  releaseUrl: string;
  notes: string;
}

function getOtaBuildNumber(version: string): number {
  const match = version.match(/^ota-(\d+)$/i);
  return match ? Number(match[1]) : 0;
}

function compareVersions(left: string, right: string): number {
  const a = left.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const b = right.split(".").map((part) => Number.parseInt(part, 10) || 0);

  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const difference = (a[i] || 0) - (b[i] || 0);
    if (difference !== 0) return difference;
  }

  return 0;
}

export async function checkForWebUpdate(currentVersion: string): Promise<string | null> {
  const response = await fetch(`/version.json?t=${Date.now()}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Version check failed");
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("json")) {
    throw new Error("Version response was not JSON");
  }

  const data: { version?: string } = await response.json();
  if (!data.version) {
    throw new Error("Version is missing");
  }

  return compareVersions(data.version, currentVersion) > 0 ? data.version : null;
}

async function getGitHubReleases(): Promise<GitHubRelease[]> {
  const response = await fetch(GITHUB_RELEASES_URL, {
    headers: {
      Accept: "application/vnd.github+json",
    },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`GitHub release check failed: ${response.status}`);
  }

  return response.json();
}

export async function checkForOtaUpdate(): Promise<OtaUpdateInfo | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  const [current, releases] = await Promise.all([
    CapacitorUpdater.current(),
    getGitHubReleases(),
  ]);

  const latest = releases
    .filter(
      (release) =>
        !release.draft &&
        !release.prerelease &&
        /^ota-\d+$/i.test(release.tag_name)
    )
    .sort(
      (a, b) =>
        getOtaBuildNumber(b.tag_name) - getOtaBuildNumber(a.tag_name)
    )[0];

  if (!latest) return null;

  if (
    getOtaBuildNumber(latest.tag_name) <=
    getOtaBuildNumber(current.bundle.version)
  ) {
    return null;
  }

  const asset = latest.assets.find(
    (item) =>
      item.name === OTA_ASSET_NAME &&
      item.state === "uploaded"
  );

  if (!asset) {
    return null;
  }

  return {
    version: latest.tag_name,
    downloadUrl: asset.browser_download_url,
    releaseUrl: latest.html_url,
    notes: latest.body ?? "",
  };
}

export async function checkForApkUpdate(): Promise<ApkUpdateInfo | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  const [appInfo, releases] = await Promise.all([
    CapacitorApp.getInfo(),
    getGitHubReleases(),
  ]);

  const latest = releases
    .filter(
      (release) =>
        !release.draft &&
        !release.prerelease &&
        /^v\d+\.\d+\.\d+$/i.test(release.tag_name)
    )
    .sort((a, b) =>
      compareVersions(
        b.tag_name.slice(1),
        a.tag_name.slice(1)
      )
    )[0];

  if (!latest) return null;

  const latestVersion = latest.tag_name.slice(1);

  if (compareVersions(latestVersion, appInfo.version) <= 0) {
    return null;
  }

  const asset = latest.assets.find(
    (item) =>
      item.name.toLowerCase().endsWith(".apk") &&
      item.state === "uploaded"
  );

  if (!asset) {
    return null;
  }

  return {
    version: latestVersion,
    downloadUrl: asset.browser_download_url,
    releaseUrl: latest.html_url,
    notes: latest.body ?? "",
  };
}

export async function installOtaUpdate(
  update: OtaUpdateInfo
): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    throw new Error("OTA updates are only available in the native app.");
  }

  const current = await CapacitorUpdater.current();

  if (
    getOtaBuildNumber(update.version) <=
    getOtaBuildNumber(current.bundle.version)
  ) {
    throw new Error("This OTA update is already installed or outdated.");
  }

  const bundle = await CapacitorUpdater.download({
    url: update.downloadUrl,
    version: update.version,
  });

  await CapacitorUpdater.next({
    id: bundle.id,
  });
}
