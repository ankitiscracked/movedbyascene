<template>
  <UCard class="flex flex-col">
    <!-- Card Header -->
    <div class="flex items-center justify-between mb-4">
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
      <!-- Loading State -->
      <div
        v-if="isLoadingAudio"
        class="flex items-center justify-center p-4 mb-4 rounded-lg bg-gray-50"
      >
        <UIcon
          name="i-heroicons-arrow-path"
          class="mr-2 text-lg animate-spin text-stone-500"
        />
        <span class="text-sm text-stone-600">Loading audio...</span>
      </div>

      <!-- Audio Player -->
      <CustomAudioPlayer
        v-else
        :src="signedAudioUrl || ''"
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
          <UButton
            variant="ghost"
            icon="i-heroicons-ellipsis-horizontal-20-solid"
          />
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
import { FILM_ELEMENTS } from "~/utils/constants";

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

const { data: signedAudioUrl, isLoading: isLoadingAudio } = useQuery({
  queryKey: ["audioSignedUrl", props.thought.voice_thought_filename],
  queryFn: async () => await generateAudioUrl(),
  enabled: !!props.thought.voice_thought_filename,
  staleTime: expirySeconds, // 12 hours
});

const generateAudioUrl = async () => {
  try {
    const { data: audioSignedUrlData } = await $supabase.storage
      .from("voice-thoughts")
      .createSignedUrl(props.thought.voice_thought_filename!, expirySeconds); // 1 hour expiry

    return audioSignedUrlData?.signedUrl;
  } catch (error) {
    console.error("Error generating signed URL for audio:", error);
    throw error;
  }
};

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

const menuItems = computed(() => {
  const items = [];

  if (isCurrentUser.value) {
    items.push(
      {
        label: "Edit",
        icon: "i-heroicons-pencil-square",
        click: () => emit("edit"),
      },
      {
        label: "Delete",
        icon: "i-heroicons-trash",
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
