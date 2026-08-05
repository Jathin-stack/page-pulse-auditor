import axios, { type AxiosError } from "axios";
import * as cheerio from "cheerio";
import https from "https";

export type AuditSuccess = {
  success: true;
  url: string;
  status: number;
  responseTime: string;
  title: string | null;
  metaDescription: string | null;
  h1Count: number;
  imagesMissingAlt: number;
  approximateWordCount: number;
};

export type AuditFailure = {
  success: false;
  error: string;
};

export type AuditResult = AuditSuccess | AuditFailure;

const TIMEOUT_MS = 10_000;

/**
 * Validates and normalises a URL string.
 * Returns the normalised URL string, or throws if invalid.
 */
function parseUrl(raw: string): URL {
  let trimmed = raw.trim();
  // Prepend https:// if no scheme provided
  if (!/^https?:\/\//i.test(trimmed)) {
    trimmed = `https://${trimmed}`;
  }
  return new URL(trimmed);
}

/**
 * Strips script, style, noscript, svg elements and counts visible words.
 */
function countWords($: ReturnType<typeof cheerio.load>): number {
  // Clone and remove noise elements
  const $clone = $.root().clone();
  $clone.find("script, style, noscript, svg").remove();

  const text = $clone.text();
  const words = text
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w.length > 0);
  return words.length;
}

/**
 * Audits a webpage URL and returns structured metrics.
 */
export async function auditPage(rawUrl: string): Promise<AuditResult> {
  // Validate URL
  let parsedUrl: URL;
  try {
    parsedUrl = parseUrl(rawUrl);
  } catch {
    return { success: false, error: "Invalid URL" };
  }

  const start = Date.now();

  let responseStatus: number;
  let html: string;

  try {
    const response = await axios.get<string>(parsedUrl.toString(), {
      timeout: TIMEOUT_MS,
      maxRedirects: 10,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; PagePulse/1.0; +https://pagepulse.app)",
        Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
      },
      httpsAgent: new https.Agent({ rejectUnauthorized: false }),
      // Return raw text regardless of content-type
      responseType: "text",
      // Don't throw on non-2xx so we can surface status codes
      validateStatus: () => true,
    });

    responseStatus = response.status;

    const contentType = String(response.headers["content-type"] ?? "");
    if (!contentType.includes("text/html")) {
      return {
        success: false,
        error: "Provided URL does not contain HTML content",
      };
    }

    html = response.data as string;
  } catch (err) {
    const axiosErr = err as AxiosError;
    if (axiosErr.code === "ECONNABORTED" || axiosErr.code === "ETIMEDOUT") {
      return { success: false, error: "Request timed out" };
    }
    return { success: false, error: "Website could not be reached" };
  }

  const responseTime = `${Date.now() - start} ms`;

  const $ = cheerio.load(html);

  const title = $("title").first().text().trim() || null;

  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() ?? null;

  const h1Count = $("h1").length;

  const imagesMissingAlt = $("img")
    .toArray()
    .filter((el) => {
      const alt = $(el).attr("alt");
      return alt === undefined || alt === null;
    }).length;

  const approximateWordCount = countWords($);

  return {
    success: true,
    url: parsedUrl.toString(),
    status: responseStatus,
    responseTime,
    title,
    metaDescription,
    h1Count,
    imagesMissingAlt,
    approximateWordCount,
  };
}
