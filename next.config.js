/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // An HTTP redirect preserves category fragments on existing library links.
    return [{ source: "/library", destination: "/docs", permanent: false }]
  },
}

module.exports = nextConfig
