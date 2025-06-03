import type { AuthSession, User } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/vue-query";
import { jwtDecode } from "jwt-decode";
import type { User as AppUser } from "~/types";
import { useQueryClient } from "@tanstack/vue-query";
import { PROD_BASE_URL } from "~/utils/constants";

const isInitialized = useState<boolean>(() => false);
let authSubscription: (() => void) | null = null;

export const useAuth = () => {
  const { $supabase } = useNuxtApp();
  const router = useRouter();
  const queryClient = useQueryClient();

  const user = useState<User | null>(() => null);

  onMounted(async () => {
    if (!isInitialized.value) {
      isInitialized.value = true;
      await init();
    }
  });

  onUnmounted(() => {
    authSubscription = null;
  });

  async function getUser() {
    try {
      const {
        data: { session },
      } = await $supabase.auth.getSession();
      user.value = session?.user ?? null;
    } catch (error) {
      console.error("Error getting user session:", error);
      user.value = null;
    }
  }

  const { data: appUser } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
    enabled: () => !!user.value,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Watch user state and clear queries when user becomes null
  watch(user, (newUser) => {
    if (!newUser) {
      console.log("User state changed to null, clearing queries");
    }
  });

  // Initialize auth state
  const init = async () => {
    // Get current session first
    await getUser();

    const {
      data: { subscription },
    } = $supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth state changed:", event, session);

      if (event === "SIGNED_OUT") {
        user.value = null;
        router.push("/");
        queryClient.removeQueries({
          queryKey: ["userProfile", "profilePicture"],
        });
        console.log("User signed out");
      }

      if (event === "SIGNED_IN" && session?.user) {
        user.value = session.user;

        // Check if user record exists, if not create it
        setTimeout(async () => {
          await createDatabaseUser(session);
        }, 0);

        const jwt = jwtDecode(session.access_token);
        const isAdmin = jwt.app_metadata?.admin ?? false;
        if (isAdmin) {
          router.push("/admin");
        }
      }
    });

    return () => subscription.unsubscribe();
  };

  // Fetch user profile from the users table
  const fetchUserProfile = async () => {
    if (!user.value) return null;

    try {
      const { data, error } = await $supabase
        .from("users")
        .select("*")
        .eq("auth_uid", user.value.id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return null;
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await $supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
    } catch (error) {
      console.error("Error signing in:", error);
      throw error;
    }
  };

  // Sign up with email and password and username
  const signUp = async (email: string, password: string, fullName: string) => {
    const isDev = import.meta.dev;
    const redirectUrl = isDev 
      ? `${window.location.origin}/auth/success`
      : `${PROD_BASE_URL}/auth/success`;
    
    try {
      const { data, error } = await $supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo: redirectUrl,
        },
      });
      if (error) throw error;

      return data;
    } catch (error) {
      console.error("Error signing up:", error);
      throw error;
    }
  };

  // Sign in with Google
  const signInWithGoogle = async () => {
    const isDev = import.meta.dev;
    const redirectUrl = isDev 
      ? window.location.origin
      : PROD_BASE_URL;
    
    try {
      const { error } = await $supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      });
      if (error) throw error;
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  };

  // Update user profile
  const updateUserProfile = async (updates: Partial<AppUser>) => {
    if (!user.value) throw new Error("No authenticated user");

    try {
      const { data, error } = await $supabase
        .from("users")
        .update(updates)
        .eq("auth_uid", user.value.id)
        .select()
        .single();

      if (error) throw error;

      // Invalidate queries to refresh cached data
      queryClient.invalidateQueries({
        queryKey: ["userProfile"],
      });

      return data;
    } catch (error) {
      console.error("Error updating user profile:", error);
      throw error;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      await $supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  async function createDatabaseUser(session: AuthSession) {
    const { data: existingUser } = await $supabase
      .from("users")
      .select("user_id")
      .eq("auth_uid", session.user.id)
      .single();

    if (!existingUser) {
      // Create user record using metadata
      await $supabase.from("users").insert({
        full_name: session.user.user_metadata.full_name,
        email: session.user.email,
        avatar_url: session.user.user_metadata.avatar_url,
        auth_uid: session.user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
  }

  return {
    initAuth: init,
    user,
    appUser,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    updateUserProfile,
  };
};
