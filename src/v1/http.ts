import { Share2SellsApiError } from "./errors";
import type { FetchLike } from "./types";

export const DEFAULT_BASE_URL = "https://getapi.share2sells.com";
export const DEFAULT_TIMEOUT_MS = 15_000;

/** Headers owned by the SDK; caller-supplied headers can never override them. */
const RESERVED_HEADERS = new Set(["x-api-key", "accept", "content-type"]);

export class HttpClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number;
  private readonly fetchImpl: FetchLike;

  constructor(config: {
    apiKey: string;
    baseUrl?: string;
    timeoutMs?: number;
    fetch?: FetchLike;
  }) {
    if (!config.apiKey || !config.apiKey.trim()) {
      throw new Error("Share2Sells SDK requires a non-empty apiKey.");
    }

    const rawBase = (config.baseUrl || DEFAULT_BASE_URL).trim();
    this.baseUrl = rawBase.replace(/\/+$/, "");
    this.apiKey = config.apiKey.trim();
    this.timeoutMs =
      typeof config.timeoutMs === "number" && config.timeoutMs > 0
        ? config.timeoutMs
        : DEFAULT_TIMEOUT_MS;
    this.fetchImpl = config.fetch ?? globalThis.fetch;

    if (typeof this.fetchImpl !== "function") {
      throw new Error(
        "No fetch implementation available. Provide `fetch` in client config or use Node.js 18+."
      );
    }
  }

  public buildUrl(
    path: string,
    query?: Record<string, string | number | boolean | undefined | null>
  ): string {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const url = new URL(`${this.baseUrl}${cleanPath}`);

    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.set(key, String(value));
        }
      }
    }

    return url.toString();
  }

  public async request<T>(
    method: "GET" | "POST" | "PUT" | "DELETE",
    path: string,
    options?: {
      query?: Record<string, string | number | boolean | undefined | null>;
      body?: unknown;
      headers?: Record<string, string>;
    }
  ): Promise<T> {
    const url = this.buildUrl(path, options?.query);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    const callerHeaders: Record<string, string> = {};
    if (options?.headers) {
      for (const [key, value] of Object.entries(options.headers)) {
        if (!RESERVED_HEADERS.has(key.toLowerCase())) {
          callerHeaders[key] = value;
        }
      }
    }

    const headers: Record<string, string> = {
      ...callerHeaders,
      "X-Api-Key": this.apiKey,
      Accept: "application/json",
    };

    let bodyStr: string | undefined;
    if (options?.body !== undefined) {
      headers["Content-Type"] = "application/json";
      bodyStr = JSON.stringify(options.body);
    }

    let response: Response;
    try {
      response = await this.fetchImpl(url, {
        method,
        headers,
        body: bodyStr,
        signal: controller.signal,
      });
    } catch (err) {
      clearTimeout(timer);
      if (err instanceof Error && err.name === "AbortError") {
        throw new Share2SellsApiError(
          `Request timed out after ${this.timeoutMs}ms`,
          408
        );
      }
      throw new Share2SellsApiError(
        err instanceof Error ? err.message : "Network request failed",
        0,
        err
      );
    } finally {
      clearTimeout(timer);
    }

    const rawText = await response.text();
    let parsed: unknown = undefined;
    if (rawText) {
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = rawText;
      }
    }

    if (!response.ok) {
      const errObj =
        parsed && typeof parsed === "object"
          ? (parsed as { message?: string; detail?: string; errors?: string[] })
          : null;
      const message =
        errObj?.message ||
        errObj?.detail ||
        errObj?.errors?.[0] ||
        `HTTP ${response.status} ${response.statusText}`;
      throw new Share2SellsApiError(message, response.status, parsed);
    }

    return parsed as T;
  }
}
