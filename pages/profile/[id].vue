<template>
  <div class="w-full px-4 py-4 sm:px-4 sm:py-8">
    <div v-if="loading" class="flex justify-center items-center min-h-[50vh]">
      <UIcon name="uil:spinner" class="w-8 h-8 animate-spin" />
    </div>

    <div v-else-if="error" class="text-center text-red-500">
      {{ error }}
    </div>

    <div v-else class="flex flex-col gap-4 mx-auto sm:gap-8">
      <div
        class="w-full max-w-2xl mx-auto rounded-md border-1 border-stone-200"
      >
        <div class="p-4 bg-white rounded-lg dark:bg-gray-800 sm:p-6">
          <div class="flex flex-col items-center mb-6 text-center">
            <ProfilePicture
              :user-id="userId"
              :alt="profileUser?.full_name"
              :is-current-user="isCurrentUser"
              class="mb-4"
            />
            <h2 class="mt-4 text-xl font-bold">{{ profileUser?.full_name }}</h2>
            <p class="text-sm text-gray-500 dark:text-gray-400">
              Member since {{ formatDate(profileUser?.created_at) }}
            </p>
          </div>

          <!-- Film Watching Reason Section -->
          <div v-if="isCurrentUser" class="mt-6">
            <div v-if="!isEditingReason">
              <!-- Accordion-style container -->
              <div class="w-full">
                <!-- Header with edit button -->
                <div
                  @click="startEditingReason"
                  class="flex items-center justify-center gap-3 px-4 py-2 mx-auto transition-colors rounded-full cursor-pointer hover:bg-stone-100 max-w-max"
                >
                  <span
                    class="font-medium text-gray-700 select-none dark:text-gray-300"
                  >
                    Why do you watch films?
                  </span>
                  <UIcon
                    name="i-heroicons-pencil-square"
                    class="w-4 h-4 text-gray-400"
                  />
                </div>

                <!-- Answer content with fixed height and expansion -->
                <div v-if="profileUser?.film_watching_reason" class="mt-2">
                  <div
                    :class="[
                      'px-4 py-2 text-gray-700 dark:text-gray-300 transition-all duration-200',
                      isExpanded ? 'max-h-none' : 'max-h-20 overflow-hidden',
                    ]"
                  >
                    <div class="whitespace-pre-wrap text-stone-700">
                      {{ profileUser.film_watching_reason }}
                    </div>
                  </div>

                  <!-- Expand/Collapse button if text is long -->
                  <div
                    v-if="profileUser.film_watching_reason.length > 100"
                    class="flex items-center justify-center w-full gap-2 px-4 pb-2"
                  >
                    <UButton
                      v-if="!isExpanded"
                      variant="ghost"
                      size="sm"
                      @click="isExpanded = !isExpanded"
                      class="text-sm text-stone-400"
                      trailing-icon="i-ph-caret-down"
                      >Show more</UButton
                    >
                    <UButton
                      v-if="isExpanded"
                      variant="ghost"
                      size="sm"
                      @click="isExpanded = !isExpanded"
                      class="text-sm text-stone-400"
                      trailing-icon="i-ph-caret-up"
                      >Show less</UButton
                    >
                  </div>
                </div>
              </div>
            </div>

            <div v-else class="space-y-3">
              <UTextarea
                v-model="reasonInput"
                placeholder="Why do you watch films?"
                :rows="4"
                autofocus
                class="w-full"
              />
              <div class="flex justify-center gap-2">
                <UButton @click="saveReason" :loading="savingReason"
                  >Save</UButton
                >
                <UButton variant="outline" @click="cancelEditingReason"
                  >Cancel</UButton
                >
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Content Area -->
      <div class="w-full max-w-6xl mx-auto">
        <!-- Tabs using Nuxt UI UTab -->
        <UTabs :items="tabItems" variant="link" :ui="{ trigger: 'grow' }">
          <!-- Tab Content -->
          <template #thoughts="{ item }">
            <div
              v-if="userThoughts && userThoughts.length > 0"
              class="grid grid-cols-1 gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <template v-for="thought in userThoughts" :key="thought.id">
                <TextThoughtCard v-if="thought.content" :thought="thought" />
                <VoiceThoughtCard
                  v-else-if="thought.audio_url"
                  :thought="thought"
                />
              </template>
            </div>
            <div v-else class="py-12 text-center text-gray-500">
              {{ isCurrentUser ? "You haven't" : "This user hasn't" }} shared
              any thoughts yet.
            </div>
          </template>

          <!-- Favorites Tab -->
          <template #favorites="{ item }">
            <div
              v-if="favoriteThoughts && favoriteThoughts.length > 0"
              class="grid grid-cols-1 gap-4 mt-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            >
              <template v-for="thought in favoriteThoughts" :key="thought.id">
                <TextThoughtCard v-if="thought.content" :thought="thought" />
                <VoiceThoughtCard
                  v-else-if="thought.audio_url"
                  :thought="thought"
                />
              </template>
            </div>
            <div v-else class="py-12 text-center text-gray-500">
              No favorite thoughts yet.
            </div>
          </template>
        </UTabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useRoute } from "vue-router";
import { useDateFormat } from "@vueuse/core";
import { useAuth } from "~/composables/useAuth";
import { useThoughts } from "~/composables/useThoughts";
import type { User, Thought } from "~/types";
import { useQuery, useQueryClient } from "@tanstack/vue-query";

const route = useRoute();
const userId = computed(() => route.params.id as string);

const { fetchUserThoughts, fetchUserFavorites } = useThoughts();
const { updateUserProfile } = useAuth();
const { user } = useAuth();
const queryClient = useQueryClient();

const error = ref<string | null>(null);

// Film watching reason functionality
const isEditingReason = ref(false);
const reasonInput = ref("");
const savingReason = ref(false);
const isExpanded = ref(false);

// Fetch profile user data
const { data: profileUser, isLoading: loadingProfileUser } = useQuery({
  queryKey: ["profileUser", userId],
  queryFn: async () => {
    const { $supabase } = useNuxtApp();
    const { data, error } = await $supabase
      .from("users")
      .select("*")
      .eq("auth_uid", userId.value)
      .single();

    if (error) throw error;
    return data;
  },
  enabled: !!userId.value,
});

const { data: userThoughts, isLoading: loadingUserThoughts } = useQuery({
  queryKey: ["userThoughts", userId],
  queryFn: async () => await fetchUserThoughts(userId.value),
  enabled: !!userId.value,
});

const { data: favoriteThoughts, isLoading: loadingUserFavorites } = useQuery({
  queryKey: ["userFavorites", userId],
  queryFn: async () => await fetchUserFavorites(userId.value),
  enabled: !!userId.value,
});

const loading = computed(() => {
  return (
    loadingUserThoughts.value ||
    loadingUserFavorites.value ||
    loadingProfileUser.value
  );
});

const isCurrentUser = computed(() => {
  return user.value?.id === userId.value;
});

const tabItems = [
  {
    name: "thoughts",
    label: "Thoughts",
    icon: "i-heroicons-chat-bubble-bottom",
    slot: "thoughts",
  },
  {
    name: "favorites",
    label: "Favorites",
    icon: "i-heroicons-star",
    slot: "favorites",
  },
];

const formatDate = (dateString?: string) => {
  if (!dateString) return "N/A";
  return useDateFormat(new Date(dateString), "MMMM D, YYYY").value;
};

// Film watching reason methods
const startEditingReason = () => {
  reasonInput.value = profileUser.value?.film_watching_reason || "";
  isEditingReason.value = true;
};

const cancelEditingReason = () => {
  isEditingReason.value = false;
  reasonInput.value = "";
};

const saveReason = async () => {
  if (!profileUser.value) return;

  savingReason.value = true;
  try {
    await updateUserProfile({
      film_watching_reason: reasonInput.value.trim(),
    });

    // Invalidate and refetch the profile user data
    await queryClient.invalidateQueries({
      queryKey: ["profileUser", userId.value],
    });

    isEditingReason.value = false;
  } catch (error) {
    console.error("Error saving film watching reason:", error);
  } finally {
    savingReason.value = false;
  }
};
</script>
