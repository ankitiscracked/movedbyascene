<template>
  <div class="space-y-1">
    <!-- Thought content -->
    <div
      v-if="action.metadata.thought_content"
      class="flex flex-col gap-2 border border-stone-100 rounded-lg p-2 bg-stone-50"
    >
      <template v-if="action.metadata.thought_prompt">
        <p
          class="bg-stone-50 rounded-lg border-l-4 border-stone-400 p-2 italic text-stone-600 dark:text-stone-400"
        >
          {{ action.metadata.thought_prompt }}
        </p>
      </template>
      <p class="line-clamp-5">
        {{ action.metadata.thought_content }}
      </p>
    </div>

    <!-- Voice note if present -->
    <div v-if="action.metadata.audio_url">
      <CustomAudioPlayer
        :src="action.metadata.audio_url"
        :duration="action.metadata.audio_duration"
      />
    </div>

    <!-- Action buttons -->
    <div class="flex items-center gap-2">
      <button
        @click="navigateToAction(props.action)"
        class="cursor-pointer hover:underline text-sm centered gap-2 font-medium text-stone-500"
      >
        Go to thought
        <UIcon name="i-ph-arrow-square-out" />
      </button>
      <UButton
        size="md"
        variant="ghost"
        @click="shareAction(props.action, toast)"
        class="cursor-pointer text-stone-500"
      >
        Share
        <UIcon name="i-ph-share" />
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FeedItem } from "~/types";
import { navigateToAction, shareAction } from "~/utils/functions";

interface Props {
  action: FeedItem;
}

const props = defineProps<Props>();
const toast = useToast();
</script>

<style scoped>
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
