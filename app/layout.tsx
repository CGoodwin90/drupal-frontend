import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Drupal Frontend",
  description: "A decoupled Next.js frontend powered by Drupal JSON:API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <header
          style={{
            borderBottom: "1px solid var(--color-border)",
            paddingBottom: "var(--space-md)",
            marginBottom: "var(--space-lg)",
            maxWidth: "var(--max-width)",
            margin: "0 auto var(--space-lg)",
          }}
        >
          <a href="/" style={{ color: "inherit", textDecoration: "none" }}>
            <h1 style={{ fontSize: "1.25rem", fontWeight: 600 }}>
              Drupal Frontend
            </h1>
          </a>
        </header>
        <main
          style={{
            maxWidth: "var(--max-width)",
            margin: "0 auto",
          }}
        >
          {children}
        </main>
        <footer
          style={{
            maxWidth: "var(--max-width)",
            margin: "var(--space-lg) auto 0",
            paddingTop: "var(--space-md)",
            borderTop: "1px solid var(--color-border)",
            color: "var(--color-muted)",
            fontSize: "0.875rem",
          }}
        >
          Powered by{" "}
          <a
            href="https://www.drupal.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Drupal
          </a>{" "}
          &amp;{" "}
          <a
            href="https://nextjs.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Next.js
          </a>
        </footer>
      </body>
    </html>
  );
}
