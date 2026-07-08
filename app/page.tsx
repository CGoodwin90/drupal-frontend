/**
 * Homepage — Article listing.
 *
 * This is a React Server Component: it runs exclusively on the server,
 * fetches articles directly from Drupal's JSON:API, and streams the result
 * to the client as plain HTML. No client-side JavaScript is required.
 */

// Prevent static pre-rendering: DRUPAL_BASE_URL is injected at runtime per
// Lagoon environment, so we must always render this page on the server at
// request time rather than during `npm run build`.
export const dynamic = "force-dynamic";

import { getArticles } from "@/lib/drupal";
import type { ArticleWithImage } from "@/lib/drupal";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Format a Drupal ISO 8601 date string as a human-readable date. */
function formatDate(created: string): string {
  return new Date(created).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Return the best available teaser text for an article.
 * Prefers the explicit summary; falls back to stripping HTML from the
 * processed body and truncating to ~200 characters.
 */
function getTeaser(article: ArticleWithImage): string | null {
  const body = article.body;
  if (!body) return null;

  if (body.summary) return body.summary;

  // Strip HTML tags from processed body for a plain-text fallback.
  const plain = body.processed
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return null;
  return plain.length > 220 ? plain.slice(0, 220) + "…" : plain;
}

// ---------------------------------------------------------------------------
// Article card component
// ---------------------------------------------------------------------------

function ArticleCard({ article }: { article: ArticleWithImage }) {
  const teaser = getTeaser(article);

  return (
    <article
      style={{
        borderBottom: "1px solid var(--color-border)",
        paddingBottom: "var(--space-lg)",
        marginBottom: "var(--space-lg)",
      }}
    >
      {/* Hero image */}
      {article.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.imageUrl}
          alt={article.imageAlt ?? article.title}
          loading="lazy"
          style={{
            display: "block",
            width: "100%",
            maxHeight: "22rem",
            objectFit: "cover",
            borderRadius: "0.375rem",
            marginBottom: "var(--space-md)",
            background: "var(--color-border)", // placeholder while loading
          }}
        />
      )}

      <h2
        style={{
          fontSize: "1.375rem",
          fontWeight: 600,
          marginBottom: "var(--space-sm)",
          lineHeight: 1.3,
        }}
      >
        {article.title}
      </h2>

      <time
        dateTime={new Date(article.created).toISOString()}
        style={{
          display: "block",
          fontSize: "0.875rem",
          color: "var(--color-muted)",
          marginBottom: teaser ? "var(--space-sm)" : 0,
        }}
      >
        {formatDate(article.created)}
      </time>

      {teaser && (
        <p style={{ color: "var(--color-text)", lineHeight: 1.7 }}>{teaser}</p>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Empty state
// ---------------------------------------------------------------------------

function EmptyState() {
  return (
    <div
      style={{
        padding: "var(--space-lg)",
        border: "1px dashed var(--color-border)",
        borderRadius: "0.5rem",
        textAlign: "center",
        color: "var(--color-muted)",
      }}
    >
      <p style={{ marginBottom: "var(--space-sm)" }}>No articles found.</p>
      <p style={{ fontSize: "0.875rem" }}>
        Create an Article node in Drupal and it will appear here.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function HomePage() {
  let articles: ArticleWithImage[] = [];
  let error: string | null = null;

  try {
    articles = await getArticles(10);
  } catch (e) {
    error = e instanceof Error ? e.message : "Failed to fetch articles.";
  }

  return (
    <>
      <h2
        style={{
          fontSize: "1.75rem",
          fontWeight: 700,
          marginBottom: "var(--space-lg)",
        }}
      >
        Latest Articles
      </h2>

      {error && (
        <div
          role="alert"
          style={{
            padding: "var(--space-md)",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "0.5rem",
            color: "#b91c1c",
            marginBottom: "var(--space-lg)",
            fontSize: "0.9rem",
            fontFamily: "monospace",
          }}
        >
          {error}
        </div>
      )}

      {!error && articles.length === 0 && <EmptyState />}

      {!error &&
        articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
    </>
  );
}
