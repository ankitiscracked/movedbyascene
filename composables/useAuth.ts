import type { User } from "@supabase/supabase-js";
import { useQuery } from "@tanstack/vue-query";
import type { User as AppUser } from "~/types";

export const useAuth = () => {
  const { $supabase } = useNuxtApp();

  onMounted(() => {
    init();
  });

  const {
    data: user,
    isPending: loading,
    refetch: refetchUser,
  } = useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const {
        data: { session },
      } = await $supabase.auth.getSession();
      return session?.user ?? null;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const { data: appUser, refetch: refecthUserProfile } = useQuery({
    queryKey: ["userProfile"],
    queryFn: () => fetchUserProfile(),
    enabled: !!user.value,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Initialize auth state
  const init = async () => {
    const {
      data: { subscription },
    } = $supabase.auth.onAuthStateChange(async (_event, session) => {
      refetchUser();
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
    } catch (error) {
      console.error("Error signing up:", error);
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
      return data;
    } catch (error) {
      console.error("Error updating user profile:", error);
      throw error;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      const { error } = await $supabase.auth.signOut();
      if (error) throw error;
      refecthUserProfile();
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  return {
    user,
    appUser,
    loading,
    signIn,
    signUp,
    signOut,
    updateUserProfile,
  };
};
