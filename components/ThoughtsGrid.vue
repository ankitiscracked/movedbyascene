<template>
  <div class="mt-6 mb-16 thoughts-masonry-grid">
    <!-- Loading Skeletons -->
    <div
      v-if="isLoading"
      v-for="i in 6"
      :key="`skeleton-${i}`"
      class="h-48 p-4 rounded-lg bg-stone-100 dark:bg-stone-800 animate-pulse"
    ></div>

    <!-- Actual Thoughts -->
    <template v-else-if="thoughts && thoughts.length > 0">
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
    </template>

    <!-- Empty State -->
    <div
      v-else
      class="flex flex-col items-center justify-center w-full gap-2 py-16 text-center xl:gap-4 empty-state"
    >
      <UIcon name="i-ph-pen-nib" class="w-12 h-12 text-stone-400" />
      <p class="text-stone-400">Start sharing your thoughts about this scene</p>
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
