export const siteConfig = {
  appNameAr: "نُورَك",
  appNameEn: "Noorak",
  githubOwner: "Ibrahim-Nasser0",
  githubRepo: "islamic_app",
  get githubRepoUrl() {
    return `https://github.com/${this.githubOwner}/${this.githubRepo}`;
  },
  get githubReleasesUrl() {
    return `https://github.com/${this.githubOwner}/${this.githubRepo}/releases/latest`;
  },
  get githubAllReleasesUrl() {
    return `https://github.com/${this.githubOwner}/${this.githubRepo}/releases`;
  },
  defaultVersion: "v1.1.0",
  windowsBetaVersion: "v0.1.0-beta.1",
  minAndroidVersion: "Android 8.0+",
  minWindowsVersion: "Windows 10 / 11 (x64)",
  androidAppId: "com.ibrahimnasser.noorak",
  contentLastUpdatedIso: "2026-12-16",
  androidPackageId: process.env.NEXT_PUBLIC_ANDROID_PACKAGE_ID?.trim() || null,
  androidSha256Fingerprints: (process.env.ANDROID_SHA256_CERT_FINGERPRINTS || "")
    .split(",")
    .map((fp) => fp.trim())
    .filter(Boolean),
  iosAppStoreId: process.env.NEXT_PUBLIC_IOS_APP_ID?.trim() || null,
  iosBundleId: process.env.NEXT_PUBLIC_IOS_BUNDLE_ID?.trim() || null,
  iosTeamId: process.env.IOS_TEAM_ID?.trim() || null,
  googleSiteVerification:
    process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim() || null,
  bingSiteVerification:
    process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION?.trim() ||
    "F927B2141F5045613C97BC8D15D2F621",
  indexNowKey:
    process.env.NEXT_PUBLIC_INDEXNOW_KEY?.trim() ||
    "f23d2836d1314697a5f91cecb589b4ce",
  get googlePlayUrl() {
    return this.androidPackageId
      ? `https://play.google.com/store/apps/details?id=${this.androidPackageId}`
      : null;
  },
  get appStoreUrl() {
    return this.iosAppStoreId
      ? `https://apps.apple.com/app/id${this.iosAppStoreId}`
      : null;
  },
  get siteUrl() {
    const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (explicit) return explicit.replace(/\/+$/, "");
    const vercel =
      process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
      process.env.VERCEL_URL?.trim();
    if (vercel) {
      return `https://${vercel.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
    }
    return process.env.NODE_ENV === "development"
      ? "http://localhost:3000"
      : "https://noorak.vercel.app";
  },
} as const;
