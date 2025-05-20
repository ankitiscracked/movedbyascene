<template>
  <UDrawer v-model:open="showTextInput" overlay :ui="{ width: 'max-w-2xl' }">
    <template #content>
      <div
        class="flex flex-col gap-4 items-start xl:w-1/3 2xl:w-2/5 p-6 mx-auto bg-white rounded-lg"
      >
        <h3 class="text-lg font-semibold">Add Your Thoughts</h3>
        <UTextarea
          v-model="textInput"
          placeholder="Share your thoughts about this scene..."
          :rows="8"
          size="xl"
          :highlight="false"
          class="w-full font-medium text-lg focus-visible:outline-none"
          :ui="{ base: 'focus-visible:outline-none' }"
        />
        <div class="w-full">
          <p class="text-sm text-stone-600 mb-2">Film Elements (choose up to 2)</p>
          <div class="flex flex-wrap gap-2">
            <UBadge
              v-for="element in FILM_ELEMENTS"
              :key="element.value"
              :color="selectedElements.includes(element.value) ? 'primary' : 'gray'"
              variant="soft"
              size="lg"
              class="cursor-pointer"
              @click="toggleElement(element.value)"
            >
              {{ element.label }}
            </UBadge>
          </div>
          <p v-if="selectedElements.length >= 2" class="text-xs text-stone-500 mt-1">
            Maximum 2 elements selected
          </p>
        </div>
        <div class="flex justify-end gap-4 w-full">
          <UButton
            class="border-[1.5px]"
            variant="outline"
            @click="showTextInput = false"
          >
            Cancel
          </UButton>
          <UButton :loading="submitting" @click="submitTextThought">
            Submit
          </UButton>
        </div>
      </div>
    </template>
  </UDrawer>
</template>

<script setup lang="ts">
import { FILM_ELEMENTS } from '~/utils/constants';

const props = defineProps<{
  currentSceneId: number;
}>();

const showTextInput = defineModel<boolean>();
const { addTextThought } = useScenes();
const textInput = ref("");
const selectedElements = ref<string[]>([]);
const submitting = ref(false);
const toast = useToast();

const toggleElement = (element: string) => {
  if (selectedElements.value.includes(element)) {
    // Remove element if already selected
    selectedElements.value = selectedElements.value.filter(e => e !== element);
  } else if (selectedElements.value.length < 2) {
    // Add element if less than 2 are selected
    selectedElements.value.push(element);
  }
};

const submitTextThought = async () => {
  if (!props.currentSceneId || !textInput.value.trim()) return;

  try {
    submitting.value = true;
    await addTextThought(props.currentSceneId, textInput.value, selectedElements.value);
    showTextInput.value = false;
    textInput.value = "";
    selectedElements.value = [];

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
