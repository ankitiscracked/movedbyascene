<template>
  <UCollapsible v-if="user" v-model:open="qaTextareaOpen">
    <UButton
      class="flex items-center gap-1 mt-2 text-xs uppercase cursor-pointer text-stone-500"
      variant="outline"
      size="sm"
    >
      Reply
      <UIcon name="i-ph-chat-circle"></UIcon>
    </UButton>
    <template #content>
      <div class="flex-1 w-2/3 mt-2">
        <UTextarea
          v-model="answerText"
          :placeholder="`Answer ${thread.user.full_name}'s question...`"
          :rows="2"
          class="w-full"
          :ui="{ base: 'focus-visible:outline-none' }"
        />
        <div class="flex items-center justify-end mt-2 space-x-2">
          <UButton
            variant="outline"
            class="px-4 border-1"
            @click="qaTextareaOpen = false"
            >Close</UButton
          >
          <UButton
            class="px-4 cursor-pointer border-1"
            :disabled="isSubmitting || !answerText.trim()"
            @click="submitAnswer(thread.question_id)"
            >Submit <PulsatingDot v-if="isSubmitting"
          /></UButton>
        </div>
      </div>
    </template>
  </UCollapsible>
  <div v-else>
    <UButton @click="showAuthModal = true" variant="soft" size="sm"
      >Login to answer</UButton
    >
  </div>
</template>

<script setup lang="ts">
import type { SceneQuestion } from "~/types";

const props = defineProps<{
  thread: SceneQuestion;
}>();

const { user } = useAuth();
const { addAnswer } = useQA();
const { showAuthModal } = useAuth();

const toast = useToast();
const answerText = ref("");

const isSubmitting = ref(false);

const qaTextareaOpen = ref(false);

const submitAnswer = async (questionId: string) => {
  if (!user.value) {
    toast.add({
      title: "Authentication required",
      description: "Please log in to answer questions",
    });
    return;
  }

  if (!answerText.value) return;

  isSubmitting.value = true;

  try {
    const newAnswer = await addAnswer(questionId, answerText.value);
    if (newAnswer) {
      answerText.value = ""; // Clear the input after submission
      toast.add({
        title: "Answer posted!",
        description: "Your answer has been added to the thread",
      });
    }
  } catch (error) {
    console.error("Error submitting answer:", error);
    toast.add({
      title: "Error",
      description: "Failed to post your answer. Please try again.",
    });
  } finally {
    qaTextareaOpen.value = false;
    isSubmitting.value = false;
  }
};
</script>
