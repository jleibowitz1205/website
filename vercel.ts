// Vercel settings for this project. Replaces vercel.json (Vercel allows only one of the two).
export const config = {
  framework: null,
  installCommand: 'npm install',
  buildCommand: 'npm run generate',
  outputDirectory: '.output/public',
  redirects: [
    {
      source: '/:post(caroffer|chatgpt|gmb-inventory|important-facebook-dealer-updates-watch-to-learn-more|our-statement-regarding-covid-19|let-isotech-take-your-website-to-the-next-level|automotive-headwinds|navigating-the-new-normal|helpful-information-for-your-business|a-message-to-our-clients-and-colleagues|elementor-1110)',
      destination: '/',
      permanent: true
    },
    {
      source: '/:post(caroffer|chatgpt|gmb-inventory|important-facebook-dealer-updates-watch-to-learn-more|our-statement-regarding-covid-19|let-isotech-take-your-website-to-the-next-level|automotive-headwinds|navigating-the-new-normal|helpful-information-for-your-business|a-message-to-our-clients-and-colleagues|elementor-1110)/',
      destination: '/',
      permanent: true
    },
    {
      source: '/:wp(category|author)/:path*',
      destination: '/',
      permanent: true
    },
    {
      source: '/:wp(category|author)/:path*/',
      destination: '/',
      permanent: true
    },
    {
      source: '/feed',
      destination: '/',
      permanent: true
    },
    {
      source: '/feed/',
      destination: '/',
      permanent: true
    }
  ],
  headers: [
    {
      source: '/(.*)',
      has: [
        {
          type: 'host',
          value: 'website.convergenceauto.ai'
        }
      ],
      headers: [
        {
          key: 'X-Robots-Tag',
          value: 'noindex, nofollow'
        }
      ]
    },
    {
      source: '/(.*)',
      has: [
        {
          type: 'host',
          value: '(?<sub>.+)\\.vercel\\.app'
        }
      ],
      headers: [
        {
          key: 'X-Robots-Tag',
          value: 'noindex, nofollow'
        }
      ]
    }
  ],
  // Every build except production goes through the company sign-in in proxy.ts.
  // The live site is built without it, so it stays public and purely static.
  ...(process.env.VERCEL_ENV === 'production' ? {} : { proxy: { entrypoint: 'proxy.ts' } }),
}
