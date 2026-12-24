import { appIcon } from "@/lib/app-icon";

// Prerendered at build time: a 512×512 PNG for the web app manifest.
export function GET() {
  return appIcon(512);
}
