/** Copy text to the clipboard. Resolves false if the browser refuses. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/**
 * Share via the native share sheet where available, otherwise copy text and
 * link to the clipboard. Resolves to what happened.
 */
export async function shareText(
  title: string,
  text: string,
  url = window.location.href,
): Promise<"shared" | "copied" | "failed"> {
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url });
      return "shared";
    }
    return (await copyText(`${text}\n${url}`)) ? "copied" : "failed";
  } catch {
    return "failed";
  }
}
