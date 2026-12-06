const INVENTORY_HOST = "kcg-inventory.goodluckhavefun.space";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (
      url.hostname === INVENTORY_HOST &&
      (url.pathname === "/" || url.pathname === "/dashboard")
    ) {
      url.pathname = "/inventory.html";
      return env.ASSETS.fetch(new Request(url, request));
    }

    return env.ASSETS.fetch(request);
  },
};
