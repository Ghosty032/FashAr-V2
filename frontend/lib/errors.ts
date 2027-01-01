/**
 * Extract a human-readable message from an unknown thrown value.
 *
 * `catch` bindings are `unknown` rather than `any` so that reading `.message` off a thrown
 * string, or a rejected promise carrying a plain object, is a compile error instead of
 * `undefined` leaking into a user-facing toast.
 */
export function errorMessage(err: unknown, fallback = "Something went wrong"): string {
  if (err instanceof Error && err.message) return err.message;
  if (typeof err === "string" && err) return err;
  if (err && typeof err === "object" && "message" in err) {
    const message = (err as { message: unknown }).message;
    if (typeof message === "string" && message) return message;
  }
  return fallback;
}

/**
 * Pick the message to show from an API error body of the form { error, details }.
 *
 * `details` carries the actual reason ("Rate limit reached…"); `error` is only a category
 * ("AI Engine Error"). Details that are not a string (FastAPI validation errors) or that run
 * long (raw model output) are not fit for a toast, so those use the fallback.
 */
export function apiErrorMessage(body: unknown, fallback: string): string {
  if (!body || typeof body !== "object") return fallback;
  const { error, details } = body as { error?: unknown; details?: unknown };

  if (details) {
    return typeof details === "string" && details.length <= 160 ? details : fallback;
  }
  return typeof error === "string" && error ? error : fallback;
}

/** True for the DOMException an AbortSignal.timeout() raises. */
export function isTimeoutError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err !== null &&
    "name" in err &&
    ((err as { name: unknown }).name === "TimeoutError" ||
      (err as { name: unknown }).name === "AbortError")
  );
}
