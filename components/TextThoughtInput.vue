<template>
  <UDrawer v-model:open="showTextInput" overlay :ui="{ width: 'max-w-2xl' }">
    <template #content>
      <div
        class="flex flex-col items-start gap-4 p-6 mx-auto bg-white rounded-lg dark:bg-stone-900 xl:w-1/3 2xl:w-2/5"
      >
        <h3 class="text-lg font-semibold">Add Your Thoughts</h3>
        <UTextarea
          v-model="textInput"
          placeholder="Share your thoughts about this scene..."
          :rows="8"
          size="xl"
          :highlight="false"
          class="w-full text-lg font-medium focus-visible:outline-none"
          :ui="{ base: 'focus-visible:outline-none' }"
        />
        <div class="w-full">
          <p class="mb-2 text-sm text-stone-600 dark:text-stone-400">
            Film Elements (choose up to 2)
          </p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="element in FILM_ELEMENTS"
              :key="element.value"
              class="px-4 py-1 text-sm rounded-full cursor-pointer"
              :class="[
                selectedElements.includes(element.value)
                  ? element.bgClass
                  : 'bg-gray-100 dark:bg-stone-800',
                selectedElements.includes(element.value)
                  ? element.fgClass
                  : 'text-gray-800 dark:text-stone-100',
              ]"
              @click="toggleElement(element.value)"
            >
              {{ element.label }}
            </span>
          </div>
          <p
            v-if="selectedElements.length >= 2"
            class="mt-1 text-xs text-stone-500 dark:text-stone-400"
          >
            Maximum 2 elements selected
          </p>
        </div>
        <div class="flex justify-end w-full gap-4">
          <UButton
            class="border-[1.5px]"
            variant="outline"
            @click="showTextInput = false"
          >
            Cancel
          </UButton>
          <UButton
            @click="submitTextThought"
            class="cursor-pointer"
            :disabled="submitting || !textInput.trim()"
          >
            <span v-if="submitting" class="flex items-center gap-2">
              <span
                class="w-2 h-2 bg-current rounded-full animate-pulse"
              ></span>
              Submitting
            </span>
            <span v-else>Submit</span>
          </UButton>
        </div>
      </div>
    </template>
  </UDrawer>
</template>

<script setup lang="ts">
import { useQueryClient } from "@tanstack/vue-query";
import { FILM_ELEMENTS } from "~/utils/constants";

const props = defineProps<{
  currentSceneId: number;
}>();

const showTextInput = defineModel<boolean>();
const { addTextThought } = useScenes();
const textInput = ref("");
const selectedElements = ref<string[]>([]);
const submitting = ref(false);
const toast = useToast();
const queryClient = useQueryClient();
const route = useRoute();

const toggleElement = (element: string) => {
  if (selectedElements.value.includes(element)) {
    // Remove element if already selected
    selectedElements.value = selectedElements.value.filter(
      (e) => e !== element
    );
  } else if (selectedElements.value.length < 2) {
    // Add element if less than 2 are selected
    selectedElements.value.push(element);
  }
};

const submitTextThought = async () => {
  if (!props.currentSceneId || !textInput.value.trim()) return;

  try {
    submitting.value = true;
    await addTextThought(
      props.currentSceneId,
      textInput.value,
      selectedElements.value
    );
    queryClient.invalidateQueries({
      queryKey: ["thoughts", route.params.date],
    });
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
