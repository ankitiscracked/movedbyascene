<template>
  <div
    class="grid gap-4 mt-6 mb-16 sm:gap-6 sm:grid-cols-2 lg:mt-8 lg:grid-cols-3 2xl:grid-cols-4"
  >
    <!-- Loading Skeletons -->
    <div
      v-if="isLoading"
      v-for="i in 6"
      :key="`skeleton-${i}`"
      class="h-48 p-4 rounded-lg bg-stone-100 animate-pulse"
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
      class="col-span-full flex flex-col items-center justify-center py-16 text-center"
    >
      <div
        class="w-16 h-16 mb-4 rounded-full bg-stone-200 flex items-center justify-center"
      >
        <svg
          class="w-8 h-8 text-stone-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
      </div>
      <h3 class="mb-2 text-lg font-medium text-stone-900">No thoughts yet</h3>
      <p class="text-stone-500">Start sharing your thoughts about this scene</p>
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
