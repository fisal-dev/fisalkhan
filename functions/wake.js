// The page calls /wake and Cloudflare calls the demo servers. Asking them straight from the browser
// works too, but they refuse to be read by another site and that shows as an error in the console.
const SERVERS = ['https://shop-billing-demo-7uxw.onrender.com/health', 'https://auto-flow-ykko.onrender.com/health']

export function onRequestGet({ waitUntil }) {
  waitUntil(Promise.allSettled(SERVERS.map((url) => fetch(url))))
  return new Response(null, { status: 204, headers: { 'Cache-Control': 'no-store' } })
}
