<!-- components/Feed.vue -->
<template>
  <div class="px-6 lg:px-8 max-sm:mb-8 lg:w-[90%] mx-auto">
    <div class="flex justify-between items-center">
      <div class="text-lg font-semibold flex items-center gap-2">
        <span v-if="viewMode === 'infinite'">Timeline</span>
        <span v-else class="w-56 inline-block">
          <span class="text-stone-500 text-sm">on</span>
          {{ formatDate(selectedDate) }}
        </span>
        <div v-if="viewMode === 'date'">
          <div class="flex justify-between items-center">
            <div class="flex items-center justify-end gap-2">
              <div class="flex items-center gap-2">
                <UTooltip text="Go back a day">
                  <UButton
                    icon="i-heroicons-chevron-left"
                    variant="ghost"
                    :disabled="isPreviousDayDisabled"
                    @click="selectPreviousDay"
                    class="rounded-lg cursor-pointer"
                    :ui="{
                      base: 'w-8 h-8 centered',
                    }"
                  />
                </UTooltip>
                <UPopover>
                  <UButton
                    icon="i-ph-calendar-dots"
                    variant="ghost"
                    class="flex justify-end p-0 rounded-lg cursor-pointer"
                    :ui="{
                      base: 'w-8 h-8 centered',
                    }"
                  />
                  <template #content>
                    <UCalendar v-model="modelValue" class="p-2" />
                  </template>
                </UPopover>
                <UTooltip text="Go forward a day">
                  <UButton
                    icon="i-heroicons-chevron-right"
                    variant="ghost"
                    :disabled="isNextDayDisabled"
                    @click="selectNextDay"
                    class="rounded-lg cursor-pointer"
                    :ui="{
                      base: 'w-8 h-8 centered',
                    }"
                  />
                </UTooltip>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- View mode selector -->
      <div class="flex items-center justify-end gap-2">
        <UTooltip text="See how the community is reacting to scenes">
          <UButton
            :variant="viewMode === 'infinite' ? 'soft' : 'ghost'"
            icon="i-ph-list-bullets"
            @click="viewMode = 'infinite'"
            class="rounded-lg cursor-pointer"
            :ui="{
              base: 'w-8 h-8 centered',
            }"
          >
          </UButton>
        </UTooltip>
        <UTooltip text="See reactions on a specific day">
          <UButton
            :variant="viewMode === 'date' ? 'soft' : 'ghost'"
            icon="i-ph-calendar"
            @click="viewMode = 'date'"
            class="rounded-lg cursor-pointer"
            :ui="{
              base: 'w-8 h-8 centered',
            }"
          >
          </UButton>
        </UTooltip>
      </div>
    </div>

    <!-- Feed content -->
    <div class="mt-2">
      <div v-if="isLoading" class="max-w-2xl mx-auto divide-y divide-stone-200">
        <div v-for="i in 3" :key="i" class="p-4">
          <!-- Skeleton header with user info -->
          <div class="flex items-start gap-4">
            <div class="w-10 h-10 rounded-full bg-stone-200 animate-pulse" />
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2">
                <div class="h-4 w-24 bg-stone-200 rounded animate-pulse" />
                <span class="text-stone-200">•</span>
                <div class="h-4 w-16 bg-stone-200 rounded animate-pulse" />
              </div>

              <!-- Skeleton scene info -->
              <div class="mt-1">
                <div class="h-4 w-72 bg-stone-200 rounded animate-pulse" />
              </div>

              <!-- Skeleton content -->
              <div class="mt-3 space-y-3">
                <div class="h-20 bg-stone-100 rounded-lg animate-pulse" />
                <div class="flex items-center gap-2 mt-2">
                  <div class="h-6 w-24 bg-stone-200 rounded animate-pulse" />
                  <div class="h-6 w-16 bg-stone-200 rounded animate-pulse" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="error" class="text-center py-8 text-red-500">
        {{ error.message }}
      </div>

      <div
        v-else-if="!feedItems?.length"
        class="text-center py-8 text-stone-500 flex flex-col items-center justify-center gap-2 h-[calc(100vh-320px)]"
      >
        <UIcon name="i-ph-cactus" class="w-10 h-10" />
        {{
          viewMode === "date"
            ? "Hmmm... there does not seem to be any activity. Maybe not so filmy day."
            : "No activity found"
        }}
      </div>

      <div
        v-else-if="feedItems.length > 0"
        class="max-w-2xl mx-auto divide-y divide-stone-200"
      >
        <div v-for="action in feedItems" :key="action.id" class="py-3">
          <!-- Action header with user info -->
          <div class="flex items-start gap-3">
            <UserInfoPopover :user="action.user" anchor="avatar" />
            <div class="flex-1 min-w-0 space-y-2">
              <div class="flex justify-between items-start">
                <div>
                  <div class="flex items-center gap-2">
                    <UserInfoPopover :user="action.user" anchor="name" />
                    <span class="text-stone-500">•</span>
                    <span class="text-sm text-stone-500">
                      {{ formatTime(action.created_at) }}
                    </span>
                  </div>

                  <!-- Scene info -->
                  <div class="text-stone-600">
                    <template v-if="action.type === 'thought'">
                      commented on
                    </template>
                    <template v-else-if="action.type === 'reaction'">
                      reacted to
                    </template>
                    <template v-else-if="action.type === 'question'">
                      asked about
                    </template>
                    <template v-else-if="action.type === 'answer'">
                      answered a question about
                    </template>
                    <span class="text-stone-600">the scene</span>

                    <span
                      class="text-stone-600 font-[500] ml-1 cursor-pointer hover:text-stone-700"
                    >
                      {{ action.scene.title }}
                    </span>
                  </div>
                </div>
                <div class="w-28">
                  <UPopover
                    mode="hover"
                    :open-delay="200"
                    :close-delay="200"
                    :content="{ side: 'right' }"
                  >
                    <NuxtLink :to="`/scenes/${action.scene.scene_public_id}`">
                      <img
                        :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${action.scene.scene_public_id}.jpg`"
                        :alt="action.scene.title"
                        class="w-full object-cover rounded-lg"
                      />
                    </NuxtLink>
                    <template #content>
                      <div class="p-2 max-w-lg">
                        <img
                          v-if="action.scene.scene_public_id"
                          :src="`${SCENE_IMAGE_BUCKET_BASE_URL}/${action.scene.scene_public_id}.jpg`"
                          :alt="action.scene.title"
                          class="w-full h-48 object-cover rounded-lg"
                        />
                        <div class="font-medium text-lg mt-2">
                          {{ action.scene.title }}
                        </div>
                        <div class="text-sm text-stone-500 mb-2">
                          from {{ action.scene.movie_title }}
                        </div>
                        <div
                          v-if="action.scene.scene_synopsis"
                          class="text-sm text-stone-600"
                        >
                          {{ action.scene.scene_synopsis }}
                        </div>
                        <button
                          @click="
                            navigateTo(
                              `/scenes/${action.scene.scene_public_id}`
                            )
                          "
                          class="border border-stone-200 rounded-md px-2 py-0.5 mt-2 cursor-pointer text-stone-600 text-sm"
                        >
                          Go to scene
                          <UIcon name="i-ph-arrow-square-out" />
                        </button>
                      </div>
                    </template>
                  </UPopover>
                </div>
              </div>
              <!-- Action specific content -->
              <div class="">
                <ThoughtAction
                  v-if="action.type === 'thought'"
                  :action="action"
                />
                <ReactionAction
                  v-else-if="action.type === 'reaction'"
                  :action="action"
                />
                <QuestionAction
                  v-else-if="action.type === 'question'"
                  :action="action"
                />
                <AnswerAction
                  v-else-if="action.type === 'answer'"
                  :action="action"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Infinite scroll trigger -->
        <div
          v-if="viewMode === 'infinite' && hasNextPage"
          ref="loadMoreTrigger"
          class="h-10 mt-4"
        >
          <div
            v-if="isFetchingNextPage"
            class="flex justify-center items-center gap-2"
          >
            <span class="text-stone-500">Loading more thoughts...</span>
            <PulsatingDot />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "#imports";
import { getLocalTimeZone, today as todayDate } from "@internationalized/date";
import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/vue-query";
import { useIntersectionObserver } from "@vueuse/core";
import dayjs from "dayjs";
import type { FeedItem } from "~/types";
import type { PaginatedResponse } from "~/useCommunityFeed";
import { useCommunityFeed } from "~/useCommunityFeed";
import AnswerAction from "./feed/AnswerAction.vue";
import QuestionAction from "./feed/QuestionAction.vue";
import ReactionAction from "./feed/ReactionAction.vue";
import ThoughtAction from "./feed/ThoughtAction.vue";

const queryClient = useQueryClient();
const props = defineProps<{
  initialDate?: string;
}>();

const { fetchFeedBetweenDates, fetchFeedWithPagination } = useCommunityFeed();

// View mode state
const viewMode = ref<"infinite" | "date">("infinite");

// Date management (for date view)
const selectedDate = ref(
  props.initialDate || new Date().toISOString().split("T")[0]
);
const today = new Date().toISOString().split("T")[0];

const modelValue = shallowRef(todayDate(getLocalTimeZone()));

watch(modelValue, (newDate) => {
  selectedDate.value = newDate.toString();
});

const isPreviousDayDisabled = computed(() => {
  const date = new Date(selectedDate.value);
  date.setDate(date.getDate() - 1);
  return date < new Date("2024-01-01"); // Or your app's start date
});

const isNextDayDisabled = computed(() => {
  return selectedDate.value >= today;
});

const selectPreviousDay = () => {
  const date = new Date(selectedDate.value);
  date.setDate(date.getDate() - 1);
  selectedDate.value = date.toISOString().split("T")[0];
};

const selectNextDay = () => {
  const date = new Date(selectedDate.value);
  date.setDate(date.getDate() + 1);
  selectedDate.value = date.toISOString().split("T")[0];
};

// Infinite scroll setup
const loadMoreTrigger = ref<HTMLElement | null>(null);
const { stop } = useIntersectionObserver(
  loadMoreTrigger,
  ([{ isIntersecting }]) => {
    if (isIntersecting && viewMode.value === "infinite" && hasNextPage.value) {
      fetchNextPage();
    }
  }
);

interface PageParam {
  cursor?: string;
}

// Infinite feed query
const {
  data: infiniteData,
  fetchNextPage,
  hasNextPage,
  isFetchingNextPage,
  isLoading: isInfiniteLoading,
  error: infiniteError,
} = useInfiniteQuery<
  PaginatedResponse,
  Error,
  PaginatedResponse,
  string[],
  PageParam
>({
  queryKey: ["feed", "infinite"],
  queryFn: async ({ pageParam }) =>
    fetchFeedWithPagination({
      cursor: pageParam?.cursor,
      limit: 20,
    }),
  getNextPageParam: (lastPage) =>
    lastPage.hasMore ? { cursor: lastPage.nextCursor } : undefined,
  initialPageParam: { cursor: undefined },
});

// Date-based feed query
const {
  data: dateFeedData,
  isLoading: isDateLoading,
  error: dateError,
} = useQuery({
  queryKey: ["feed", "date", selectedDate],
  queryFn: () => {
    const startDate = dayjs(selectedDate.value).startOf("day").toDate();
    const endDate = dayjs(selectedDate.value).endOf("day").toDate();
    return fetchFeedBetweenDates(startDate, endDate);
  },
  enabled: () => viewMode.value === "date",
});

interface PaginatedFeedResponse {
  items: FeedItem[];
  hasMore: boolean;
  nextCursor?: string;
}

// Computed properties for current view
const feedItems = computed<FeedItem[]>(() => {
  if (viewMode.value === "infinite") {
    return (
      (
        infiniteData.value as { pages: PaginatedFeedResponse[] } | undefined
      )?.pages?.flatMap((page) => page.items) ?? []
    );
  }
  return dateFeedData.value ?? [];
});

const isLoading = computed(() =>
  viewMode.value === "infinite" ? isInfiniteLoading.value : isDateLoading.value
);

const error = computed(() =>
  viewMode.value === "infinite" ? infiniteError.value : dateError.value
);

// Watch for view mode changes
watch(viewMode, (newMode) => {
  if (newMode === "date") {
    // Reset infinite scroll when switching to date view
    queryClient.resetQueries({ queryKey: ["feed", "infinite"] });
  }
});

// Format helpers
const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
};

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
  });
};

// Helper function for reaction icons
const getReactionIcon = (reactionType: string) => {
  const icons: Record<string, string> = {
    like: "i-ph-heart-fill",
    love: "i-ph-heart-fill",
    laugh: "i-ph-face-smile-fill",
    wow: "i-ph-face-surprise-fill",
    sad: "i-ph-face-sad-fill",
    angry: "i-ph-face-angry-fill",
  };
  return icons[reactionType.toLowerCase()] || "i-ph-hand-thumbs-up-fill";
};

const toast = useToast();

// Navigation and sharing functions
const navigateToScene = (
  sceneId: string,
  type: "thought" | "question" | "answer" | "reaction",
  id: string
) => {
  const scene = feedItems.value.find(
    (item) => item.scene.date_featured === sceneId
  )?.scene;
  if (!scene) {
    toast.add({
      title: "Error",
      description: "Could not find scene information",
      color: "error",
    });
    return;
  }
  const hash = `#${type}-id-${id}`;
  navigateTo(`/scenes/${scene.date_featured}${hash}`);
};

const shareThought = async (
  sceneId: string,
  type: "thought" | "question" | "answer" | "reaction",
  id: string
) => {
  const scene = feedItems.value.find(
    (item) => item.scene.date_featured === sceneId
  )?.scene;
  if (!scene) {
    toast.add({
      title: "Error",
      description: "Could not find scene information",
      color: "error",
    });
    return;
  }
  const url = `${window.location.origin}/scenes/${scene.date_featured}#${type}-id-${id}`;
  try {
    await navigator.clipboard.writeText(url);
    toast.add({
      title: "Link copied!",
      description: "The link has been copied to your clipboard",
      color: "success",
    });
  } catch (error) {
    console.error("Error copying to clipboard:", error);
    toast.add({
      title: "Error",
      description: "Failed to copy the link to clipboard",
      color: "error",
    });
  }
};
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
