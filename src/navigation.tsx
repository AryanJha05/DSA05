import { Link } from 'react-router-dom'
import { catalog, type Algorithm } from './data/catalog'
export const publicPage = (path: string) => ['/', '/home', '/about', '/privacy'].includes(path)
export const slug = (d: Algorithm) =>
  d.title
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export function resolveTopic(id: string) {
  return catalog.find((x) => x.id === id) ?? catalog.find((x) => slug(x) === id)
}
export function Missing() {
  return (
    <section className="card pad stack">
      <small>404 · DSA05</small>
      <h1>We couldn’t find that page</h1>
      <p>Check the link or search with Ctrl + K or Cmd + K. Your local study history is unchanged.</p>
      <div className="row wrap">
        <Link className="btn" to="/">
          Return home
        </Link>
        <Link className="btn primary" to="/learn">
          Explore lessons
        </Link>
        <Link className="btn" to="/roadmap">
          Open roadmap
        </Link>
      </div>
    </section>
  )
}
