/**
 * Edge entry for the surpriseless.com landing.
 *
 * Sole job: 301-redirect the www host to the canonical apex
 * (https://surpriseless.com), preserving path + query. Every other request
 * falls through to the static Astro assets (the ASSETS binding).
 *
 * `run_worker_first: true` in wrangler.jsonc ensures this runs ahead of asset
 * matching, so the redirect fires even for paths that map to a built file
 * (e.g. www.surpriseless.com/ -> index.html).
 */
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.surpriseless.com") {
      url.hostname = "surpriseless.com";
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
