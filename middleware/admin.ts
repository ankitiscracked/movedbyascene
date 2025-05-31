import { jwtDecode } from "jwt-decode";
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

  const jwt = jwtDecode(session!.access_token);
  const isAdmin = jwt.app_metadata?.admin;

  if (!isAdmin) {
    throw createError({
      statusCode: 403,
      statusMessage: "Admin access required",
    });
  }
});
