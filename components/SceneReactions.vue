<template>
  <div v-if="scene" class="">
    <h3 class="mb-3 text-lg font-medium text-stone-800 dark:text-stone-400">
      How did this scene make you feel?
    </h3>

    <!-- Loading State -->
    <div v-if="isLoading" class="flex items-center gap-4 mb-4">
      <div
        class="w-4 h-4 border-2 border-blue-600 rounded-full border-t-transparent animate-spin"
      ></div>
      <span class="text-sm text-stone-600 dark:text-stone-400"
        >Loading reactions...</span
      >
    </div>

    <!-- Available Reactions (not yet selected by user) -->
    <div class="flex flex-col gap-4 mt-4">
      <div v-if="availableReactions.length > 0">
        <h4 class="mb-2 font-medium text-stone-600 dark:text-stone-400">
          Add your reaction:
        </h4>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="reaction in availableReactions"
            :key="reaction.type"
            @click="handleQuickReaction(reaction.type)"
            :disabled="isTogglingReaction"
            class="flex items-center gap-2 px-3 py-1.5 transition-colors border-[1.5px] hover:bg-stone-200 rounded-full cursor-pointer bg-white/10 backdrop-blur-sm border-stone-200 dark:border-stone-700 dark:hover:bg-stone-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span class="text-lg">{{ reaction.emoji }}</span>
            <span class="text-sm text-stone-700 dark:text-stone-300">{{
              reaction.label
            }}</span>
          </button>
        </div>
      </div>

      <!-- User's Reactions -->
      <div v-if="userSelectedReactions.length > 0">
        <h4 class="mb-2 font-medium text-stone-600 dark:text-stone-400">
          Your found this scene:
        </h4>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="reaction in userSelectedReactions"
            :key="reaction.type"
            @click="handleQuickReaction(reaction.type)"
            :disabled="isTogglingReaction"
            class="flex group items-center gap-2 px-3 py-1.5 transition-colors border-[1.5px] rounded-full cursor-pointer border-stone-200 hover:bg-red-200 hover:border-red-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span class="text-lg">{{ reaction.emoji }}</span>
            <span class="text-sm font-medium">{{ reaction.label }}</span>
            <div class="flex items-center">
              <UIcon name="i-ph-check-bold" class="group-hover:hidden" />
              <UIcon name="i-ph-x-bold" class="hidden group-hover:inline" />
            </div>
          </button>
        </div>
      </div>

      <!-- Community Reactions -->
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";
import { SCENE_REACTIONS } from "~/utils/constants";

interface Props {
  scene: Scene | null;
}

const props = defineProps<Props>();

const { user, showAuthModal } = useAuth();

const { userReactions, isLoading, toggleReaction, isTogglingReaction } =
  useReactions(props.scene?.scene_id);

// Computed properties for reactions
const availableReactions = computed(() => {
  return SCENE_REACTIONS.filter(
    (reaction) => !userReactions.value?.includes(reaction.type)
  );
});

const userSelectedReactions = computed(() => {
  return SCENE_REACTIONS.filter((reaction) =>
    userReactions.value?.includes(reaction.type)
  );
});

// Mutation for toggling reactions

const handleQuickReaction = (reactionType: string) => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  if (!props.scene) return;

  toggleReaction({ sceneId: props.scene.scene_id, reactionType });
};
</script>
