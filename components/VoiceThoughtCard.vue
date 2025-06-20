<template>
  <UCard
    class="flex flex-col"
    :id="`thought-id-${thought.thought_id.toString()}`"
    :ui="{
      body: 'flex flex-col gap-3',
    }"
  >
    <!-- Card Header -->
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <NuxtLink
          :to="`/profile/${thought.user_uid}`"
          class="flex items-center"
        >
          <UAvatar
            :src="profilePictureUrl"
            :alt="thought.user?.full_name || 'User'"
            size="lg"
            class="mr-3"
          />
          <span class="font-medium text-gray-900 dark:text-gray-100">{{
            thought.user?.full_name || "Anonymous"
          }}</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Audio Player -->
    <div class="flex-grow">
      <!-- Prompt Display -->
      <div
        v-if="promptText"
        class="p-3 mb-3 border-l-4 rounded-lg bg-stone-50 dark:bg-stone-800 border-stone-400"
      >
        <p class="text-sm italic text-stone-600 dark:text-stone-400">
          Responding to: "{{ promptText }}"
        </p>
      </div>

      <!-- Audio Player -->
      <CustomAudioPlayer
        v-else
        :src="`${VOICE_THOUGHT_BUCKET_BASE_URL}/${thought.voice_thought_filename}`"
        :duration="thought.audio_duration"
      />

      <!-- Film Elements -->
      <div
        v-if="thought.film_elements && thought.film_elements.length > 0"
        class="flex flex-wrap gap-2 mt-3"
      >
        <span
          v-for="element in thought.film_elements"
          :key="element"
          class="px-2 py-0.5 text-xs rounded-full"
          :class="[getElementBgClass(element), getElementFgClass(element)]"
        >
          {{ getElementLabel(element) }}
        </span>
      </div>
    </div>

    <!-- Card Footer -->
    <div class="flex items-center justify-between">
      <span class="text-xs text-stone-500 dark:text-gray-400">{{
        formatDate(thought.created_at)
      }}</span>
      <div class="flex items-center gap-2">
        <ThoughtFavouriteButton :thought="thought" />
        <UDropdownMenu
          v-if="isCurrentUser"
          :items="menuItems"
          :popper="{ placement: 'bottom-end' }"
        >
          <UButton variant="ghost" icon="i-ph-dots-three-bold" />
        </UDropdownMenu>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { useQuery } from "@tanstack/vue-query";
import { computed } from "vue";
import type { Thought } from "~/types";
import { useThoughts } from "~/composables/useThoughts";
import { FILM_ELEMENTS, thoughtPrompts } from "~/utils/constants";

const props = defineProps<{
  thought: Thought;
}>();

const emit = defineEmits<{
  (e: "delete"): void;
  (e: "edit"): void;
  (e: "favorite", thoughtId: string): void;
}>();

const { $supabase } = useNuxtApp();
const expirySeconds = 1000 * 60 * 60 * 12; // 12 hours

const { user } = useAuth();
const { deleteThought } = useThoughts();
const { profilePictureUrl } = useUserDetails(props.thought.user_uid);

const formatDate = (dateString: string) => {
  if (!dateString) return "";

  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) {
    return (
      "Today at " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  } else if (diffDays === 1) {
    return (
      "Yesterday at " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  } else {
    return (
      date.toLocaleDateString([], { month: "short", day: "numeric" }) +
      " at " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  }
};

// Helper functions for film elements
const getElementLabel = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.label : elementValue;
};

const getElementBgClass = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.bgClass : "bg-gray-100";
};

const getElementFgClass = (elementValue: string) => {
  const element = FILM_ELEMENTS.find((elem) => elem.value === elementValue);
  return element ? element.fgClass : "text-gray-800";
};

const isCurrentUser = computed(() => {
  return user.value && user.value?.id === props.thought.user_uid;
});

const promptText = computed(() => {
  if (!props.thought.prompt_id) return null;
  const prompt = thoughtPrompts.find((p) => p.id === props.thought.prompt_id);
  return prompt?.text || null;
});

const menuItems = computed(() => {
  const items = [];

  if (isCurrentUser.value) {
    items.push(
      {
        label: "Edit",
        icon: "i-ph-cursor-text",
        click: () => emit("edit"),
      },
      {
        label: "Delete",
        icon: "i-ph-trash-simple",
        click: () => handleDelete(),
      }
    );
  }

  return items;
});

const handleDelete = async () => {
  try {
    const success = await deleteThought(props.thought.thought_id);
    if (success) {
      emit("delete");
    }
  } catch (error) {
    console.error("Error deleting thought:", error);
  }
};
</script>

<style scoped>
/* Highlight animation */
@keyframes highlight {
  0% {
    background-color: transparent;
    box-shadow: 0 0 0 0 rgba(255, 192, 203, 0);
  }
  20% {
    background-color: rgba(255, 192, 203, 0.2);
    box-shadow: 0 0 0 4px rgba(255, 192, 203, 0.2);
  }
  80% {
    background-color: rgba(255, 192, 203, 0.2);
    box-shadow: 0 0 0 4px rgba(255, 192, 203, 0.2);
  }
  100% {
    background-color: transparent;
    box-shadow: 0 0 0 0 rgba(255, 192, 203, 0);
  }
}

:deep(.highlight-element) {
  animation: highlight 2s ease-in-out !important;
  border-radius: 0.5rem !important;
  transition: all 0.3s ease-in-out !important;
  position: relative !important;
  transform: translateZ(0) !important;
  will-change: transform, background-color, box-shadow !important;
}

:deep(.highlight-element::before) {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 0.5rem;
  padding: 2px;
  background: linear-gradient(
    45deg,
    rgba(255, 192, 203, 0.5),
    rgba(255, 182, 193, 0.5)
  );
  -webkit-mask:
    linear-gradient(#fff 0 0) content-box,
    linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 1;
}

:deep(.highlight-element > *) {
  position: relative;
  z-index: 2;
}
</style>
