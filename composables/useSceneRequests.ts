import { useMutation } from "@tanstack/vue-query";

export const useSceneRequests = () => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();
  const toast = useToast();

  // Submit scene request
  const submitSceneRequest = async (
    filmName: string,
    sceneDescription: string
  ) => {
    try {
      if (!user.value)
        throw new Error("User must be logged in to submit scene requests");

      const { error } = await $supabase.from("scene_requests").insert({
        user_uid: user.value.id,
        movie_title: filmName,
        scene_description: sceneDescription,
      });

      if (error) throw error;
    } catch (error) {
      console.error("Error submitting scene request:", error);
      throw error;
    }
  };

  const submitRequestMutation = useMutation({
    mutationFn: ({
      filmName,
      sceneDescription,
    }: {
      filmName: string;
      sceneDescription: string;
    }) => submitSceneRequest(filmName, sceneDescription),
    onSuccess: () => {
      toast.add({
        title: "Scene request submitted successfully",
        icon: "i-ph-check-bold",
      });
    },
    onError: () => {
      toast.add({
        title: "Error submitting scene request",
        icon: "i-ph-x-bold",
      });
    },
  });

  return {
    submitSceneRequest: submitRequestMutation.mutate,
    isSubmittingRequest: submitRequestMutation.isPending,
  };
};
