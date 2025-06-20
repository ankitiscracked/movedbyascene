<template>
  <div
    v-for="scene in upcomingScenes"
    :key="scene.scene_id"
    class="block lg:hidden rounded-xl border-1 border-stone-200"
  >
    <img
      v-if="scene.scene_public_id"
      :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${scene.scene_public_id}.jpg`"
      :alt="scene.title"
      class="rounded-xl"
    />
    <div class="mt-4">
      <!-- Voting buttons -->
      <div class="flex gap-2 justify-center">
        <UButton
          @click="emit('vote', scene, 'upvote')"
          :disabled="isVoting || isRemovingVote"
          :variant="scene.user_vote === 'upvote' ? 'solid' : 'outline'"
          size="md"
          class="w-max flex items-center justify-center cursor-pointer border-stone-300"
        >
          <UIcon name="i-ph-thumbs-up" />
          Upvote
        </UButton>
        <UButton
          @click="emit('vote', scene, 'downvote')"
          :disabled="isVoting || isRemovingVote"
          :variant="scene.user_vote === 'downvote' ? 'solid' : 'outline'"
          size="md"
          class="w-max flex items-center justify-center cursor-pointer border-stone-300"
        >
          <UIcon name="i-ph-thumbs-down" />
          Downvote
        </UButton>
      </div>
      <div class="p-4">
        <h3 class="text-lg font-bold text-stone-900 dark:text-stone-100">
          {{ scene.title }}
        </h3>
        <p class="mt-1 text-sm text-stone-600 dark:text-stone-400">
          from <span class="font-medium">{{ scene.movie_title }}</span>
        </p>
        <p class="mt-4 text-md text-stone-600 dark:text-stone-300">
          {{ scene.scene_synopsis }}
        </p>

        <!-- Vote counts -->
        <div class="mt-4 flex items-center justify-between">
          <div class="flex gap-4 text-md text-stone-600 dark:text-stone-400">
            <span class="flex items-center gap-1">
              <UIcon name="i-ph-thumbs-up" />
              {{ scene.upvote_count }}
            </span>
            <span class="flex items-center gap-1">
              <UIcon name="i-ph-thumbs-down" />
              {{ scene.downvote_count }}
            </span>
          </div>
          <span class="text-md text-stone-500">
            {{ (scene.upvote_count || 0) + (scene.downvote_count || 0) }} total
            votes
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";

const emit = defineEmits<{
  (e: "vote", scene: Scene, vote: "upvote" | "downvote"): void;
}>();

const props = defineProps<{
  upcomingScenes: Scene[];
  isVoting: boolean;
  isRemovingVote: boolean;
}>();
</script>
