// The text of /robots.txt and /sitemap.xml of the web version.

const DISALLOWED = ['/dashboard', '/api', '/uploads']

export function robotsTxt(siteUrl: string) {
  return [
    'User-Agent: *',
    'Allow: /',
    ...DISALLOWED.map((path) => `Disallow: ${path}`),
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    ''
  ].join('\n')
}

export function sitemapXml(siteUrl: string) {
  const escape = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '<url>',
    '<loc>' + escape(siteUrl) + '</loc>',
    '<changefreq>monthly</changefreq>',
    '<priority>1</priority>',
    '</url>',
    '</urlset>',
    ''
  ].join('\n')
}
