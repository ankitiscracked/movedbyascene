import { useQuery } from "@tanstack/vue-query";
export const useUserDetails = (userId: string | undefined) => {
  const { $supabase } = useNuxtApp();

  const { data: profilePictureUrl, refetch: refetchProfilePicture } = useQuery({
    queryKey: ["profilePicture", userId],
    queryFn: async () => {
      if (!userId) return null;
      // Create a signed URL for accessing the profile picture
      const { data, error } = await $supabase.storage
        .from("profile-pictures")
        .createSignedUrl(`${userId!}_thumbnail.png`, 3600); // 1 hour expiry
      
      if (error) {
        console.error("Error creating signed URL:", error);
        return null;
      }

      return data?.signedUrl;
    },
    staleTime: 1000 * 60 * 55, // 55 minutes (slightly less than signed URL expiry)
    gcTime: 1000 * 60 * 60, // 1 hour
    enabled: !!userId,
  });

  return {
    profilePictureUrl,
    refetchProfilePicture,
  };
};
