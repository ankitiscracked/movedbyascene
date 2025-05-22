<template>
  <UDrawer v-model:open="showVoiceInput" overlay :ui="{ width: 'max-w-2xl' }">
    <template #content>
      <div
        class="flex flex-col gap-4 items-center xl:w-1/3 2xl:w-2/5 p-6 mx-auto bg-white rounded-lg"
      >
        <h3 class="text-lg font-semibold">Record Voice Note</h3>
        <div class="py-8 text-center w-full">
          <UButton
            icon="i-heroicons-microphone"
            size="xl"
            @click="toggleRecording"
          >
            {{ isRecording ? "Stop Recording" : "Start Recording" }}
          </UButton>
        </div>
        
        <div class="w-full">
          <p class="text-sm text-stone-600 mb-2">Film Elements (choose up to 2)</p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="element in FILM_ELEMENTS"
              :key="element.value"
              class="px-2 py-1 text-sm rounded-full cursor-pointer"
              :class="[
                selectedElements.includes(element.value) ? element.bgClass : 'bg-gray-100',
                selectedElements.includes(element.value) ? element.fgClass : 'text-gray-800'
              ]"
              @click="toggleElement(element.value)"
            >
              {{ element.label }}
            </span>
          </div>
          <p v-if="selectedElements.length >= 2" class="text-xs text-stone-500 mt-1">
            Maximum 2 elements selected
          </p>
        </div>
        
        <div class="flex justify-between gap-2 w-full">
          <UButton variant="ghost" @click="showVoiceInput = false">
            Cancel
          </UButton>
          <UButton
            :disabled="!audioChunks.length"
            :loading="submitting"
            @click="submitVoiceThought"
          >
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

const showVoiceInput = defineModel<boolean>();
const isRecording = ref(false);
const submitting = ref(false);
const audioChunks = ref<Blob[]>([]);
const selectedElements = ref<string[]>([]);
// Media Recorder
const mediaRecorder = ref<MediaRecorder | null>(null);
const toast = useToast();
const { addVoiceThought } = useScenes();

const toggleElement = (element: string) => {
  if (selectedElements.value.includes(element)) {
    // Remove element if already selected
    selectedElements.value = selectedElements.value.filter(e => e !== element);
  } else if (selectedElements.value.length < 2) {
    // Add element if less than 2 are selected
    selectedElements.value.push(element);
  }
};

const toggleRecording = async () => {
  if (!isRecording.value) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.value = new MediaRecorder(stream);

      mediaRecorder.value.ondataavailable = (event) => {
        audioChunks.value.push(event.data);
      };

      mediaRecorder.value.onstop = () => {
        isRecording.value = false;
      };

      mediaRecorder.value.start();
      isRecording.value = true;
    } catch (error) {
      console.error("Error accessing microphone:", error);
    }
  } else {
    mediaRecorder.value?.stop();
    // The onstop handler will set the isRecording and hasRecording values
  }
};

const submitVoiceThought = async () => {
  if (!audioChunks.value) return;

  try {
    submitting.value = true;
    const audioBlob = new Blob(audioChunks.value, { type: "audio/webm" });
    const audioFile = new File([audioBlob], `voice_note_${Date.now()}.webm`, {
      type: audioBlob.type,
    });

    await addVoiceThought(props.currentSceneId, audioFile, selectedElements.value);

    // Clear the recording state
    submitting.value = false;
    showVoiceInput.value = false;
    audioChunks.value = [];
    selectedElements.value = [];

    // Show success message
    toast.add({
      title: "Success",
      description: "Voice note added successfully!",
    });
  } catch (error) {
    console.error("Error submitting voice thought:", error);
    toast.add({
      title: "Error",
      description: "Failed to upload voice note. Please try again.",
    });
  } finally {
    submitting.value = false;
  }
};
</script>
