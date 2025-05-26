<template>
  <div class="rounded-lg">
    <!-- Hidden audio element for playback control -->
    <audio
      ref="audioRef"
      :src="src"
      @loadedmetadata="onLoadedMetadata"
      @loadeddata="onLoadedMetadata"
      @canplay="onLoadedMetadata"
      @timeupdate="onTimeUpdate"
      @ended="onEnded"
      @play="onPlay"
      @pause="onPause"
      crossorigin=""
      playsinline
    />

    <!-- Idle State: Only play button and duration -->
    <div
      v-if="!hasStartedPlaying"
      class="flex items-center justify-between gap-4 mb-4"
    >
      <button
        @click="togglePlayPause"
        class="flex items-center px-4 py-2 space-x-2 transition-colors rounded-full cursor-pointer bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
        :disabled="!src"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z" />
        </svg>
        <span class="text-sm font-medium">Play</span>
      </button>

      <span class="text-sm text-stone-600 dark:text-stone-400">
        {{ formatTime(duration) }}
      </span>
    </div>

    <!-- Playing/Paused State: Full controls -->
    <div v-else class="p-4">
      <!-- Progress Bar -->
      <div class="mb-2">
        <div
          class="relative w-full h-1.5 bg-stone-200 dark:bg-stone-700 rounded-full cursor-pointer"
          @click="onProgressClick"
        >
          <div
            class="absolute h-1.5 bg-stone-400 dark:bg-stone-400 rounded-full transition-all duration-100"
            :style="{ width: `${progressPercentage}%` }"
          />
          <div
            class="absolute w-3 h-3 bg-stone-600 dark:bg-stone-300 rounded-full border border-white shadow-sm cursor-pointer transform -translate-y-0.5"
            :style="{ left: `calc(${progressPercentage}% - 6px)` }"
            @mousedown="onSliderMouseDown"
          />
        </div>
      </div>

      <!-- Time Display -->
      <div
        class="flex items-center justify-between mb-3 text-xs text-stone-500 dark:text-stone-400"
      >
        <span>{{ formatTime(currentTime) }}</span>
        <span>{{ formatTime(duration) }}</span>
      </div>

      <!-- Main Controls -->
      <div class="flex items-center justify-center space-x-3">
        <!-- Skip Backward 10s -->
        <button
          @click="skipBackward"
          class="p-2 transition-colors rounded-full cursor-pointer bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
          :disabled="!src"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M11.99 5V1l-5 5 5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6h-2c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8zm-1.1 11h-.85v-3.26l-1.01.31v-.69l1.77-.63h.09V16zm4.28-1.76c0 .32-.03.6-.1.82s-.17.42-.29.57-.28.26-.45.33-.37.1-.59.1-.41-.03-.59-.1-.33-.18-.46-.33-.23-.34-.3-.57-.11-.5-.11-.82v-.74c0-.32.03-.6.1-.82s.17-.42.29-.57.28-.26.45-.33.37-.1.59-.1.41.03.59.1.33.18.46.33.23.34.3.57.11.5.11.82v.74zm-.85-.86c0-.19-.01-.35-.04-.48s-.07-.23-.12-.31-.11-.14-.19-.17-.16-.05-.25-.05-.18.02-.25.05-.14.09-.19.17-.09.18-.12.31-.04.29-.04.48v.97c0 .19.01.35.04.48s.07.24.12.32.11.14.19.17.16.05.25.05.18-.02.25-.05.14-.09.19-.17.09-.19.12-.32.04-.29.04-.48v-.97z"
            />
          </svg>
        </button>

        <!-- Play/Pause Button -->
        <button
          @click="togglePlayPause"
          class="flex items-center px-4 py-2 space-x-2 transition-colors rounded-full cursor-pointer bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
          :disabled="!src"
        >
          <svg
            v-if="!isPlaying"
            class="w-4 h-4"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
          <svg v-else class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
          </svg>
          <span class="text-sm font-medium">{{
            isPlaying ? "Pause" : "Play"
          }}</span>
        </button>

        <!-- Skip Forward 10s -->
        <button
          @click="skipForward"
          class="p-2 transition-colors rounded-full cursor-pointer bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
          :disabled="!src"
        >
          <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
            <path
              d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8zm-.36 8.5c0 .32-.03.6-.1.82s-.17.42-.29.57-.28.26-.45.33-.37.1-.59.1-.41-.03-.59-.1-.33-.18-.46-.33-.23-.34-.3-.57-.11-.5-.11-.82v-.74c0-.32.03-.6.1-.82s.17-.42.29-.57.28-.26.45-.33.37-.1.59-.1.41.03.59.1.33.18.46.33.23.34.3.57.11.5.11.82v.74zm-.85-.86c0-.19-.01-.35-.04-.48s-.07-.23-.12-.31-.11-.14-.19-.17-.16-.05-.25-.05-.18.02-.25.05-.14.09-.19.17-.09.18-.12.31-.04.29-.04.48v.97c0 .19.01.35.04.48s.07.24.12.32.11.14.19.17.16.05.25.05.18-.02.25-.05.14-.09.19-.17.09-.19.12-.32.04-.29.04-.48v-.97zm2.74.97c0 .3-.07.53-.22.71s-.35.27-.61.27-.45-.09-.6-.27-.23-.41-.23-.71v-.91c0-.3.07-.53.22-.71s.35-.27.61-.27.45.09.6.27.23.41.23.71v.91zm-.74-.05v-.86c0-.12-.02-.22-.07-.29s-.11-.11-.2-.11-.15.04-.2.11-.07.17-.07.29v.86c0 .12.02.22.07.29s.11.11.2.11.15-.04.2-.11.07-.17.07-.29z"
            />
          </svg>
        </button>

        <!-- Speed Control -->
        <div
          class="relative"
          @mouseenter="showSpeedMenu = true"
          @mouseleave="showSpeedMenu = false"
        >
          <button
            class="p-2 transition-colors rounded-full cursor-pointer bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M20.38 8.57l-1.23 1.85a8 8 0 01-.22 7.58H5.07A8 8 0 0115.58 6.85l1.85-1.23A10 10 0 003.35 19a2 2 0 001.72 1h13.85a2 2 0 001.74-1 10 10 0 00-.27-10.43z"
              />
              <path
                d="M10.59 15.41a2 2 0 002.83 0l5.66-8.49-8.49 5.66a2 2 0 000 2.83z"
              />
            </svg>
          </button>

          <!-- Speed Popover -->
          <div
            v-show="showSpeedMenu"
            class="absolute z-10 p-2 mb-2 transform -translate-x-1/2 bg-white dark:bg-stone-900 border rounded-lg shadow-lg cursor-pointer bottom-full left-1/2 border-stone-200 dark:border-stone-700 min-w-max"
          >
            <div class="flex space-x-1">
              <button
                v-for="speed in speedOptions"
                :key="speed"
                @click="setPlaybackRate(speed)"
                class="px-3 py-1 text-xs transition-colors rounded-full cursor-pointer"
                :class="
                  playbackRate === speed
                    ? 'bg-stone-600 dark:bg-stone-300 text-white dark:text-stone-800'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                "
              >
                {{ speed }}x
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

const props = defineProps<{
  src: string;
  duration?: number;
}>();

const audioRef = ref<HTMLAudioElement>();
const isPlaying = ref(false);
const currentTime = ref(0);
const duration = ref(props.duration || 0);
const playbackRate = ref(1);
const isDragging = ref(false);
const hasStartedPlaying = ref(false);
const showSpeedMenu = ref(false);

const speedOptions = [1, 1.25, 1.5, 2];

const progressPercentage = computed(() => {
  if (!duration.value) return 0;
  return (currentTime.value / duration.value) * 100;
});

const formatTime = (seconds: number): string => {
  if (!seconds || isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
};

const togglePlayPause = () => {
  if (!audioRef.value) return;

  if (isPlaying.value) {
    audioRef.value.pause();
  } else {
    audioRef.value.play();
    hasStartedPlaying.value = true;
  }
};

const skipBackward = () => {
  if (!audioRef.value) return;
  audioRef.value.currentTime = Math.max(0, audioRef.value.currentTime - 10);
};

const skipForward = () => {
  if (!audioRef.value) return;
  audioRef.value.currentTime = Math.min(
    duration.value,
    audioRef.value.currentTime + 10
  );
};

const setPlaybackRate = (rate: number) => {
  if (!audioRef.value) return;
  playbackRate.value = rate;
  audioRef.value.playbackRate = rate;
};

const onProgressClick = (event: MouseEvent) => {
  if (!audioRef.value) return;
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
  const x = event.clientX - rect.left;
  const percentage = x / rect.width;
  audioRef.value.currentTime = percentage * duration.value;
};

const onSliderMouseDown = (event: MouseEvent) => {
  isDragging.value = true;
  document.addEventListener("mousemove", onSliderMouseMove);
  document.addEventListener("mouseup", onSliderMouseUp);
  event.preventDefault();
};

const onSliderMouseMove = (event: MouseEvent) => {
  if (!isDragging.value || !audioRef.value) return;

  const progressBar = audioRef.value.parentElement?.querySelector(
    ".relative"
  ) as HTMLElement;
  if (!progressBar) return;

  const rect = progressBar.getBoundingClientRect();
  const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
  const percentage = x / rect.width;
  audioRef.value.currentTime = percentage * duration.value;
};

const onSliderMouseUp = () => {
  isDragging.value = false;
  document.removeEventListener("mousemove", onSliderMouseMove);
  document.removeEventListener("mouseup", onSliderMouseUp);
};

// Audio event handlers
const onLoadedMetadata = () => {
  // Only set duration from audio element if not provided as prop
  if (!props.duration && audioRef.value) {
    const audioDuration = audioRef.value.duration;
    if (audioDuration && isFinite(audioDuration) && audioDuration > 0) {
      // Cap duration at 2.5 minutes (150 seconds) as specified
      duration.value = Math.min(audioDuration, 150);
    } else {
      // Fallback: try to get duration after a short delay
      setTimeout(() => {
        if (
          audioRef.value &&
          audioRef.value.duration &&
          isFinite(audioRef.value.duration) &&
          audioRef.value.duration > 0
        ) {
          duration.value = Math.min(audioRef.value.duration, 150);
        }
      }, 100);
    }
  }
};

const onTimeUpdate = () => {
  if (audioRef.value && !isDragging.value) {
    currentTime.value = audioRef.value.currentTime;
  }
};

const onEnded = () => {
  isPlaying.value = false;
  currentTime.value = 0;
  if (audioRef.value) {
    audioRef.value.currentTime = 0;
  }
};

const onPlay = () => {
  isPlaying.value = true;
};

const onPause = () => {
  isPlaying.value = false;
};

onMounted(() => {
  if (audioRef.value) {
    audioRef.value.playbackRate = playbackRate.value;
  }
});

onUnmounted(() => {
  document.removeEventListener("mousemove", onSliderMouseMove);
  document.removeEventListener("mouseup", onSliderMouseUp);
});
</script>
