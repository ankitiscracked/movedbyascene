<template>
  <div class="mt-3 space-y-3">
    <ThoughtAction v-if="action.type === 'thought'" :action="action" />
    <ReactionAction v-else-if="action.type === 'reaction'" :action="action" />
    <QuestionAction
      v-else-if="action.type === 'scene_question'"
      :action="action"
    />
    <AnswerAction v-else-if="action.type === 'scene_answer'" :action="action" />
  </div>
</template>

<script setup lang="ts">
import type { FeedItem } from "~/types";

interface Props {
  action: FeedItem;
}

defineProps<Props>();
</script>
