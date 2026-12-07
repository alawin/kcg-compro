const INVENTORY_HOST = "kcg-inventory.goodluckhavefun.space";

// Requests that are safe to send twice. Saving plans, approvals and counts are never retried,
// because a crash after commit would duplicate the write.
const RETRYABLE_POSTS = new Set([
  "/session",
  "/assistant/interpret",
  "/assistant/validate",
  "/assistant/chat",
  "/reconciliation/run",
]);
const ATTEMPTS = 3;

async function forwardToInventory(request, env) {
  const url = new URL(request.url);
  const retryable =
    request.method === "GET" ||
    request.method === "HEAD" ||
    (request.method === "POST" && RETRYABLE_POSTS.has(url.pathname));
  if (!retryable) return env.INVENTORY_API.fetch(request);

  // The inventory Worker intermittently fails on fresh isolates with error 1101.
  const body = request.method === "POST" ? await request.arrayBuffer() : null;
  let response;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    response = await env.INVENTORY_API.fetch(
      new Request(request, body === null ? undefined : { body })
    );
    if (response.status < 500 || attempt === ATTEMPTS) return response;
    await new Promise((resolve) => setTimeout(resolve, 150 * attempt));
  }
  return response;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === INVENTORY_HOST) {
      return forwardToInventory(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
