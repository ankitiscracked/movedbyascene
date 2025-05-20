import type { User } from "@supabase/supabase-js";
import type { User as AppUser } from "~/types";

export const useAuth = () => {
  const { $supabase } = useNuxtApp();
  const user = useState<User | null>(() => null);
  const appUser = useState<AppUser | null>(() => null);
  const loading = ref(true);

  // Initialize auth state
  const init = async () => {
    try {
      const {
        data: { session },
      } = await $supabase.auth.getSession();
      user.value = session?.user ?? null;

      if (user.value) {
        await fetchUserProfile();
      }

      const {
        data: { subscription },
      } = $supabase.auth.onAuthStateChange(async (_event, session) => {
        user.value = session?.user ?? null;

        if (user.value) {
          await fetchUserProfile();
        } else {
          appUser.value = null;
        }
      });

      return () => subscription.unsubscribe();
    } catch (error) {
      console.error("Error initializing auth:", error);
    } finally {
      loading.value = false;
    }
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
      appUser.value = data as AppUser;
      return data;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return null;
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await $supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data;
    } catch (error) {
      console.error("Error signing in:", error);
      throw error;
    }
  };

  // Sign up with email and password and username
  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await $supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw error;
      console.log("Sign up data:", data);

      // Create a user profile record in the database
      if (data.user) {
        const { error: profileError } = await $supabase.from("users").insert({
          full_name: fullName,
          email,
          avatar_url: data.user.user_metadata.avatar_url,
          auth_uid: data.user.id,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

        if (profileError) {
          console.error("Error creating user profile:", profileError);
        }
      }

      return data;
    } catch (error) {
      console.error("Error signing up:", error);
      throw error;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      const { error } = await $supabase.auth.signOut();
      if (error) throw error;
      appUser.value = null;
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  return {
    user,
    appUser,
    loading,
    init,
    signIn,
    signUp,
    signOut,
    fetchUserProfile,
  };
};
