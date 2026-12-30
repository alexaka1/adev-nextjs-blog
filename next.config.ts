import { withSentryConfig } from '@sentry/nextjs/config';
import createMDX from '@next/mdx';
import type { NextConfig } from 'next';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';

async function nextConfig(phase: string): Promise<NextConfig> {
  const config: NextConfig = {
    pageExtensions: ['js', 'jsx', 'mdx', 'ts', 'tsx'],
    output: 'standalone',
  };

  // Next traces the Node export even when Bun loads a different Sentry entry.
  if (phase === PHASE_PRODUCTION_BUILD && process.versions.bun) {
    const { nodeFileTrace } = await import('@vercel/nft');
    const sentryEntry = require.resolve('@sentry/nextjs');
    const { fileList } = await nodeFileTrace([sentryEntry], {
      conditions: ['bun', 'node'],
    });
    config.outputFileTracingIncludes = { '/*': [...fileList].sort() };
  }

  return withMDX(config);
}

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

export default withSentryConfig(nextConfig, {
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
