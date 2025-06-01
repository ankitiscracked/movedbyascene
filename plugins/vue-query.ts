import { VueQueryPlugin, QueryClient } from "@tanstack/vue-query";

export default defineNuxtPlugin((nuxtApp) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: 1 } },
  });
  nuxtApp.vueApp.use(VueQueryPlugin, { queryClient });
});
