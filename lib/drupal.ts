/**
 * Helpers for fetching content from Drupal's JSON:API.
 *
 * The base URL is read from the DRUPAL_BASE_URL environment variable.
 * This is a server-only variable (no NEXT_PUBLIC_ prefix) so it is read at
 * runtime per Lagoon environment and never baked into the client bundle.
 * Set this in .env.local for local development.
 */

import type {
  DrupalArticle,
  DrupalFile,
  JsonApiResource,
  JsonApiResponse,
} from "@/types/drupal";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

function getDrupalBaseUrl(): string {
  const url = process.env.DRUPAL_BASE_URL;
  if (!url) {
    throw new Error(
      "DRUPAL_BASE_URL is not set. " +
        "Copy .env.local.example to .env.local and fill in the value."
    );
  }
  return url.replace(/\/$/, ""); // strip trailing slash
}

// ---------------------------------------------------------------------------
// Generic fetch helper
// ---------------------------------------------------------------------------

async function fetchJsonApi<T>(path: string): Promise<T> {
  const url = `${getDrupalBaseUrl()}${path}`;

  const res = await fetch(url, {
    headers: {
      Accept: "application/vnd.api+json",
    },
    // Revalidate once per minute in production. Adjust to taste.
    next: { revalidate: 60 },
  });

  if (!res.ok) {
    throw new Error(
      `JSON:API request failed: ${res.status} ${res.statusText} — ${url}`
    );
  }

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Processed article type
// Flat, friendly shape returned to page components after resolving includes.
// ---------------------------------------------------------------------------

export interface ArticleWithImage {
  id: string;
  title: string;
  /** ISO 8601 string as returned by Drupal. */
  created: string;
  body: DrupalArticle["attributes"]["body"];
  path: DrupalArticle["attributes"]["path"];
  /**
   * Absolute URL of the article's hero image, or null if none is set.
   * Constructed from the Drupal base URL + the file's site-relative path.
   */
  imageUrl: string | null;
  /** Alt text for the image, stored in the relationship meta by Drupal. */
  imageAlt: string | null;
}

// ---------------------------------------------------------------------------
// Article queries
// ---------------------------------------------------------------------------

/**
 * Fetch the N most recently created published articles, with resolved
 * hero image URLs.
 *
 * field_image is a direct file--file reference (not a Media entity).
 * The alt text lives in the relationship's `meta.alt`, not the file entity.
 * A single `include=field_image` is all that's needed.
 */
export async function getArticles(limit = 10): Promise<ArticleWithImage[]> {
  const params = new URLSearchParams({
    // Sparse fieldsets — only fetch what we render.
    "fields[node--article]": "title,body,created,path,field_image",
    "fields[file--file]":    "uri,filename",
    // One hop: article → file--file.
    include:                 "field_image",
    // Newest first.
    sort:                    "-created",
    "page[limit]":           String(limit),
  });

  const data = await fetchJsonApi<JsonApiResponse<DrupalArticle>>(
    `/jsonapi/node/article?${params.toString()}`
  );

  // Build an id→entity lookup from the included array.
  const byId = new Map<string, JsonApiResource>(
    (data.included ?? []).map((entity) => [entity.id, entity])
  );

  const drupalBase = getDrupalBaseUrl();

  return data.data.map((article): ArticleWithImage => {
    const imageRel = article.relationships?.field_image?.data ?? null;
    let imageUrl: string | null = null;
    // Alt text is stored in the relationship meta, not the file entity.
    const imageAlt: string | null = imageRel?.meta?.alt as string ?? null;

    if (imageRel?.id) {
      const file = byId.get(imageRel.id) as DrupalFile | undefined;
      const relUrl = file?.attributes?.uri?.url ?? null;
      if (relUrl) {
        // uri.url is site-relative, e.g. "/sites/default/files/…"
        imageUrl = `${drupalBase}${relUrl}`;
      }
    }

    return {
      id:       article.id,
      title:    article.attributes.title,
      created:  article.attributes.created,
      body:     article.attributes.body,
      path:     article.attributes.path,
      imageUrl,
      imageAlt,
    };
  });
}
