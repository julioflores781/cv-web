import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: { unoptimized: true },
  trailingSlash: true,
  // The PDF and share image fonts are read from node_modules at runtime; make sure the standalone trace ships them (and, for the
  // share image, their OFL licences next to them). Keys are route globs: the brackets of `/og/[image]` are escaped, otherwise
  // they are a character class and the Turbopack build silently skips the include.
  outputFileTracingIncludes: {
    '/cv-julio-flores-*.pdf': ['./node_modules/@fontsource/**/*.woff'],
    '/[[...slug]]': ['./node_modules/@fontsource/**/*.woff'],
    '/og/\\[image\\]': ['./node_modules/@fontsource/**/*.woff', './node_modules/@fontsource/*/LICENSE'],
  },
  // The services page moved to the language root: the old URLs answer a permanent 308 so shared links keep working.
  // Both sides need the trailing slash: `trailingSlash` first sends `/servicios` to `/servicios/` (its own 308, which runs
  // before these rules), and `source` is matched strictly, so a rule without the slash would never apply.
  async redirects() {
    return [
      { source: '/servicios/', destination: '/', permanent: true },
      { source: '/en/services/', destination: '/en/', permanent: true },
    ];
  },
  // The panel is private: no indexing, no caching, no framing. These also cover the route handlers and the 404 of /admin.
  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
          { key: 'Cache-Control', value: 'no-store' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
        ],
      },
    ];
  },
};

export default nextConfig;
