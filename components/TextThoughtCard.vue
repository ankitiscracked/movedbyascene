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
      <div class="flex items-center">
        <button
          v-if="user && !canFavourite"
          @click="onFavoriteClick"
          class="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 focus:outline-none transition-colors"
          :class="{ 'text-red-500 dark:text-red-400': thought.is_favorited }"
          :title="
            thought.is_favorited ? 'Remove from favorites' : 'Add to favorites'
          "
        >
          <UIcon
            :name="thought.is_favorited ? 'uil:heart-fill' : 'uil:heart'"
            class="w-5 h-5"
          />
        </button>

        <UDropdownMenu
          v-if="canFavourite"
          :items="menuItems"
          :popper="{ placement: 'bottom-end' }"
        >
          <UButton
            variant="ghost"
            icon="i-heroicons-ellipsis-horizontal-20-solid"
            class="ml-2"
          />
        </UDropdownMenu>
      </div>
    </div>

    <!-- Card Content -->
    <div class="flex-1">
      <p class="text-stone-700 font-[500] dark:text-gray-300 mb-4">
        {{ thought.content }}
      </p>

      <!-- Film Elements -->
      <div
        v-if="thought.film_elements && thought.film_elements.length > 0"
        class="flex flex-wrap gap-2 mt-3"
      >
        <span
          v-for="element in thought.film_elements"
          :key="element"
          class="px-4 py-1 text-[13px] rounded-full"
          :class="[getElementBgClass(element), getElementFgClass(element)]"
        >
          {{ getElementLabel(element) }}
        </span>
      </div>
    </div>

    <!-- Card Footer -->
    <div class="mt-8 text-xs text-stone-500">
      <span>{{ formatDate(thought.created_at) }}</span>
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
  (e: "edit"): void;
  (e: "favorite", thoughtId: string): void;
}>();

const { user } = useAuth();
const { toggleFavoriteThought } = useThoughts();

const canFavourite = computed(() => {
  return user.value && user.value?.id === props.thought.user_uid;
});

const menuItems = computed(() => {
  const items = [];

  if (canFavourite.value) {
    items.push(
      {
        label: "Edit",
        icon: "i-heroicons-pencil-square",
        click: () => emit("edit"),
      },
      {
        label: "Delete",
        icon: "i-heroicons-trash",
        click: () => emit("delete"),
      }
    );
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
  const thoughtId = props.thought.thought_id.toString();
  await toggleFavoriteThought(thoughtId);
  emit("favorite", thoughtId);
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
