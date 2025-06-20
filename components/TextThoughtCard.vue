<template>
  <UCard
    :ui="{ body: 'gap-4 sm:pb-2' }"
    :id="`thought-id-${thought.thought_id.toString()}`"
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

    <!-- Card Content -->
    <div class="flex-1">
      <!-- Prompt Display -->
      <div
        v-if="promptText"
        class="p-3 mb-3 border-l-4 rounded-lg border-stone-400 bg-stone-50 dark:bg-stone-800"
      >
        <p class="text-sm italic text-stone-600 dark:text-stone-400">
          Responding to: "{{ promptText }}"
        </p>
      </div>

      <p
        class="text-stone-700 font-[400] dark:text-gray-300 cursor-pointer hover:text-stone-600 dark:hover:text-gray-200 transition-colors"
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
          class="ml-2 cursor-pointer"
        />
      </UDropdownMenu>
    </div>
  </UCard>

  <!-- Edit Modal -->
  <UDrawer v-model:open="isEditMode" overlay :ui="{ width: 'max-w-2xl' }">
    <template #content>
      <div
        class="flex flex-col items-start gap-4 p-6 mx-auto bg-white rounded-lg dark:bg-stone-900 xl:w-1/3 2xl:w-2/5"
      >
        <h3 class="text-lg font-semibold">Edit Your Thought</h3>
        <UTextarea
          v-model="editContent"
          placeholder="Edit your thoughts about this scene..."
          :rows="8"
          size="xl"
          :highlight="false"
          class="w-full text-lg font-medium focus-visible:outline-none"
          :ui="{ base: 'focus-visible:outline-none' }"
        />
        <div class="w-full">
          <p class="mb-2 text-sm text-stone-600 dark:text-stone-400">
            Film Elements (choose up to 2)
          </p>
          <div class="flex flex-wrap gap-2">
            <span
              v-for="element in FILM_ELEMENTS"
              :key="element.value"
              class="px-4 py-1 text-sm rounded-full cursor-pointer"
              :class="[
                editSelectedElements.includes(element.value)
                  ? element.bgClass
                  : 'bg-gray-100 dark:bg-stone-800',
                editSelectedElements.includes(element.value)
                  ? element.fgClass
                  : 'text-gray-800 dark:text-stone-100',
              ]"
              @click="toggleEditElement(element.value)"
            >
              {{ element.label }}
            </span>
          </div>
          <p
            v-if="editSelectedElements.length >= 2"
            class="mt-1 text-xs text-stone-500 dark:text-stone-400"
          >
            Maximum 2 elements selected
          </p>
        </div>
        <div class="flex justify-end w-full gap-4">
          <UButton class="border-[1.5px]" variant="outline" @click="cancelEdit">
            Cancel
          </UButton>
          <UButton
            @click="submitEdit"
            class="cursor-pointer"
            :disabled="editSubmitting || !editContent.trim()"
          >
            <span v-if="editSubmitting" class="flex items-center gap-2">
              <span
                class="w-2 h-2 bg-current rounded-full animate-pulse"
              ></span>
              Updating
            </span>
            <span v-else>Update</span>
          </UButton>
        </div>
      </div>
    </template>
  </UDrawer>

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
          <!-- Prompt Display in Modal -->
          <div
            v-if="promptText"
            class="p-3 mb-4 border-l-4 border-blue-400 rounded-lg bg-stone-50 dark:bg-stone-800"
          >
            <p class="text-sm italic text-stone-600 dark:text-stone-400">
              Responding to: "{{ promptText }}"
            </p>
          </div>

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
import { FILM_ELEMENTS, thoughtPrompts } from "~/utils/constants";
import { useQueryClient } from "@tanstack/vue-query";
import { getPromptText } from "~/utils/functions";

const props = defineProps<{
  thought: Thought;
}>();

const emit = defineEmits<{
  (e: "delete"): void;
  (e: "edit"): void;
  (e: "favorite", thoughtId: string): void;
}>();

const { user } = useAuth();
const { deleteThought, updateThought } = useThoughts();
const { profilePictureUrl } = useUserDetails(props.thought.user_uid);
const queryClient = useQueryClient();
const route = useRoute();
const toast = useToast();

// Modal state
const isModalOpen = ref(false);

// Edit state
const isEditMode = ref(false);
const editContent = ref("");
const editSelectedElements = ref<string[]>([]);
const editSubmitting = ref(false);

const isCurrentUser = computed(() => {
  return user.value && user.value?.id === props.thought.user_uid;
});

const promptText = computed(() => {
  return props.thought.prompt_id
    ? getPromptText(props.thought.prompt_id)
    : null;
});

const menuItems = computed(() => {
  const items = [];

  if (isCurrentUser.value) {
    items.push(
      {
        label: "Edit",
        icon: "i-ph-cursor-text",
        class: "cursor-pointer",
        onSelect: () => startEdit(),
      },
      {
        label: "Delete",
        icon: "i-ph-trash-simple",
        class: "cursor-pointer",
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

// Edit functions
const startEdit = () => {
  editContent.value = props.thought.content;
  editSelectedElements.value = props.thought.film_elements
    ? [...props.thought.film_elements]
    : [];
  isEditMode.value = true;
};

const cancelEdit = () => {
  isEditMode.value = false;
  editContent.value = "";
  editSelectedElements.value = [];
};

const toggleEditElement = (element: string) => {
  if (editSelectedElements.value.includes(element)) {
    editSelectedElements.value = editSelectedElements.value.filter(
      (e) => e !== element
    );
  } else if (editSelectedElements.value.length < 2) {
    editSelectedElements.value.push(element);
  }
};

const submitEdit = async () => {
  if (!editContent.value.trim()) return;

  try {
    editSubmitting.value = true;
    await updateThought(
      props.thought.thought_id,
      editContent.value,
      editSelectedElements.value
    );

    queryClient.invalidateQueries({
      queryKey: ["thoughts", route.params.date],
    });

    isEditMode.value = false;
    editContent.value = "";
    editSelectedElements.value = [];

    toast.add({
      title: "Success",
      description: "Your thought was updated successfully!",
    });
  } catch (error) {
    console.error("Error updating thought:", error);
    toast.add({
      title: "Error",
      description: "Failed to update your thought. Please try again.",
    });
  } finally {
    editSubmitting.value = false;
  }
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
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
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
