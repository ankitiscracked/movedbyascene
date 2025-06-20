import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import _ from "lodash";

export const useReactions = (sceneId: MaybeRefOrGetter<number | undefined>) => {
  const { $supabase } = useNuxtApp();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const {
    data: userReactions,
    isPending: isLoadingUserReactions,
    error: userReactionsError,
  } = useQuery({
    queryKey: ["reactions", sceneId],
    queryFn: () => fetchUserReactionsAPI(toValue(sceneId)!),
    enabled: () => !!sceneId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const {
    data: communityReactions,
    isPending: isLoadingCommunityReactions,
    error: communityReactionsError,
  } = useQuery({
    queryKey: ["communityReactions", sceneId],
    queryFn: () => fetchCommunityReactionsAPI(toValue(sceneId)!),
    enabled: () => !!sceneId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const isLoading = computed(() => {
    return isLoadingUserReactions.value || isLoadingCommunityReactions.value;
  });

  const { mutate: toggleReaction, isPending: isTogglingReaction } = useMutation(
    {
      mutationFn: ({
        sceneId,
        reactionType,
      }: {
        sceneId: number;
        reactionType: string;
      }) => toggleReactionAPI(sceneId, reactionType),
      onError: (error, variables, context) => {
        console.error("Error handling reaction:", error);
        toast.add({
          title: "Error",
          description: "Failed to save reaction",
        });
      },
      onSuccess: (result) => {
        toast.add({
          title:
            result.action === "added" ? "Reaction added!" : "Reaction removed!",
          description: `You ${result.action} ${result.reactionType} reaction`,
        });
      },
      onSettled: (data, error, variables) => {
        // Invalidate queries to ensure fresh data
        queryClient.invalidateQueries({
          queryKey: ["reactions", variables.sceneId],
        });
        queryClient.invalidateQueries({
          queryKey: ["communityReactions", variables.sceneId],
        });
      },
    }
  );
  // API function to toggle a reaction (for mutations)
  const toggleReactionAPI = async (sceneId: number, reactionName: string) => {
    // Check if reaction already exists
    const { data: existing, error: checkError } = await $supabase
      .from("scene_reactions")
      .select("reaction_id")
      .eq("scene_id", sceneId)
      .eq("user_uid", user.value?.id)
      .eq("reaction_name", reactionName)
      .single();

    if (checkError && checkError.code !== "PGRST116") {
      throw checkError;
    }

    if (existing) {
      // Remove existing reaction
      const { error: deleteError } = await $supabase
        .from("scene_reactions")
        .delete()
        .eq("reaction_id", existing.reaction_id);

      if (deleteError) throw deleteError;
      return { action: "removed", reactionType: reactionName };
    } else {
      // Add new reaction
      const { data, error: insertError } = await $supabase
        .from("scene_reactions")
        .insert({
          scene_id: sceneId,
          user_uid: user.value?.id,
          reaction_name: reactionName,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      return { action: "added", reactionType: reactionName, data };
    }
  };

  // API function to fetch user's reactions for a scene
  const fetchUserReactionsAPI = async (sceneId: number): Promise<string[]> => {
    const { data, error } = await $supabase
      .from("scene_reactions")
      .select("reaction_name")
      .eq("scene_id", sceneId)
      .eq("user_uid", user.value?.id);

    if (error) throw error;
    return data.map((r) => r.reaction_name);
  };

  // API function to fetch community reaction counts for a scene
  const fetchCommunityReactionsAPI = async (
    sceneId: number
  ): Promise<Array<{ reactionName: string; count: number }>> => {
    const { data, error } = await $supabase
      .from("scene_reactions")
      .select("reaction_name")
      .eq("scene_id", sceneId);

    console.log("Community reactions data:", data);
    if (error) throw error;

    // Convert counts object to array of { reaction_name, count }
    const result = _(data)
      .countBy("reaction_name")
      .map((count, reaction_name) => ({
        reactionName: reaction_name,
        count,
      }))
      .value();
    console.log("Community reactions result:", result);

    return result;
  };

  return {
    userReactions,
    communityReactions,
    isLoading,
    toggleReaction,
    isTogglingReaction,
  };
};
