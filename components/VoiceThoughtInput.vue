<template>
  <UDrawer v-model:open="showVoiceInput" overlay :ui="{ width: 'max-w-2xl' }">
    <template #content>
      <div
        class="flex flex-col items-center gap-4 p-6 mx-auto bg-white rounded-lg dark:bg-stone-900 xl:w-1/3 2xl:w-2/5"
      >
        <h3 class="text-lg font-semibold">Record Voice Note</h3>

        <!-- Recording Controls -->
        <div class="w-full py-8 space-y-4 text-center">
          <!-- Timer Display -->
          <div
            v-if="recordingState !== 'idle'"
            class="font-mono text-2xl text-gray-700 dark:text-stone-300"
          >
            {{ formatTime(recordedTime) }} /
            {{ formatTime(MAX_RECORDING_TIME) }}
          </div>

          <!-- Main Recording Button -->
          <div class="flex justify-center gap-3">
            <UButton
              v-if="recordingState === 'idle'"
              icon="i-heroicons-microphone"
              size="xl"
              @click="startRecording"
              class="text-pink-600 cursor-pointer bg-pink-50 dark:bg-stone-800 hover:bg-pink-100 dark:hover:bg-stone-700"
            >
              Start Recording
            </UButton>

            <UButton
              v-else-if="recordingState === 'recording'"
              icon="i-heroicons-pause"
              size="xl"
              color="orange"
              @click="pauseRecording"
              class="cursor-pointer bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300"
            >
              Pause recording
            </UButton>

            <UButton
              v-else-if="recordingState === 'done'"
              icon="i-heroicons-check-circle"
              size="xl"
              color="green"
              disabled
              class="text-green-600 cursor-default bg-green-50 dark:bg-stone-800"
            >
              Recording Complete
            </UButton>

            <UButton
              v-else-if="recordingState === 'paused'"
              icon="i-heroicons-play"
              size="xl"
              :disabled="recordedTime >= MAX_RECORDING_TIME"
              @click="resumeRecording"
              class="cursor-pointer bg-emerald-50 dark:bg-stone-800 text-emerald-600 hover:bg-emerald-100 dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{
                recordedTime >= MAX_RECORDING_TIME
                  ? "Time Limit Reached"
                  : "Resume"
              }}
            </UButton>
          </div>

          <!-- Done Button for Recording State -->
          <div
            v-if="recordingState === 'recording'"
            class="flex justify-center"
          >
            <UButton
              icon="i-ph-stop-fill"
              variant="outline"
              size="md"
              @click="stopRecording"
              class="text-blue-500 cursor-pointer bg-blue-50 dark:bg-stone-800"
            >
              Done
            </UButton>
          </div>

          <!-- Additional Controls for Paused State -->
          <div
            v-if="recordingState === 'paused'"
            class="flex justify-center gap-4"
          >
            <UButton
              :icon="
                isPlaying ? 'i-heroicons-speaker-wave' : 'i-heroicons-play'
              "
              variant="outline"
              size="sm"
              :loading="isPlaying"
              @click="playRecording"
            >
              {{ isPlaying ? "Playing..." : "Play" }}
            </UButton>
            <UButton
              icon="i-heroicons-arrow-path"
              variant="outline"
              size="sm"
              color="red"
              @click="restartRecording"
              class="cursor-pointer"
            >
              Restart
            </UButton>
          </div>

          <!-- Additional Controls for Done State -->
          <div
            v-if="recordingState === 'done'"
            class="flex justify-center gap-4"
          >
            <UButton
              :icon="
                isPlaying ? 'i-heroicons-speaker-wave' : 'i-heroicons-play'
              "
              variant="outline"
              size="sm"
              :loading="isPlaying"
              @click="playRecording"
            >
              {{ isPlaying ? "Playing..." : "Play" }}
            </UButton>
            <UButton
              icon="i-heroicons-arrow-path"
              variant="outline"
              size="sm"
              color="red"
              @click="restartRecording"
              class="cursor-pointer"
            >
              Restart
            </UButton>
          </div>
        </div>

        <div class="w-full">
          <p class="mb-2 text-sm text-stone-600 dark:text-stone-400">
            Film Elements (choose up to 2)
          </p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="element in FILM_ELEMENTS"
              :key="element.value"
              class="px-2 py-1 text-sm rounded-full cursor-pointer"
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

        <div class="flex justify-between w-full gap-2">
          <UButton
            variant="outline"
            @click="showVoiceInput = false"
            class="border-[1.5px]"
          >
            Cancel
          </UButton>
          <UButton
            :disabled="
              !audioChunks.length ||
              recordingState === 'recording' ||
              submitting
            "
            @click="submitVoiceThought"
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
import { FILM_ELEMENTS } from "~/utils/constants";

const props = defineProps<{
  currentSceneId: number;
}>();

const showVoiceInput = defineModel<boolean>();
const submitting = ref(false);
const audioChunks = ref<Blob[]>([]);
const selectedElements = ref<string[]>([]);
const recordingState = ref<"idle" | "recording" | "paused" | "done">("idle");
const recordedTime = ref(0);
const startTime = ref(0);
const pausedDuration = ref(0);
const isPlaying = ref(false);

// Recording limit: 2.5 minutes (150 seconds)
const MAX_RECORDING_TIME = 150 * 1000; // in milliseconds

// Media Recorder and Timer
const mediaRecorder = ref<MediaRecorder | null>(null);
const timerInterval = ref<NodeJS.Timeout | null>(null);
const audioElement = ref<HTMLAudioElement | null>(null);
const toast = useToast();
const { addVoiceThought } = useScenes();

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

const startTimer = () => {
  startTime.value = Date.now() - pausedDuration.value;
  timerInterval.value = setInterval(() => {
    recordedTime.value = Date.now() - startTime.value;

    // Auto-stop when reaching the limit
    if (
      recordedTime.value >= MAX_RECORDING_TIME &&
      recordingState.value === "recording"
    ) {
      stopRecording();
      toast.add({
        title: "Recording Limit Reached",
        description: "Maximum recording time of 2.5 minutes reached.",
      });
    }
  }, 100);
};

const stopTimer = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value);
    timerInterval.value = null;
  }
};

const formatTime = (milliseconds: number) => {
  const seconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, "0")}:${remainingSeconds
    .toString()
    .padStart(2, "0")}`;
};

const startRecording = async () => {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder.value = new MediaRecorder(stream);

    mediaRecorder.value.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.value.push(event.data);
      }
    };

    mediaRecorder.value.onstop = () => {
      stopTimer();
      stream.getTracks().forEach((track) => track.stop());
    };

    audioChunks.value = [];
    recordedTime.value = 0;
    pausedDuration.value = 0;

    // Request data every 1 second to make audio available for playback during pause
    mediaRecorder.value.start(1000);
    recordingState.value = "recording";
    startTimer();
  } catch (error) {
    console.error("Error accessing microphone:", error);
    toast.add({
      title: "Error",
      description: "Could not access microphone. Please check permissions.",
    });
  }
};

const pauseRecording = () => {
  if (mediaRecorder.value && recordingState.value === "recording") {
    // Request any pending data before pausing
    mediaRecorder.value.requestData();
    mediaRecorder.value.pause();
    recordingState.value = "paused";
    stopTimer();
    pausedDuration.value = recordedTime.value;
  }
};

const resumeRecording = () => {
  if (mediaRecorder.value && recordingState.value === "paused") {
    // Check if we've reached the limit
    if (recordedTime.value >= MAX_RECORDING_TIME) {
      toast.add({
        title: "Recording Limit Reached",
        description:
          "Cannot resume - maximum recording time of 2.5 minutes reached.",
      });
      return;
    }

    mediaRecorder.value.resume();
    recordingState.value = "recording";
    startTimer();
  }
};

const stopRecording = () => {
  if (
    mediaRecorder.value &&
    (recordingState.value === "recording" || recordingState.value === "paused")
  ) {
    // Request any final data before stopping
    if (recordingState.value === "recording") {
      mediaRecorder.value.requestData();
    }
    mediaRecorder.value.stop();
    recordingState.value = "done";
    stopTimer();
  }
};

const restartRecording = () => {
  if (mediaRecorder.value) {
    mediaRecorder.value.stop();
  }
  recordingState.value = "idle";
  audioChunks.value = [];
  recordedTime.value = 0;
  pausedDuration.value = 0;
  stopTimer();
};

const playRecording = async () => {
  if (audioChunks.value.length > 0) {
    const audioBlob = new Blob(audioChunks.value, { type: "audio/webm" });
    const audioUrl = URL.createObjectURL(audioBlob);

    if (audioElement.value) {
      audioElement.value.pause();
    }

    audioElement.value = new Audio(audioUrl);
    isPlaying.value = true;

    audioElement.value.onended = () => {
      URL.revokeObjectURL(audioUrl);
      isPlaying.value = false;
    };

    audioElement.value.onerror = () => {
      isPlaying.value = false;
    };

    try {
      await audioElement.value.play();
    } catch (error) {
      console.error("Error playing audio:", error);
      isPlaying.value = false;
      toast.add({
        title: "Error",
        description:
          "Could not play audio. Try recording for a longer duration.",
      });
    }
  } else {
    toast.add({
      title: "No Audio",
      description: "No audio recorded yet. Please record some audio first.",
    });
  }
};

const submitVoiceThought = async () => {
  if (!audioChunks.value.length) return;

  try {
    submitting.value = true;

    // Stop recording if still active
    if (
      (recordingState.value === "recording" ||
        recordingState.value === "paused") &&
      mediaRecorder.value
    ) {
      mediaRecorder.value.stop();
    }

    const audioBlob = new Blob(audioChunks.value, { type: "audio/webm" });
    const audioFile = new File([audioBlob], `voice_note_${Date.now()}.webm`, {
      type: audioBlob.type,
    });

    // Calculate audio duration in seconds from recorded time
    const audioDurationSeconds =
      Math.round((recordedTime.value / 1000) * 100) / 100; // Round to 2 decimal places

    await addVoiceThought(
      props.currentSceneId,
      audioFile,
      selectedElements.value,
      audioDurationSeconds
    );

    // Clear the recording state
    resetRecordingState();
    showVoiceInput.value = false;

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

const resetRecordingState = () => {
  recordingState.value = "idle";
  audioChunks.value = [];
  selectedElements.value = [];
  recordedTime.value = 0;
  pausedDuration.value = 0;
  isPlaying.value = false;
  stopTimer();

  if (audioElement.value) {
    audioElement.value.pause();
    audioElement.value = null;
  }
};

// Clean up when drawer closes
watch(showVoiceInput, (newValue) => {
  if (!newValue) {
    if (
      mediaRecorder.value &&
      (recordingState.value === "recording" ||
        recordingState.value === "paused")
    ) {
      mediaRecorder.value.stop();
    }
    resetRecordingState();
  }
});

// Clean up on unmount
onUnmounted(() => {
  stopTimer();
  if (mediaRecorder.value) {
    mediaRecorder.value.stop();
  }
  if (audioElement.value) {
    audioElement.value.pause();
  }
});
</script>
