<template>
  <UDrawer v-model:open="showVoiceInput" overlay :ui="{ width: 'max-w-2xl' }">
    <template #header>
      <h3 class="text-lg font-semibold">Record Voice Note</h3>
    </template>
    <template #body>
      <div class="py-8 text-center">
        <UButton
          icon="i-heroicons-microphone"
          size="xl"
          color="red"
          @click="toggleRecording"
        >
          {{ isRecording ? "Stop Recording" : "Start Recording" }}
        </UButton>
      </div>
    </template>
    <template #footer>
      <div class="flex justify-end gap-2">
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
    </template>
  </UDrawer>
</template>

<script setup lang="ts">
const props = defineProps<{
  currentSceneId: number;
}>();

const showVoiceInput = defineModel<boolean>();
const isRecording = ref(false);
const submitting = ref(false);
const audioChunks = ref<Blob[]>([]);
// Media Recorder
const mediaRecorder = ref<MediaRecorder | null>(null);
const toast = useToast();
const { addVoiceThought } = useScenes();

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

    await addVoiceThought(props.currentSceneId, audioFile);

    // Clear the recording state
    submitting.value = false;
    showVoiceInput.value = false;
    audioChunks.value = [];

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
