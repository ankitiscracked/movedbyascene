<template>
  <div class="">
    <!-- Loading Skeletons -->
    <div
      v-if="isLoading"
      v-for="i in 6"
      :key="`skeleton-${i}`"
      class="h-48 p-4 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse"
    ></div>

    <!-- Actual Thoughts -->
    <div
      v-else-if="thoughts && thoughts.length > 0"
      class="thoughts-masonry-grid mt-8"
    >
      <template v-for="thought in thoughts" :key="thought.thought_id">
        <!-- Text Thought -->
        <TextThoughtCard
          v-if="thought.content"
          :thought="thought"
          @favorite="$emit('favorite', $event)"
        />

        <!-- Voice Thought -->
        <VoiceThoughtCard
          v-else-if="thought.voice_thought_filename"
          :thought="thought"
          @favorite="$emit('favorite', $event)"
        />
      </template>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="flex flex-col items-center justify-center w-full gap-2 py-16"
    >
      <UIcon name="i-ph-pen-nib" class="w-12 h-12 text-stone-400" />
      <h3 class="text-xl font-medium">It's empty here</h3>
      <p class="text-stone-500">
        Share your thoughts about this scene and inspire the next wave of film
        lovers :)
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Thought } from "~/types";

defineProps<{
  thoughts: Thought[] | undefined;
  isLoading?: boolean;
}>();

defineEmits<{
  (e: "favorite", thoughtId: string): void;
}>();
</script>

<style scoped>
@import "~/assets/common.css";

.empty-state {
  column-span: all;
}
</style>
