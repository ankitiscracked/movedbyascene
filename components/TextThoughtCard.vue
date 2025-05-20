<template>
  <div class="bg-white dark:bg-gray-800 rounded-lg shadow-md p-5 flex flex-col">
    <!-- Card Header -->
    <div class="flex justify-between items-center mb-4">
      <div class="flex items-center">
        <NuxtLink
          :to="`/profile/${thought.user_uid}`"
          class="flex items-center"
        >
          <UAvatar
            :src="thought.user?.avatar_url"
            :alt="thought.user?.username || 'User'"
            size="sm"
            class="mr-3"
          />
          <span class="font-medium text-gray-900 dark:text-gray-100">{{
            thought.user?.username || "Anonymous"
          }}</span>
        </NuxtLink>
      </div>
      <div class="flex items-center">
        <button
          v-if="user && !isCurrentUser"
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

        <UDropdown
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
        </UDropdown>
      </div>
    </div>

    <!-- Card Content -->
    <div class="flex-grow">
      <p class="text-gray-700 dark:text-gray-300 mb-4">{{ thought.content }}</p>

      <!-- Film Elements -->
      <div
        v-if="thought.film_elements && thought.film_elements.length > 0"
        class="flex flex-wrap gap-2 mt-3"
      >
        <UBadge
          v-for="element in thought.film_elements"
          :key="element"
          color="primary"
          variant="soft"
          size="sm"
        >
          {{ element }}
        </UBadge>
      </div>
    </div>

    <!-- Card Footer -->
    <div
      class="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center text-xs text-gray-500 dark:text-gray-400"
    >
      <span>{{ formatDate(thought.created_at) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { Thought } from "~/types";
import { useThoughts } from "~/composables/useThoughts";
import { useAuth } from "~/composables/useAuth";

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

const isCurrentUser = computed(() => {
  return user.value?.id === props.thought.user_uid;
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
</script>
