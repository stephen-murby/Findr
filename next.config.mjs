import withPWA from 'next-pwa';

const runtimeCaching = [
  {
    urlPattern: /^https:\/\/\w+\.tile\.openstreetmap\.org\//i,
    handler: 'CacheFirst',
    options: {
      cacheName: 'osm-tiles',
      expiration: {
        maxEntries: 256,
        maxAgeSeconds: 60 * 60 * 24 * 7
      },
      cacheableResponse: {
        statuses: [0, 200]
      }
    }
  },
  {
    urlPattern: /^https:\/\/fonts\.googleapis\.com\//i,
    handler: 'StaleWhileRevalidate',
    options: {
      cacheName: 'google-fonts-stylesheets'
    }
  },
  {
    urlPattern: /^https:\/\/fonts\.gstatic\.com\//i,
    handler: 'CacheFirst',
    options: {
      cacheName: 'google-fonts-webfonts',
      expiration: {
        maxEntries: 32,
        maxAgeSeconds: 60 * 60 * 24 * 365
      }
    }
  }
];

const isDev = process.env.NODE_ENV === 'development';

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  experimental: {
    serverActions: true
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com'
      },
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com'
      }
    ]
  }
};

const withPWANextConfig = withPWA({
  dest: 'public',
  disable: isDev,
  register: true,
  skipWaiting: true,
  buildExcludes: [/middleware-manifest\.json$/],
  runtimeCaching
})(nextConfig);

export default withPWANextConfig;
