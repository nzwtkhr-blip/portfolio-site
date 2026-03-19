// ポートフォリオサイトのWorker
// 静的ファイル配信 + 並び順API

const ADMIN_PASSWORD = "4810";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // === API: 並び順の取得 ===
    if (url.pathname === "/api/order" && request.method === "GET") {
      const page = url.searchParams.get("page");
      if (!page) {
        return new Response(JSON.stringify({ error: "page parameter required" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }
      const order = await env.PORTFOLIO_ORDER.get(`${page}_order`);
      return new Response(JSON.stringify({ order: order ? JSON.parse(order) : null }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // === API: 並び順の保存 ===
    if (url.pathname === "/api/order" && request.method === "POST") {
      const body = await request.json();

      // パスワード認証
      if (body.password !== ADMIN_PASSWORD) {
        return new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }

      if (!body.page || !body.order) {
        return new Response(JSON.stringify({ error: "page and order required" }), {
          status: 400,
          headers: { "Content-Type": "application/json" }
        });
      }

      // KVに保存
      await env.PORTFOLIO_ORDER.put(`${body.page}_order`, JSON.stringify(body.order));

      return new Response(JSON.stringify({ success: true }), {
        headers: { "Content-Type": "application/json" }
      });
    }

    // === それ以外は静的ファイルを配信（Cloudflareが自動処理） ===
    return env.ASSETS.fetch(request);
  }
};
