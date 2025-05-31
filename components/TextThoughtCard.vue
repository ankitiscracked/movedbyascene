<template>
  <UCard :ui="{ body: 'gap-4 sm:pb-2' }">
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

    <!-- Card Content -->
    <div class="flex-1">
      <p
        class="text-stone-700 font-[400] dark:text-gray-300 cursor-pointer hover:text-stone-600 dark:hover:text-gray-200 transition-colors line-clamp-8-custom"
        @click.prevent="isModalOpen = true"
      >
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
    <div class="flex items-center justify-between">
      <span class="text-xs text-stone-500 dark:text-stone-400">{{
        formatDate(thought.created_at)
      }}</span>
      <ThoughtFavouriteButton :thought="thought" />

      <UDropdownMenu
        v-if="isCurrentUser"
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
  </UCard>

  <!-- Modal for full text content -->
  <UModal v-model:open="isModalOpen" :ui="{ width: 'w-full max-w-2xl' }">
    <template #content>
      <div class="p-6">
        <!-- Modal Header -->
        <div
          class="flex items-center justify-between pb-4 mb-4 border-b border-gray-200 dark:border-gray-700"
        >
          <div class="flex items-center">
            <UAvatar
              :src="thought.user?.avatar_url"
              :alt="thought.user?.full_name || 'User'"
              size="sm"
              class="mr-3"
            />
            <span class="font-medium text-gray-900 dark:text-gray-100">{{
              thought.user?.full_name || "Anonymous"
            }}</span>
          </div>
          <div class="flex items-center gap-2">
            <ThoughtFavouriteButton v-if="user" :thought="thought" />
            <UButton
              variant="ghost"
              icon="i-heroicons-x-mark-20-solid"
              @click="isModalOpen = false"
              class="cursor-pointer"
            />
          </div>
        </div>

        <!-- Scrollable Text Content -->
        <div class="mb-4 overflow-y-auto max-h-96">
          <p
            class="text-stone-700 font-[400] dark:text-gray-300 whitespace-pre-wrap"
          >
            {{ thought.content }}
          </p>
        </div>

        <!-- Film Elements -->
        <div
          v-if="thought.film_elements && thought.film_elements.length > 0"
          class="flex flex-wrap gap-2 mb-4"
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

        <!-- Modal Footer -->
        <div class="pt-4 border-t border-gray-200 dark:border-gray-700">
          <span class="text-xs text-stone-500 dark:text-stone-400">{{
            formatDate(thought.created_at)
          }}</span>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import type { Thought } from "~/types";
import { useAuth } from "~/composables/useAuth";
import { useThoughts } from "~/composables/useThoughts";
import { FILM_ELEMENTS } from "~/utils/constants";
import { useQueryClient } from "@tanstack/vue-query";

const props = defineProps<{
  thought: Thought;
}>();

const emit = defineEmits<{
  (e: "delete"): void;
  (e: "edit"): void;
  (e: "favorite", thoughtId: string): void;
}>();

const { user } = useAuth();
const { deleteThought } = useThoughts();
const { profilePictureUrl } = useUserDetails(props.thought.user_uid);
const queryClient = useQueryClient();
const route = useRoute();
const toast = useToast();
// Modal state
const isModalOpen = ref(false);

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
        onSelect: () => handleDelete(),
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

const handleDelete = async () => {
  try {
    await deleteThought(props.thought.thought_id);
    queryClient.invalidateQueries({
      queryKey: ["thoughts", route.params.date],
    });
  } catch (error) {
    console.error("Error deleting thought:", error);
    toast.add({
      title: "Error deleting thought",
    });
  }
};
</script>

<style scoped>
.line-clamp-8-custom {
  display: -webkit-box;
  -webkit-line-clamp: 8;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
