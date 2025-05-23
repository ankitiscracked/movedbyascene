<template>
  <UCard class="flex flex-col">
    <!-- Card Header -->
    <div class="flex justify-between items-center mb-4">
      <div class="flex items-center">
        <NuxtLink
          :to="`/profile/${thought.user_uid}`"
          class="flex items-center"
        >
          <UAvatar
            :src="thought.user?.avatar_url"
            :alt="thought.user?.full_name || 'User'"
            size="sm"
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
      <audio controls class="w-full mb-4">
        <source :src="thought.audio_url" type="audio/mp3" />
        Your browser does not support the audio element.
      </audio>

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
    <div class="mt-8 flex justify-between items-center">
      <span class="text-xs text-stone-500 dark:text-gray-400">{{
        formatDate(thought.created_at)
      }}</span>
      <div class="flex items-center">
        <UButton
          variant="ghost"
          size="xs"
          v-if="user && !isCurrentUser"
          @click="onFavoriteClick"
          class="text-gray-500 hover:text-pink-500 focus:outline-none transition-colors"
          :class="{ 'text-pink-500 ': favoritedByUser }"
          :title="
            favoritedByUser ? 'Remove from favorites' : 'Add to favorites'
          "
        >
          <UIcon
            :name="favoritedByUser ? 'i-ph-heart-fill' : 'i-ph-heart'"
            class="w-5 h-5"
          />
        </UButton>

        <UDropdownMenu
          v-if="isCurrentUser"
          :items="menuItems"
          :popper="{ placement: 'bottom-end' }"
        >
          <UButton
            color="gray"
            variant="ghost"
            icon="i-heroicons-ellipsis-horizontal-20-solid"
            class="ml-2"
          />
        </UDropdownMenu>
      </div>
    </div>
  </UCard>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Thought } from "~/types";
import { useThoughts } from "~/composables/useThoughts";
import { useAuth } from "~/composables/useAuth";
import { FILM_ELEMENTS } from "~/utils/constants";

const props = defineProps<{
  thought: Thought;
}>();

const emit = defineEmits<{
  (e: "delete"): void;
  (e: "favorite", thoughtId: string): void;
}>();

const { user } = useAuth();
const { toggleFavoriteThought, userFavorites } = useThoughts();
const toast = useToast();

const isCurrentUser = computed(() => {
  return user.value?.id === props.thought.user_uid;
});

const favoritedByUser = computed(() => {
  return userFavorites.value!.some(
    (favorite) => favorite.thought_id === props.thought.thought_id
  );
});

const menuItems = computed(() => {
  const items = [];

  if (isCurrentUser.value) {
    items.push({
      label: "Delete",
      icon: "i-heroicons-trash",
      click: () => emit("delete"),
    });
  }

  return items;
});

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

const onFavoriteClick = async () => {
  try {
    const thoughtId = props.thought.thought_id.toString();
    await toggleFavoriteThought(thoughtId);
  } catch (error) {
    console.error("Error toggling favorite:", error);
    toast.add({ title: "Error toggling favorite" });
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
</script>
