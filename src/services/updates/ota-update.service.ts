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

function getOtaBuildNumber(version: string): number {
  const match = version.match(/^ota-(\d+)$/i);
  return match ? Number(match[1]) : 0;
}

export async function checkForOtaUpdate(): Promise<OtaUpdateInfo | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }

  const [current, response] = await Promise.all([
    CapacitorUpdater.current(),
    fetch(GITHUB_RELEASES_URL, {
      headers: {
        Accept: "application/vnd.github+json",
      },
      cache: "no-store",
    }),
  ]);

  if (!response.ok) {
    throw new Error(`GitHub release check failed: ${response.status}`);
  }

  const releases: GitHubRelease[] = await response.json();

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

  if (!latest) {
    return null;
  }

  const latestBuild = getOtaBuildNumber(latest.tag_name);
  const currentBuild = getOtaBuildNumber(current.bundle.version);

  if (latestBuild <= currentBuild) {
    return null;
  }

  const asset = latest.assets.find(
    (item) =>
      item.name === OTA_ASSET_NAME &&
      item.state === "uploaded"
  );

  if (!asset) {
    throw new Error("OTA ZIP asset is missing from the GitHub release.");
  }

  return {
    version: latest.tag_name,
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
