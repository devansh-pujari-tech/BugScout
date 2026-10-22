const GEMINI_MODEL = 'gemini-3.8-flash';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const MAX_GENERATION_ATTEMPTS = 2;
const GENERATION_TIMEOUT_MS = 60000;
const MAX_RETRY_DELAY_MS = 2000;

interface GeminiPart {
  text: string;
}

interface GeminiMessage {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export async function generateGeminiText(
  contents: GeminiMessage[],
  options: { responseMimeType?: 'application/json'; temperature?: number; maxOutputTokens?: number } = {},
  systemInstruction?: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured.');

  const requestBody = JSON.stringify({
    contents,
    ...(systemInstruction ? { systemInstruction: { parts: [{ text: systemInstruction }] } } : {}),
    generationConfig: {
      temperature: options.temperature ?? 0.3,
      ...(options.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
      ...(options.maxOutputTokens ? { maxOutputTokens: options.maxOutputTokens } : {}),
    },
  });

  let response: Response | undefined;
  let lastError: unknown;
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    try {
      response = await fetch(`${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: requestBody,
        signal: AbortSignal.timeout(GENERATION_TIMEOUT_MS),
        cache: 'no-store',
      });
      if (response.ok || !isRetryableStatus(response.status) || attempt === MAX_GENERATION_ATTEMPTS - 1) break;

      const retryDelay = getRetryDelay(response.headers.get('retry-after'), attempt);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
    } catch (error) {
      lastError = error;
      if (!isRetryableNetworkError(error) || attempt === MAX_GENERATION_ATTEMPTS - 1) {
        throw new Error(`Gemini request failed after ${attempt + 1} attempt(s): ${getErrorMessage(error)}`);
      }
      await new Promise(resolve => setTimeout(resolve, getRetryDelay(null, attempt)));
    }
  }

  if (!response || !response.ok) {
    const status = response?.status || 'unavailable';
    let detail = '';
    if (response) {
      try {
        const payload: unknown = await response.json();
        if (typeof payload === 'object' && payload !== null && 'error' in payload) {
          const providerError = (payload as { error?: { message?: unknown } }).error;
          if (typeof providerError?.message === 'string') detail = ` ${providerError.message.slice(0, 300)}`;
        }
      } catch {
        detail = '';
      }
    }
    const networkDetail = lastError ? ` ${getErrorMessage(lastError)}` : '';
    throw new Error(`Gemini request failed with HTTP ${status} after ${MAX_GENERATION_ATTEMPTS} attempts.${detail}${networkDetail}`);
  }

  const data: unknown = await response.json();
  if (typeof data !== 'object' || data === null || !('candidates' in data)) {
    throw new Error('Gemini returned an invalid response.');
  }
  const candidates = (data as { candidates?: { content?: { parts?: GeminiPart[] } }[] }).candidates;
  const text = candidates?.[0]?.content?.parts
    ?.map(part => part.text)
    .filter((part): part is string => typeof part === 'string')
    .join('')
    .trim();
  if (!text) throw new Error('Gemini returned no response text.');
  return text;
}

function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
}

function isRetryableNetworkError(error: unknown): boolean {
  return error instanceof TypeError ||
    (error instanceof Error && (error.name === 'TimeoutError' || error.name === 'AbortError'));
}

function getRetryDelay(retryAfter: string | null, attempt: number): number {
  const retryAfterSeconds = retryAfter ? Number(retryAfter) : Number.NaN;
  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) {
    return Math.min(MAX_RETRY_DELAY_MS, retryAfterSeconds * 1000);
  }
  return Math.min(MAX_RETRY_DELAY_MS, 1000 * (2 ** attempt));
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.name === 'TimeoutError') {
    return 'the request timed out';
  }
  return error instanceof Error ? error.message : 'unknown network error';
}

export async function checkGeminiAvailability(): Promise<'reachable' | 'unreachable' | 'unconfigured'> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return 'unconfigured';

  try {
    const response = await fetch(`${GEMINI_API_BASE}/models/${GEMINI_MODEL}`, {
      headers: { 'x-goog-api-key': apiKey },
      signal: AbortSignal.timeout(5000),
      cache: 'no-store',
    });
    return response.ok ? 'reachable' : 'unreachable';
  } catch {
    return 'unreachable';
  }
}
