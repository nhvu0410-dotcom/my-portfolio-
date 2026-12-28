const INQUIRY_API_URL = import.meta.env.VITE_INQUIRY_API_URL || "/api/inquiry";

const REQUEST_TIMEOUT_MS = 12_000;

export type InquiryErrorCode =
  | "rate_limit"
  | "duplicate"
  | "invalid"
  | "network"
  | "unknown";

export class InquirySubmissionError extends Error {
  readonly code: InquiryErrorCode;

  constructor(code: InquiryErrorCode, message: string) {
    super(message);
    this.name = "InquirySubmissionError";
    this.code = code;
  }
}

export interface ProjectInquiryPayload {
  name: string;
  email: string;
  company?: string;
  brief: string;
  language: "en" | "vi" | "zh";
}

interface InquiryErrorBody {
  error?: string;
}

export async function submitProjectInquiry(
  payload: ProjectInquiryPayload
): Promise<void> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  let response: Response;
  try {
    response = await fetch(INQUIRY_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: payload.name.trim(),
        email: payload.email.trim(),
        company: payload.company?.trim() || undefined,
        brief: payload.brief.trim(),
        language: payload.language,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Network request failed.";
    throw new InquirySubmissionError("network", message);
  } finally {
    window.clearTimeout(timeoutId);
  }

  if (response.ok) {
    return;
  }

  let errorBody: InquiryErrorBody = {};
  try {
    errorBody = (await response.json()) as InquiryErrorBody;
  } catch {
    // Non-JSON error response; fall through to status-based classification.
  }

  const errCode = errorBody.error ?? "";

  if (errCode === "rate_limit" || response.status === 429) {
    throw new InquirySubmissionError("rate_limit", "Rate limited.");
  }

  if (errCode === "duplicate" || response.status === 409) {
    throw new InquirySubmissionError("duplicate", "Duplicate inquiry.");
  }

  if (
    errCode === "invalid" ||
    response.status === 400 ||
    response.status === 413
  ) {
    throw new InquirySubmissionError("invalid", "Invalid input.");
  }

  throw new InquirySubmissionError(
    "unknown",
    `Request failed with status ${response.status}.`
  );
}
