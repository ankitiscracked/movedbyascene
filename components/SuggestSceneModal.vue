<template>
  <UModal v-model:open="showSuggestDrawer" side="right">
    <template #content>
      <div class="flex flex-col p-6">
        <div class="flex items-center justify-between mb-6">
          <h2 class="text-xl font-bold text-stone-900 dark:text-stone-100">
            Suggest a Scene
          </h2>
          <UButton
            @click="showSuggestDrawer = false"
            icon="i-ph-x-bold"
            variant="ghost"
            size="sm"
            class="cursor-pointer"
            :ui="{
              base: 'w-8 h-8 centered',
            }"
          />
        </div>

        <form @submit.prevent="handleSuggestSubmit" class="space-y-4">
          <div class="relative">
            <UFormField label="Film Name" name="filmName" required>
              <UInput
                v-model="suggestForm.filmName"
                placeholder="Search for a film..."
                :disabled="isSubmittingRequest"
                class="w-full"
                @input="handleFilmSearch"
              />
            </UFormField>
            <div class="w-full absolute bg-white z-10 rounded-lg mt-4 max-h-96">
              <div
                class="h-full border border-stone-200 rounded-lg"
                v-if="showPopover"
              >
                <div
                  v-if="isSearchingFilms"
                  class="h-96 p-4 text-center text-gray-500 flex items-center justify-center"
                >
                  <UIcon
                    name="i-heroicons-arrow-path"
                    class="animate-spin mr-2"
                  />
                  Searching...
                </div>
                <div
                  v-else-if="
                    filmSearchResults.length === 0 && suggestForm.filmName
                  "
                  class="h-96 p-4 text-center text-gray-500 flex items-center justify-center"
                >
                  <UIcon name="i-heroicons-film" class="mr-2" />
                  No films found
                </div>
                <div
                  v-else-if="filmSearchResults.length > 0"
                  class="overflow-y-auto max-h-96"
                >
                  <button
                    v-for="film in filmSearchResults"
                    :key="film.id"
                    class="w-full p-3 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-3 text-left"
                    @click="handleFilmSelect(film)"
                  >
                    <img
                      v-if="film.posterPath"
                      :src="film.posterPath"
                      :alt="film.title"
                      class="w-12 h-18 object-cover rounded"
                    />
                    <div class="flex-1 min-w-0">
                      <div class="font-medium truncate">{{ film.title }}</div>
                      <div class="text-sm text-gray-500 dark:text-gray-400">
                        {{ new Date(film.releaseDate).getFullYear() }}
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <UFormField
            label="Scene Description"
            name="sceneDescription"
            required
          >
            <UTextarea
              v-model="suggestForm.sceneDescription"
              placeholder="Briefly describe the scene in a couple of lines..."
              :rows="4"
              :disabled="isSubmittingRequest"
              class="w-full"
            />
          </UFormField>

          <div class="flex gap-3 pt-4">
            <UButton
              type="submit"
              :loading="isSubmittingRequest"
              :disabled="!isFormValid"
            >
              Submit
            </UButton>
            <UButton
              @click="showSuggestDrawer = false"
              variant="outline"
              :disabled="isSubmittingRequest"
            >
              Cancel
            </UButton>
          </div>
        </form>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useDebounceFn } from "@vueuse/core";
const { submitSceneRequest, isSubmittingRequest } = useSceneRequests();
const showSuggestDrawer = defineModel<boolean>("open");
const { user } = useUser();

interface FilmSearchResult {
  id: number;
  title: string;
  releaseDate: string;
  posterPath: string | null;
}

interface SceneRequest {
  filmName: string;
  sceneDescription: string;
  filmId: number;
}

const suggestForm = ref({
  filmName: "",
  sceneDescription: "",
  selectedFilmId: null as number | null,
});

const isSearchingFilms = ref(false);
const filmSearchResults = ref<FilmSearchResult[] | null>([]);

const showPopover = computed(() => {
  return (
    isSearchingFilms.value ||
    (filmSearchResults.value && filmSearchResults.value.length > 0) ||
    (suggestForm.value.filmName.trim() !== "" &&
      filmSearchResults.value &&
      filmSearchResults.value.length === 0)
  );
});

const handleFilmSearch = useDebounceFn(async (event: Event) => {
  const query = (event.target as HTMLInputElement).value.trim();

  if (!query) {
    filmSearchResults.value = [];
    return;
  }

  isSearchingFilms.value = true;
  try {
    const { data } = await useFetch<{ results: FilmSearchResult[] }>(
      "/api/tmdb/search",
      {
        query: { q: query },
      }
    );
    filmSearchResults.value = data.value?.results || [];
  } catch (error) {
    console.error("Error searching films:", error);
    const toast = useToast();
    toast.add({
      title: "Error",
      description: "Failed to search films. Please try again.",
      icon: "i-heroicons-exclamation-triangle",
      color: "error",
    });
  } finally {
    isSearchingFilms.value = false;
  }
}, 300);

const handleFilmSelect = (film: FilmSearchResult) => {
  suggestForm.value.filmName = film.title;
  suggestForm.value.selectedFilmId = film.id;

  isSearchingFilms.value = false;
  filmSearchResults.value = null;
};

const isFormValid = computed(() => {
  return (
    suggestForm.value.filmName.trim() !== "" &&
    suggestForm.value.sceneDescription.trim() !== "" &&
    suggestForm.value.selectedFilmId !== null
  );
});

const handleSuggestSubmit = async () => {
  if (!user) {
    await navigateTo("/auth");
    return;
  }

  if (!isFormValid.value) {
    return;
  }

  try {
    submitSceneRequest({
      filmName: suggestForm.value.filmName.trim(),
      sceneDescription: suggestForm.value.sceneDescription.trim(),
      filmId: suggestForm.value.selectedFilmId!,
    } as SceneRequest);

    // Reset form and close drawer
    suggestForm.value = {
      filmName: "",
      sceneDescription: "",
      selectedFilmId: null,
    };
    showSuggestDrawer.value = false;
  } catch (error) {
    console.error("Error submitting suggestion:", error);
    const toast = useToast();
    toast.add({
      title: "Error",
      description: "Failed to submit your suggestion. Please try again.",
      icon: "i-heroicons-exclamation-triangle",
      color: "error",
    });
  }
};
</script>
