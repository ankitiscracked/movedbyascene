import type { FeedItem } from "~/types";
import { SCENE_REACTIONS, thoughtPrompts } from "~/utils/constants";

export const getReactionEmoji = (reactionType: string) => {
  const reaction = SCENE_REACTIONS.find((r) => r.type === reactionType);
  return reaction?.emoji || "";
};

export const getReactionLabel = (reactionType: string) => {
  const reaction = SCENE_REACTIONS.find((r) => r.type === reactionType);
  return reaction?.label || reactionType;
};

export const getPromptText = (promptId: number) => {
  const prompt = thoughtPrompts.find((p) => p.id === promptId);
  return prompt?.text || null;
};

export const shareAction = async (
  action: FeedItem,
  toast: ReturnType<typeof useToast>
) => {
  const url = `${window.location.origin}/scenes/${action.scene.scene_public_id}#${action.type}-id-${action.id}`;
  try {
    await navigator.clipboard.writeText(url);
    toast.add({
      title: "Link copied!",
      description: "The link has been copied to your clipboard",
    });
  } catch (error) {
    console.error("Error copying to clipboard:", error);
    toast.add({
      title: "Error",
      description: "Failed to copy the link to clipboard",
    });
  }
};

export const navigateToAction = (action: FeedItem) => {
  const hash = `#${action.type}-id-${action.id}`;
  navigateTo(`/scenes/${action.scene.scene_public_id}${hash}`);
};
