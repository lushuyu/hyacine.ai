// Serves a model's bench page under hyacine.ai/research/. The page itself is
// built and hosted by the bench service: this returns its HTML unchanged, and
// the page loads its assets, fonts and live data straight from the bench
// service. One Function call per page view.
//
// Kept outside functions/, where every file becomes a route.

const headers = {
  'Content-Type': 'text/html; charset=utf-8',
  // The HTML names hashed asset files and changes with every bench build.
  'Cache-Control': 'no-cache',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
}

const unavailable = `<!doctype html>
<html lang="zh-CN">
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Hyacine Research</title>
<body style="font-family:system-ui,sans-serif;padding:80px 32px;text-align:center;color:#2a1f3d">
<p>页面暂时无法加载，请稍后再试。</p>
<p lang="en">This page is temporarily unavailable. Please try again shortly.</p>
<p><a href="/research/" style="color:#4839bd">← Hyacine Research</a></p>
</body>
</html>
`

// How long to wait for the bench service to answer before showing the
// unavailable page. Its pages answer in well under a second.
const TIMEOUT = 10_000

// `origin` is the page's address on the bench service.
export const benchPage = (origin) => async ({ request }) => {
  const url = new URL(request.url)
  if (!url.pathname.endsWith('/')) {
    url.pathname += '/'
    return Response.redirect(url.toString(), 301)
  }

  // The timer covers the wait for the response's headers only, so a slow
  // body is never cut off midway.
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), TIMEOUT)
  let upstream
  try {
    upstream = await fetch(origin, {
      signal: abort.signal,
      // Without this header the bench service may redirect its page to this one.
      headers: {
        'X-Hyacine-Proxy': '1',
        Accept: 'text/html',
        'User-Agent': request.headers.get('User-Agent') ?? 'hyacine.ai',
      },
      redirect: 'manual',
    })
  } catch {
    upstream = null
  } finally {
    clearTimeout(timer)
  }

  const type = upstream?.headers.get('Content-Type') ?? ''
  if (!upstream || upstream.status !== 200 || !type.includes('text/html')) {
    return new Response(unavailable, { status: 502, headers })
  }
  return new Response(upstream.body, { status: 200, headers })
}
