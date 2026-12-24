import { appIcon } from "@/lib/app-icon";

// Prerendered at build time: a maskable 512×512 PNG for Android launchers.
export function GET() {
  return appIcon(512, true);
}
