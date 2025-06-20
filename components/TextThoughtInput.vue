<template>
  <div
    class="flex flex-col items-start w-full gap-4 bg-white rounded-lg dark:bg-stone-900"
  >
    <UTextarea
      v-model="textInput"
      :placeholder="placeholderText"
      :rows="8"
      size="xl"
      :highlight="false"
      class="w-full text-lg font-medium focus-visible:outline-none"
      :ui="{ base: 'focus-visible:outline-none' }"
    />
    <div class="w-full" v-if="!props.prompt">
      <p class="mb-2 text-[15px] text-stone-600 dark:text-stone-400">
        Sharing about a cinematic element? (choose up to 3)
      </p>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="element in FILM_ELEMENTS"
          :key="element.value"
          class="px-4 py-1 text-sm rounded-full cursor-pointer"
          :class="[
            selectedElements.includes(element.value)
              ? element.bgClass
              : 'bg-stone-100 dark:bg-stone-800',
            selectedElements.includes(element.value)
              ? element.fgClass
              : 'text-stone-800 dark:text-stone-100',
          ]"
          @click="toggleElement(element.value)"
        >
          {{ element.label }}
        </span>
      </div>
      <p
        v-if="selectedElements.length >= 3"
        class="mt-1 text-xs text-stone-500 dark:text-stone-400"
      >
        Maximum 3 elements can be selected
      </p>
    </div>
    <UButton
      @click="submitTextThought"
      class="cursor-pointer"
      :disabled="submitting || !textInput.trim()"
    >
      <span>Submit</span>
      <PulsatingDot v-if="submitting" />
    </UButton>
  </div>
</template>

<script setup lang="ts">
import { useQueryClient } from "@tanstack/vue-query";
import { FILM_ELEMENTS, thoughtPrompts } from "~/utils/constants";

const props = defineProps<{
  currentSceneId: number;
  prompt?: (typeof thoughtPrompts)[0] | null;
}>();

const emit = defineEmits<{
  success: [];
}>();

const showTextInput = defineModel<boolean>();
const { addTextThought } = useScenes();
const { user, showAuthModal } = useAuth();
const textInput = ref("");
const selectedElements = ref<string[]>([]);
const submitting = ref(false);
const toast = useToast();
const queryClient = useQueryClient();
const route = useRoute();

const placeholderText = computed(() => {
  return props.prompt?.text ?? `Share your thoughts about this scene...`;
});

const toggleElement = (element: string) => {
  if (selectedElements.value.includes(element)) {
    // Remove element if already selected
    selectedElements.value = selectedElements.value.filter(
      (e) => e !== element
    );
  } else if (selectedElements.value.length < 3) {
    // Add element if less than 2 are selected
    selectedElements.value.push(element);
  }
};

const submitTextThought = async () => {
  if (!user.value) {
    showAuthModal.value = true;
    return;
  }

  if (!props.currentSceneId || !textInput.value.trim()) return;

  try {
    submitting.value = true;
    await addTextThought(
      props.currentSceneId,
      textInput.value,
      selectedElements.value,
      props.prompt?.id
    );

    textInput.value = "";
    selectedElements.value = [];
    showTextInput.value = false;

    emit("success");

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
