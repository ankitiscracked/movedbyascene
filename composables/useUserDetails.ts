import { useQuery } from "@tanstack/vue-query";
import type { User } from "~/types";
export const useUserDetails = (userId: string | undefined) => {
  const { $supabase } = useNuxtApp();

  const {
    data: dbUser,
    refetch: refetchUserDetails,
    isLoading: isLoadingUserDetails,
  } = useQuery({
    queryKey: ["userDetails", () => userId],
    queryFn: async () => {
      const { data, error } = await $supabase
        .from("users")
        .select("*")
        .eq("auth_uid", userId)
        .single();

      if (error) throw error;
      return data;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: () => !!userId,
  });

  const profilePictureUrl = computed(() => {
    if (!dbUser.value) return null;
    if (dbUser.value.profile_picture_exists) {
      return `${PROFILE_IMAGE_BUCKET_BASE_URL}/${userId}_thumbnail.png`;
    }
    return dbUser.value.avatar_url || null;
  });

  return {
    dbUser: dbUser as Ref<User>,
    profilePictureUrl,
    refetchUserDetails,
    isLoadingUserDetails,
  };
};
