<template>
  <UDrawer v-model:open="showTextInput" overlay :ui="{ width: 'max-w-2xl' }">
    <template #header>
      <h3 class="text-lg font-semibold">Add Your Thoughts</h3>
    </template>
    <template #body>
      <UTextarea
        v-model="textInput"
        placeholder="Share your thoughts about this scene..."
        :rows="4"
      />
    </template>
    <template #footer>
      <div class="flex justify-end gap-2">
        <UButton variant="ghost" @click="showTextInput = false">
          Cancel
        </UButton>
        <UButton :loading="submitting" @click="submitTextThought">
          Submit
        </UButton>
      </div>
    </template>
  </UDrawer>
</template>

<script setup lang="ts">
const props = defineProps<{
  currentSceneId: number;
}>();

const showTextInput = defineModel<boolean>();
const { addTextThought } = useScenes();
const textInput = ref("");
const submitting = ref(false);
const toast = useToast();

const submitTextThought = async () => {
  if (!props.currentSceneId || !textInput.value.trim()) return;

  try {
    submitting.value = true;
    await addTextThought(props.currentSceneId, textInput.value);
    showTextInput.value = false;
    textInput.value = "";

    // Show success message
    toast.add({
      title: "Success",
      description: "Your thought was added successfully!",
    });
  } catch (error) {
    console.error("Error submitting text thought:", error);
    toast.add({
      title: "Error",
      description: "Failed to add your thought. Please try again.",
    });
  } finally {
    submitting.value = false;
  }
};
</script>
