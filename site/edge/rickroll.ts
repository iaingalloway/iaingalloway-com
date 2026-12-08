const BOT_UA_PATTERN = /(WhatsApp|Telegram|Signal|Slack|Discord|Preview|bot|spider|crawl|Headless|facebookexternalhit|Twitterbot|LinkedInBot)/i;
const REDIRECT_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

type RickrollContext = {
  request: Request;
  env: { ASSETS: { fetch(request: Request): Promise<Response> } };
};

export async function onRequest({ request, env }: RickrollContext): Promise<Response> {
  const userAgent = request.headers.get("user-agent") ?? "";
  const response = BOT_UA_PATTERN.test(userAgent)
    ? await env.ASSETS.fetch(new Request(new URL("/", request.url), {
      method: request.method === "HEAD" ? "HEAD" : "GET",
    }))
    : Response.redirect(REDIRECT_URL, 302);

  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: response.status, headers });
}
