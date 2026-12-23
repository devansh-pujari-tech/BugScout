const GEMINI_MODEL = 'gemini-3.8-flash';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const OPENROUTER_API_BASE = 'https://openrouter.ai/api/v1';
const DEFAULT_OPENROUTER_MODEL = 'nvidia/nemotron-3.5-lightning:free';
const MAX_GENERATION_ATTEMPTS = 2;
const GENERATION_TIMEOUT_MS = 60000;
const MAX_RETRY_DELAY_MS = 2000;

interface GeminiPart {
  text: string;
}

export interface AIMessage {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

export interface AIGenerationOptions {
  responseMimeType?: 'application/json';
  temperature?: number;
  maxOutputTokens?: number;
}

function getOpenRouterApiKey(): string | undefined {
  const key = process.env.OPENROUTER_API_KEY || process.env.NVIDIA_API_KEY;
  return key?.trim() || undefined;
}

function getOpenRouterModel(): string {
  return (
    process.env.OPENROUTER_MODEL?.trim() ||
    process.env.NVIDIA_MODEL?.trim() ||
    DEFAULT_OPENROUTER_MODEL
  );
}

export function getActiveAIProviderInfo(): {
  provider: string;
  model: string;
  configured: boolean;
} {
  if (getOpenRouterApiKey()) {
    return {
      provider: 'OpenRouter (NVIDIA)',
      model: getOpenRouterModel(),
      configured: true,
    };
  }
  return {
    provider: 'Google Gemini',
    model: GEMINI_MODEL,
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };
}

export async function generateAIText(
  contents: AIMessage[],
  options: AIGenerationOptions = {},
  systemInstruction?: string
): Promise<string> {
  if (getOpenRouterApiKey()) {
    return generateOpenRouterText(contents, options, systemInstruction);
  }
  return generateGeminiText(contents, options, systemInstruction);
}

async function generateOpenRouterText(
  contents: AIMessage[],
  options: AIGenerationOptions = {},
  systemInstruction?: string
): Promise<string> {
  const apiKey = getOpenRouterApiKey();
  if (!apiKey) throw new Error('OPENROUTER_API_KEY or NVIDIA_API_KEY is not configured.');

  const model = getOpenRouterModel();
  const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  for (const item of contents) {
    const text = item.parts.map((part) => part.text).join('\n').trim();
    if (!text) continue;
    messages.push({
      role: item.role === 'model' ? 'assistant' : 'user',
      content: text,
    });
  }

  let useJsonMode = options.responseMimeType === 'application/json';
  let response: Response | undefined;
  let lastError: unknown;

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt += 1) {
    const requestBody = JSON.stringify({
      model,
      messages,
      temperature: options.temperature ?? 0.3,
      ...(options.maxOutputTokens ? { max_tokens: Math.max(options.maxOutputTokens, 8192) } : {}),
      ...(useJsonMode ? { response_format: { type: 'json_object' } } : {}),
    });

    try {
      response = await fetch(`${OPENROUTER_API_BASE}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
          'X-Title': 'BugScout IssueLens',
        },
        body: requestBody,
        signal: AbortSignal.timeout(GENERATION_TIMEOUT_MS),
        cache: 'no-store',
      });

      if (response.status === 400 && useJsonMode && attempt < MAX_GENERATION_ATTEMPTS - 1) {
        useJsonMode = false;
        continue;
      }

      if (response.ok || !isRetryableStatus(response.status) || attempt === MAX_GENERATION_ATTEMPTS - 1) {
        break;
      }

      const retryDelay = getRetryDelay(response.headers.get('retry-after'), attempt);
      await new Promise((resolve) => setTimeout(resolve, retryDelay));
    } catch (error) {
      lastError = error;
      if (!isRetryableNetworkError(error) || attempt === MAX_GENERATION_ATTEMPTS - 1) {
        throw new Error(`OpenRouter request failed after ${attempt + 1} attempt(s): ${getErrorMessage(error)}`);
      }
      await new Promise((resolve) => setTimeout(resolve, getRetryDelay(null, attempt)));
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
          if (typeof providerError?.message === 'string') {
            detail = ` ${providerError.message.slice(0, 300)}`;
          }
        }
      } catch {
        detail = '';
      }
    }
    const networkDetail = lastError ? ` ${getErrorMessage(lastError)}` : '';
    throw new Error(`OpenRouter request failed with HTTP ${status} after ${MAX_GENERATION_ATTEMPTS} attempts.${detail}${networkDetail}`);
  }

  const data: unknown = await response.json();
  if (typeof data !== 'object' || data === null || !('choices' in data)) {
    throw new Error('OpenRouter returned an invalid response.');
  }

  const choices = (data as {
    choices?: Array<{ message?: { content?: string | Array<{ text?: string }> } }>;
  }).choices;
  const rawContent = choices?.[0]?.message?.content;
  const text = typeof rawContent === 'string'
    ? rawContent.trim()
    : Array.isArray(rawContent)
      ? rawContent.map((part) => part.text || '').join('').trim()
      : '';

  if (!text) throw new Error('OpenRouter returned no response text.');
  return text;
}

export async function generateGeminiText(
  contents: AIMessage[],
  options: AIGenerationOptions = {},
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

export async function checkAIAvailability(): Promise<'reachable' | 'unreachable' | 'unconfigured'> {
  const openRouterKey = getOpenRouterApiKey();
  if (openRouterKey) {
    try {
      const response = await fetch(`${OPENROUTER_API_BASE}/key`, {
        headers: { Authorization: `Bearer ${openRouterKey}` },
        signal: AbortSignal.timeout(5000),
        cache: 'no-store',
      });
      return response.ok ? 'reachable' : 'unreachable';
    } catch {
      return 'unreachable';
    }
  }
  return checkGeminiAvailability();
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
