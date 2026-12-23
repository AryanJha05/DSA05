import Practice from '../src/features/PracticeWorkspace'
import { slug, Missing } from '../src/navigation'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { catalog } from '../src/data/catalog'
import { problems } from '../src/data/problems'
import { basicRoutes, metadata, headFields, structured, hasStructuredData, origin } from '../src/seo'
import { Shell } from '../src/Shell'
import { prerenderQuery, studyViews } from '../src/components/loading-view'
import Public from '../src/features/Public'
import Visualizers from '../src/features/Visualizers'
import Lab from '../src/features/Lab'
import Problems from '../src/features/Problems'
import Study from '../src/features/Study'
import assert from 'node:assert/strict'
// Start critical local requests while parsing the static head.
const assets = readdirSync('dist/assets')
const font = assets.find((x) => x.startsWith('inter-latin-wght-normal-'))
const labChunk = assets.find((x) => /^Lab-.*\.js$/.test(x))
assert(font && labChunk)
// Apply the page policy before the first resource. The isolated runner has
// its own script hash and a narrower, network-free policy.
const policy =
  "default-src 'self'; script-src 'self'; connect-src 'self'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:; frame-src 'self'; base-uri 'none'; object-src 'none'; form-action 'self'"
const shell = readFileSync('dist/index.html', 'utf8')
  .replace(
    '<meta charset="utf-8" />',
    '<meta charset="utf-8" /><meta http-equiv="Content-Security-Policy" content="' + policy + '">',
  )
  .replace(/<title>[\s\S]*?<\/title>/, '')
  .replace(/<meta\s+name="description"[^>]*>/, '')
const indexed: string[] = [],
  titles = new Set<string>(),
  descriptions = new Set<string>()
const index = new Map(problems.map((p) => ['/problems/' + p.id, p]))
const routes = [
  ...basicRoutes,
  '/lab',
  ...catalog.flatMap((d) => ['/learn/' + d.id, '/lab/' + d.id, '/playground/' + d.id]),
  ...catalog
    .filter((d) => slug(d) !== d.id)
    .flatMap((d) => ['/lab/' + slug(d), '/learn/' + slug(d), '/playground/' + slug(d)]),
  ...index.keys(),
]
assert.equal(new Set(routes).size, routes.length, 'Conflicting catalog aliases')
for (const path of routes) {
  assert(/^\/[\w/-]*$/.test(path) && !path.includes('..'))
  const m = metadata(path, index.get(path))
  if (m.index) {
    assert(!titles.has(m.title) && !descriptions.has(m.description), path)
    titles.add(m.title)
    descriptions.add(m.description)
    indexed.push(m.url)
  }
  const tags = renderToStaticMarkup(
    <>
      <title>{m.title}</title>
      <link rel="canonical" href={m.url} />
      {Object.entries(headFields(m)).map(([name, content]) =>
        name.startsWith('og:') ? (
          <meta key={name} property={name} content={content} />
        ) : (
          <meta key={name} name={name} content={content} />
        ),
      )}
    </>,
  )
  const json = hasStructuredData(m)
    ? '<script id="schema" type="application/ld+json">' +
      JSON.stringify(structured(m)).replaceAll('<', '\\u003c') +
      '</script>'
    : ''
  const html =
    path === '/404'
      ? renderToStaticMarkup(
          <StaticRouter location="/404">
            <main>
              <Missing />
            </main>
          </StaticRouter>,
        )
      : m.private
        ? renderToStaticMarkup(
            <div data-startup-placeholder="">
              <span className="sk-announcement" role="status">
                Loading workspace…
              </span>
              <div inert aria-hidden="true">
                <StaticRouter location={path}>
                  <Shell startup ready={{ count: problems.length }} />
                </StaticRouter>
              </div>
            </div>,
          )
        : renderToString(
            <StaticRouter location={path}>
              <Shell
                ready={{ Lab, Problems, Study, Practice, Public, Visualizers, count: problems.length }}
              />
            </StaticRouter>,
          )
  if (!m.private) assert(html.includes('<h1') && !html.includes('Loading workspace'), path)
  const query = prerenderQuery(path)
  const rootAttrs =
    query.keys.length || query.defaultView
      ? ' data-query-keys="' +
        query.keys.join(',') +
        '" data-default-view="' +
        query.defaultView +
        '" data-study-views="' +
        studyViews.map((x) => x.toLowerCase()).join(',') +
        '"'
      : ''
  const page = shell
    .replace(
      '<link rel="icon"',
      () =>
        '<link rel="preload" as="font" type="font/woff2" href="/assets/' +
        font +
        '" crossorigin>' +
        (path === '/lab' || /^\/(lab|learn)\//.test(path)
          ? '<link rel="modulepreload" href="/assets/' + labChunk + '">'
          : '') +
        '<link rel="icon"',
    )
    .replace('</head>', () => tags + json + '</head>')
    .replace('<div id="root"></div>', () => '<div id="root"' + rootAttrs + '>' + html + '</div>')
  const dir = 'dist' + path
  if (path === '/404') writeFileSync('dist/404.html', page)
  else {
    mkdirSync(dir, { recursive: true })
    writeFileSync(dir + '/index.html', page)
  }
}
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    indexed.map((url) => '<url><loc>' + url + '</loc></url>').join('\n') +
    '\n</urlset>\n',
)
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n')
console.log('Generated', routes.length, 'routes,', indexed.length, 'canonical indexable URLs')
