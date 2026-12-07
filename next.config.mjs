// Das Archiv läuft als eigenes Vercel-Projekt unter /archive.
// philtou.com leitet /archive und /archive/* per Rewrite hierher weiter.
const basePath = "/archive";

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath,
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  experimental: {
    outputFileTracingExcludes: {
      "*": ["./database-archive/**"],
    },
  },
};

export default nextConfig;
