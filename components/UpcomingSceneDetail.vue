<template>
  <div class="flex flex-col flex-1 h-full">
    <!-- Header -->
    <div v-if="selectedScene" class="flex items-center justify-between">
      <div>
        <h2 class="text-lg font-medium text-stone-900">
          {{ selectedScene.title }}
        </h2>
        <p class="text-sm text-stone-500">{{ selectedScene.movie_title }}</p>
      </div>
      <div class="flex items-center justify-between gap-4">
        <UBadge :color="getStatusColor(selectedScene.status)" variant="soft">
          {{ selectedScene.status || "upcoming" }}
        </UBadge>
        <UButton
          variant="ghost"
          :trailing-icon="isEditing ? 'i-ph-eye' : 'i-ph-pencil'"
          @click="toggleEditMode"
        >
          {{ isEditing ? "View Details" : "Edit Scene" }}
        </UButton>
      </div>
    </div>
    <div v-else class="text-center text-stone-500">
      <UIcon name="i-ph-video-camera" class="mb-2 text-3xl" />
      <p>Select a scene to view details</p>
    </div>

    <!-- Content -->
    <div v-if="selectedScene" class="flex-1 overflow-y-auto mt-4">
      <!-- Edit Mode -->
      <AdminSceneEditor
        v-if="isEditing"
        :selected-scene="selectedScene"
        v-model:edit-form="editForm"
        :is-upcoming-scene="true"
        @scene-updated="handleSceneUpdated"
      />

      <!-- View Mode -->
      <div v-else class="space-y-6">
        <!-- Vote Summary -->
        <div class="p-4 rounded-lg bg-stone-50">
          <h3 class="mb-3 font-medium text-stone-900">Vote Summary</h3>
          <div class="grid grid-cols-3 gap-4">
            <div class="text-center">
              <div class="text-2xl font-bold text-success">
                {{ sceneDetails?.scene.upvote_count || 0 }}
              </div>
              <div class="text-sm text-stone-500">Upvotes</div>
            </div>
            <div class="text-center">
              <div class="text-2xl font-bold text-error">
                {{ sceneDetails?.scene.downvote_count || 0 }}
              </div>
              <div class="text-sm text-stone-500">Downvotes</div>
            </div>
            <div class="text-center">
              <div
                class="text-2xl font-bold"
                :class="
                  (sceneDetails?.scene.vote_count ?? 0) >= 0
                    ? 'text-success'
                    : 'text-error'
                "
              >
                {{ (sceneDetails?.scene.vote_count ?? 0) >= 0 ? "+" : ""
                }}{{ sceneDetails?.scene.vote_count ?? 0 }}
              </div>
              <div class="text-sm text-stone-500">Score</div>
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="space-y-3">
          <h3 class="font-medium text-stone-900">Actions</h3>
          <div class="flex gap-4">
            <UButton
              variant="soft"
              icon="i-ph-star"
              @click="markAsFeatured"
              :loading="isUpdatingStatus"
              :disabled="selectedScene.status === 'featured'"
            >
              Mark as Featured
            </UButton>
            <UButton
              variant="soft"
              icon="i-ph-archive"
              @click="markAsRetired"
              :loading="isUpdatingStatus"
              :disabled="selectedScene.status === 'retired'"
            >
              Retire Scene
            </UButton>
          </div>
        </div>

        <!-- Scene Details -->
        <div class="space-y-4">
          <h3 class="font-medium text-stone-900">Scene Details</h3>

          <div>
            <label class="block mb-1 text-sm font-medium text-stone-700"
              >Synopsis</label
            >
            <p class="p-3 text-sm text-stone-600 rounded bg-stone-50">
              {{ selectedScene.scene_synopsis || "No synopsis provided" }}
            </p>
          </div>

          <div>
            <label class="block mb-1 text-sm font-medium text-stone-700"
              >Explanation</label
            >
            <p class="p-3 text-sm text-stone-600 rounded bg-stone-50">
              {{ selectedScene.scene_explanation || "No explanation provided" }}
            </p>
          </div>
        </div>

        <!-- Voters List -->
        <div
          v-if="sceneDetails?.votes && sceneDetails.votes.length > 0"
          class="space-y-4"
        >
          <h3 class="font-medium text-stone-900">
            Voters ({{ sceneDetails.votes.length }})
          </h3>

          <div class="space-y-2 overflow-y-auto max-h-64">
            <div
              v-for="vote in sceneDetails.votes"
              :key="vote.vote_id"
              class="flex items-center justify-between p-3 rounded bg-stone-50"
            >
              <div class="flex items-center space-x-3">
                <div
                  class="flex items-center justify-center w-8 h-8 bg-stone-300 rounded-full"
                >
                  <span class="text-xs font-medium text-stone-600">
                    {{ vote.user?.full_name?.charAt(0) || "?" }}
                  </span>
                </div>
                <div>
                  <div class="text-sm font-medium text-stone-900">
                    {{ vote.user?.full_name || "Unknown User" }}
                  </div>
                  <div class="text-xs text-stone-500">
                    {{ formatDate(vote.created_at) }}
                  </div>
                </div>
              </div>
              <UBadge
                :color="vote.vote_type === 'upvote' ? 'success' : 'error'"
                variant="soft"
                size="sm"
              >
                <UIcon
                  :name="
                    vote.vote_type === 'upvote'
                      ? 'i-ph-arrow-up'
                      : 'i-ph-arrow-down'
                  "
                  class="mr-1"
                />
                {{ vote.vote_type }}
              </UBadge>
            </div>
          </div>
        </div>

        <div
          v-else-if="sceneDetails?.votes && sceneDetails.votes.length === 0"
          class="text-center text-stone-500"
        >
          <UIcon name="i-ph-users" class="mb-2 text-3xl" />
          <p>No votes yet</p>
          <p class="text-xs">This scene hasn't received any votes</p>
        </div>
      </div>
    </div>

    <!-- Date Picker Modal -->
    <UDrawer v-model:open="showDatePicker">
      <template #content>
        <div class="p-6">
          <h3 class="mb-4 text-lg font-medium text-stone-900">
            Select Featured Date
          </h3>
          <div class="space-y-4">
            <div>
              <label class="block mb-1 text-sm font-medium text-stone-700"
                >Date</label
              >
              <UInput v-model="selectedDate" type="date" :min="today" />
            </div>
            <div class="flex mt-4 space-x-3">
              <UButton
                color="success"
                @click="confirmMarkAsFeatured"
                :loading="isUpdatingStatus"
                class="flex-1"
              >
                Confirm
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                @click="showDatePicker = false"
                class="flex-1"
              >
                Cancel
              </UButton>
            </div>
          </div>
        </div>
      </template>
    </UDrawer>
  </div>
</template>

<script setup lang="ts">
import type { Scene, SceneVote } from "~/types";
import { useQuery } from "@tanstack/vue-query";
import dayjs from "dayjs";

interface Props {
  selectedScene: Scene | null;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  sceneUpdated: [];
}>();

const { fetchSceneWithVotes, updateStatus, isUpdatingStatus } =
  useUpcomingScenes();
const toast = useToast();

// Reactive state
const showDatePicker = ref(false);
const selectedDate = ref(dayjs().format("YYYY-MM-DD"));
const isEditing = ref(false);
const editForm = ref<Partial<Scene>>({});

const today = dayjs().format("YYYY-MM-DD");

// Watch for scene changes to update edit form
watch(
  () => props.selectedScene,
  (newScene) => {
    if (newScene) {
      editForm.value = { ...newScene };
      isEditing.value = false;
    }
  },
  { immediate: true }
);

// Fetch scene details with votes
const { data: sceneDetails, refetch: refetchSceneDetails } = useQuery({
  queryKey: ["sceneWithVotes", () => props.selectedScene?.scene_id],
  queryFn: () => fetchSceneWithVotes(props.selectedScene!.scene_id),
  enabled: () => !!props.selectedScene?.scene_id,
  staleTime: 1000 * 60 * 2, // 2 minutes
});

// Watch for scene changes to refetch data
watch(
  () => props.selectedScene?.scene_id,
  () => {
    if (props.selectedScene?.scene_id) {
      refetchSceneDetails();
    }
  }
);

const getStatusColor = (status: string | undefined) => {
  switch (status) {
    case "featured":
      return "success";
    case "retired":
      return "neutral";
    case "upcoming":
    default:
      return "info";
  }
};

const toggleEditMode = () => {
  isEditing.value = !isEditing.value;
  if (props.selectedScene) {
    editForm.value = { ...props.selectedScene };
  }
};

const handleSceneUpdated = () => {
  isEditing.value = false;
  emit("sceneUpdated");
  refetchSceneDetails();
};

const markAsFeatured = () => {
  showDatePicker.value = true;
};

const confirmMarkAsFeatured = async () => {
  if (!props.selectedScene) return;

  try {
    await updateStatus({
      sceneId: props.selectedScene.scene_id,
      status: "featured",
      dateFeatured: selectedDate.value,
    });

    showDatePicker.value = false;
    emit("sceneUpdated");

    toast.add({
      title: "Success",
      description: `Scene marked as featured for ${dayjs(
        selectedDate.value
      ).format("MMM D, YYYY")}`,
      color: "success",
    });
  } catch (error) {
    console.error("Error marking scene as featured:", error);
    toast.add({
      title: "Error",
      description: "Failed to mark scene as featured",
      color: "error",
    });
  }
};

const markAsRetired = async () => {
  if (!props.selectedScene) return;

  try {
    await updateStatus({
      sceneId: props.selectedScene.scene_id,
      status: "retired",
    });

    emit("sceneUpdated");

    toast.add({
      title: "Success",
      description: "Scene marked as retired",
      color: "success",
    });
  } catch (error) {
    console.error("Error marking scene as retired:", error);
    toast.add({
      title: "Error",
      description: "Failed to mark scene as retired",
      color: "error",
    });
  }
};

const formatDate = (dateString: string) => {
  return dayjs(dateString).format("MMM D, YYYY [at] h:mm A");
};
</script>
