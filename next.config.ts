import { withSentryConfig } from '@sentry/nextjs/config';
import createMDX from '@next/mdx';
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
  output: 'standalone',
  // Standalone tracing follows Sentry's Node entry, but the runner loads its Bun entry.
  outputFileTracingIncludes: {
    '/*': [
      'node_modules/@sentry/nextjs/build/cjs/index.bun.js',
      'node_modules/@sentry/bun/package.json',
      'node_modules/@sentry/bun/build/cjs/**/*.js',
      'node_modules/@sentry/server-utils/build/cjs/**/*.js',
    ],
  },
};

const withMDX = createMDX({
  // Add markdown plugins here, as desired
  options: {
    remarkPlugins: [
      'remark-gfm',
      'remark-frontmatter',
      ['remark-mdx-frontmatter', { name: 'matter' }],
    ],
    rehypePlugins: ['rehype-starry-night'],
    jsx: true,
  },
});

export default withSentryConfig(withMDX(nextConfig), {
  // For all available options, see:
  // https://www.npmjs.com/package/@sentry/webpack-plugin#options

  org: 'alexaka1',
  project: 'adev-nextjs-blog',

  // Only print logs for uploading source maps in CI
  silent: !process.env.CI,

  // For all available options, see:
  // https://docs.sentry.io/platforms/javascript/guides/nextjs/manual-setup/

  // Upload a larger set of source maps for prettier stack traces (increases build time)
  widenClientFileUpload: true,

  // Route browser requests to Sentry through a Next.js rewrite to circumvent ad-blockers.
  // This can increase your server load as well as your hosting bill.
  // Note: Check that the configured route will not match with your Next.js middleware, otherwise reporting of client-
  // side errors will fail.
  tunnelRoute: '/monitoring',

  telemetry: !process.env.CI,
});
