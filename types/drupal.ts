/**
 * TypeScript types for Drupal JSON:API responses.
 *
 * JSON:API wraps every response in a standard envelope:
 *   { data: Resource | Resource[], included: Resource[], links: ..., meta: ... }
 *
 * Each resource has: type, id, attributes, relationships, links.
 */

// ---------------------------------------------------------------------------
// JSON:API envelope
// ---------------------------------------------------------------------------

export interface JsonApiResponse<T extends JsonApiResource> {
  data: T[];
  /** Included related resources (requested via the `include` query param). */
  included?: JsonApiResource[];
  links?: JsonApiLinks;
  meta?: JsonApiMeta;
}

export interface JsonApiLinks {
  self?: { href: string };
  next?: { href: string };
  prev?: { href: string };
}

export interface JsonApiMeta {
  count?: number;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Base resource shape
// ---------------------------------------------------------------------------

export interface JsonApiResource {
  type: string;
  id: string;
  attributes: Record<string, unknown>;
  relationships?: Record<string, unknown>;
  links?: JsonApiLinks;
}

/** A single relationship pointer (type + id), with optional Drupal meta. */
export interface JsonApiRelationshipData {
  type: string;
  id: string;
  meta?: Record<string, unknown>;
}

/** A to-one relationship field as returned by Drupal. */
export interface JsonApiToOneRelationship {
  data: JsonApiRelationshipData | null;
}
// ---------------------------------------------------------------------------
// file--file
// ---------------------------------------------------------------------------

export interface DrupalFile extends JsonApiResource {
  type: "file--file";
  attributes: {
    filename: string;
    uri: {
      /** Internal Drupal stream URI, e.g. "public://2024-07/image.jpg" */
      value: string;
      /** Site-relative URL, e.g. "/sites/default/files/2024-07/image.jpg" */
      url: string;
    };
  };
}

// ---------------------------------------------------------------------------
// node--article
// ---------------------------------------------------------------------------

export interface DrupalArticle extends JsonApiResource {
  type: "node--article";
  attributes: {
    title: string;
    /** ISO 8601 date string, e.g. "2024-07-08T12:00:00+00:00" */
    created: string;
    /** The body field — may be null if not set. */
    body: {
      value: string;
      processed: string;
      summary: string;
    } | null;
    /** Drupal path alias, e.g. "/article/my-first-post" */
    path: {
      alias: string | null;
      pid: number | null;
      langcode: string;
    };
  };
  relationships: {
    /**
     * Direct file--file reference. The alt text is in relationship meta,
     * not in the file entity's attributes.
     */
    field_image: {
      data: {
        type: "file--file";
        id: string;
        meta: {
          alt?: string;
          title?: string;
          width?: number;
          height?: number;
        };
      } | null;
    };
  };
}
