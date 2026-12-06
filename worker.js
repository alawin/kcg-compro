const INVENTORY_HOST = "kcg-inventory.goodluckhavefun.space";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === INVENTORY_HOST) {
      return env.INVENTORY_API.fetch(request);
    }

    return env.ASSETS.fetch(request);
  },
};
