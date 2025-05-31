export default defineNuxtRouteMiddleware(async (to, from) => {
  const { $supabase } = useNuxtApp();
  const {
    data: { session },
  } = await $supabase.auth.getSession();
  const router = useRouter();

  if (to.path !== "/" && (!session || !session.user)) {
    router.push("/"); // Redirect to home if not authenticated
    return;
  }
});
