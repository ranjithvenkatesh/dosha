/** The quiz address without any query or hash, so nothing but the page is shared. */
export const quizUrl = () => `${window.location.origin}${window.location.pathname}`;

/**
 * Shares only the Dosha type and the quiz URL, never answers or scores.
 * Uses the Web Share API where available (mostly mobile), otherwise copies to the clipboard.
 * Returns a status message for the user.
 */
export async function shareResult(text: string): Promise<string> {
  const url = quizUrl();
  if (typeof navigator.share === "function") {
    try {
      await navigator.share({ title: "Moss and Lichens Labs | Dosha Quiz", text, url });
      return "";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "";
      // Fall through to copying.
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return "Link copied. Paste it anywhere to share your Dosha type.";
  } catch {
    return `Copy this to share: ${text} ${url}`;
  }
}
