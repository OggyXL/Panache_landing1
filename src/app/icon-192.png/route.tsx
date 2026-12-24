import { appIcon } from "@/lib/app-icon";

// Prerendered at build time: a 192×192 PNG for the web app manifest.
export function GET() {
  return appIcon(192);
}
