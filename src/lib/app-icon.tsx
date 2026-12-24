import { ImageResponse } from "next/og";

/**
 * The app mark (as in icon.svg) as a PNG, for the web app manifest.
 * Maskable icons are full-bleed with the mark inside the central 60% safe
 * zone, because launchers crop them to circles or squircles.
 */
export function appIcon(size: number, maskable = false) {
  const mark = maskable ? size * 0.6 : size;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: maskable ? "#4f46e5" : "transparent",
      }}
    >
      <svg width={mark} height={mark} viewBox="0 0 64 64">
        <rect width="64" height="64" rx={maskable ? 0 : 14} fill="#4f46e5" />
        <circle
          cx="30"
          cy="30"
          r="15"
          fill="none"
          stroke="#fff"
          strokeWidth="7"
        />
        <path
          d="M38 38l11 11"
          stroke="#fff"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    </div>,
    { width: size, height: size },
  );
}
