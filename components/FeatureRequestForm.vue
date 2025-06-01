<template>
  <div class="pb-6 max-sm:px-4 xl:mx-auto xl:w-1/3 2xl:2/5">
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-semibold text-stone-800 dark:text-stone-100">
        Request a Feature
      </h2>
      <UButton
        variant="ghost"
        icon="i-ph-x-bold"
        @click="$emit('close')"
        size="xs"
        class="cursor-pointer text-stone-400 dark:text-stone-500 hover:text-stone-600 dark:hover:text-stone-300"
      />
    </div>

    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <UTextarea
          id="request-text"
          v-model="requestText"
          placeholder="Briefly describe the feature you would like to see added on priority"
          :rows="6"
          required
          :disabled="isSubmitting"
          class="w-full text-base"
        />
      </div>

      <div class="flex justify-end gap-3">
        <UButton
          type="button"
          variant="outline"
          @click="$emit('close')"
          :disabled="isSubmitting"
          class="border-[1.5px]"
        >
          Cancel
        </UButton>
        <UButton
          type="submit"
          :disabled="isSubmitting || !requestText.trim()"
          class="cursor-pointer bg-stone-700 hover:bg-stone-500"
        >
          <PulsatingDot v-if="isSubmitting" />
          Submit Request
        </UButton>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
const { submitFeatureRequest } = useFeatureRequests();
const { user } = useAuth();

const emit = defineEmits<{
  close: [];
  success: [];
}>();

const requestText = ref("");
const isSubmitting = ref(false);

const handleSubmit = async () => {
  if (!user.value) {
    alert("Please sign in to submit feature requests");
    return;
  }

  if (!requestText.value.trim()) return;

  isSubmitting.value = true;

  try {
    await submitFeatureRequest(requestText.value.trim());

    // Show success message
    const toast = useToast();
    toast.add({
      title: "Feature request submitted!",
      description: "Thank you for your feedback. We'll review your request.",
      icon: "i-heroicons-check-circle",
    });

    // Reset form and close
    requestText.value = "";
    emit("success");
    emit("close");
  } catch (error) {
    console.error("Failed to submit feature request:", error);

    const toast = useToast();
    toast.add({
      title: "Failed to submit request",
      description: "Please try again later.",
      icon: "i-heroicons-exclamation-circle",
      color: "red",
    });
  } finally {
    isSubmitting.value = false;
  }
};
</script>
