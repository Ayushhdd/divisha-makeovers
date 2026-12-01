/** @type {import('next').NextConfig} */
const backendApiUrl = (process.env.BACKEND_API_URL || "http://localhost:5000/api").replace(
  /\/$/,
  ""
);

const nextConfig = {
  compress: true,
  poweredByHeader: false,
  // These files are needed only at build time or run separately on Render.
  outputFileTracingExcludes: {
    '/*': ['./assets/site-images/**/*', './backend/**/*', './.local-logs/**/*', './portal-frontend/**/*'],
  },
  async headers() {
    // A change to an encoded image changes its filename.
    return [{
      source: '/site-images/:file',
      headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
    }];
  },
  async rewrites() {
    return [
      { source: "/backend-api/:path*", destination: `${backendApiUrl}/:path*` },
      { source: "/portal", destination: "/portal/index.html" },
      { source: "/portal/divisha/:path*", destination: "/portal/index.html" },
      { source: "/portal/admin/:path*", destination: "/portal/index.html" },
    ];
  },
  images: {
    // Responsive site photos are generated during the build.
    unoptimized: true,
  },
};

export default nextConfig;
