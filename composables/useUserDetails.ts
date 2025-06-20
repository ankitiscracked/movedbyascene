import { useQuery } from "@tanstack/vue-query";
export const useUserDetails = (userId: string | undefined) => {
  const { $supabase } = useNuxtApp();

  const { data: dbUser, refetch: refetchProfilePicture } = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      try {
        const { data, error } = await $supabase
          .from("users")
          .select("*")
          .eq("auth_uid", userId)
          .single();

        if (error) throw error;
        return data;
      } catch (error) {
        console.error("Error fetching user profile:", error);
        return null;
      }
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    enabled: !!userId,
  });

  const profilePictureUrl = computed(() => {
    if (!dbUser.value) return null;
    if (dbUser.value.profile_picture_exists) {
      return `${PROFILE_IMAGE_BUCKET_BASE_URL}/${userId}_thumbnail.png`;
    }
    return dbUser.value.avatar_url || null;
  });

  return {
    profilePictureUrl,
    refetchProfilePicture,
  };
};
