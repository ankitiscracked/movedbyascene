import type { FeatureRequest } from "~/types";

export const useFeatureRequests = () => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();

  const submitFeatureRequest = async (requestText: string) => {
    if (!user.value) {
      throw new Error("User must be authenticated to submit feature requests");
    }

    try {
      const { data, error } = await $supabase
        .from("feature_requests")
        .insert({
          user_uid: user.value.id,
          request_text: requestText,
        })
        .select()
        .single();

      if (error) throw error;
      return data as FeatureRequest;
    } catch (error) {
      console.error("Error submitting feature request:", error);
      throw error;
    }
  };

  return {
    submitFeatureRequest,
  };
};