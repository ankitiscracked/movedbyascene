<template>
  <div class="flex-1 overflow-hidden bg-white dark:bg-stone-800">
    <div v-if="selectedScene" class="flex items-center justify-between">
      <h2 class="text-lg font-semibold">Edit Scene</h2>
      <UButton
        v-if="!isUpcomingScene"
        variant="outline"
        color="neutral"
        @click="changeToUpcoming"
        :loading="isChangingStatus"
      >
        Move to Upcoming
      </UButton>
    </div>

    <div v-if="!selectedScene" class="flex items-center justify-center h-full">
      <div class="text-center">
        <UIcon
          name="i-ph-film-strip"
          class="w-12 h-12 mx-auto mb-4 text-gray-400"
        />
        <h3 class="mb-2 text-lg font-medium text-gray-900">
          No scene selected
        </h3>
        <p class="text-gray-500">
          Select a scene from the list to edit its details
        </p>
      </div>
    </div>

    <div v-else class="flex flex-col h-full pt-2">
      <div class="flex-1 overflow-y-auto">
        <div class="">
          <UForm :state="editForm" @submit="saveChanges" class="space-y-6">
            <div class="grid grid-cols-1 gap-6">
              <div v-if="!isUpcomingScene" class="grid grid-cols-2 gap-6">
                <UFormField label="Date Featured" name="date_featured" required>
                  <UInput
                    v-model="editForm.date_featured"
                    type="date"
                    required
                  />
                </UFormField>
              </div>

              <UFormField label="Scene Title" name="title" required>
                <UInput
                  v-model="editForm.title"
                  placeholder="Enter scene title"
                  required
                  class="w-1/2"
                />
              </UFormField>

              <UFormField label="Movie Title" name="movie_title" required>
                <UInput
                  v-model="editForm.movie_title"
                  placeholder="Enter movie title"
                  required
                  class="w-1/2"
                />
              </UFormField>

              <UFormField label="Scene Synopsis" name="scene_synopsis">
                <UTextarea
                  v-model="editForm.scene_synopsis"
                  :rows="4"
                  placeholder="Brief description of the scene"
                  class="w-full"
                />
              </UFormField>

              <UFormField label="Scene Explanation" name="scene_explanation">
                <UTextarea
                  v-model="editForm.scene_explanation"
                  :rows="6"
                  placeholder="Detailed explanation of why this scene is significant"
                  class="w-full"
                />
              </UFormField>

              <div class="flex items-center gap-4">
                <UFormField label="Replace Scene Image" name="scene_image">
                  <input
                    ref="imageInput"
                    type="file"
                    accept="image/*"
                    @change="handleImageChange"
                    class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p class="mt-1 text-sm text-gray-500">
                    Upload a new image for this scene
                  </p>
                </UFormField>
              </div>
              <div class="flex space-x-2 mb-8">
                <UButton
                  variant="outline"
                  @click="resetChanges"
                  :disabled="!hasChanges"
                >
                  Reset
                </UButton>
                <UButton
                  @click="saveChanges"
                  :disabled="!hasChanges || isSaving"
                  :loading="isSaving"
                >
                  Save Changes
                </UButton>
              </div>
            </div>
          </UForm>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";
import { nanoid } from "nanoid";

const IMAGE_BASE_URL =
  "https://9cadae6cf1a3fa582564337a82bb3861.r2.cloudflarestorage.com/scenes";

interface Props {
  selectedScene?: Scene | null;
  editForm: Partial<Scene>;
  isUpcomingScene?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isUpcomingScene: false,
});

const emit = defineEmits<{
  "update:editForm": [form: Partial<Scene>];
  "scene-updated": [];
}>();

const { $supabase } = useNuxtApp();
const toast = useToast();
const imageInput = ref<HTMLInputElement>();
const selectedImage = ref<File | null>(null);
const originalForm = ref<Partial<Scene>>({});
const isSaving = ref(false);
const isChangingStatus = ref(false);

// Watch for selected scene changes to update original form
watch(
  () => props.selectedScene,
  (newScene) => {
    if (newScene) {
      originalForm.value = { ...newScene };
    }
  },
  { immediate: true }
);

// Compute hasChanges based on comparing current form with original
const hasChanges = computed(() => {
  if (!props.selectedScene) return false;
  const current = props.editForm;
  const original = originalForm.value;

  if (current.title !== original.title) return true;
  if (current.movie_title !== original.movie_title) return true;
  if (current.scene_synopsis !== original.scene_synopsis) return true;
  if (current.scene_explanation !== original.scene_explanation) return true;

  // Check if there's a new image selected
  if (selectedImage.value) return true;

  return false;
});

const resetChanges = () => {
  if (props.selectedScene) {
    emit("update:editForm", { ...originalForm.value });
    selectedImage.value = null;
    if (imageInput.value) {
      imageInput.value.value = "";
    }
  }
};

const handleImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    selectedImage.value = target.files[0];
  }
};

const uploadAndProcessImage = async (imageFile: File, publicId: string) => {
  try {
    const formData = new FormData();
    formData.append("filename", publicId);
    formData.append("image", imageFile);
    const { error } = await $supabase.functions.invoke("scene-image-handler", {
      body: formData,
    });
    if (error) throw error;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
};

const saveChanges = async () => {
  if (!props.selectedScene || !hasChanges.value) return;

  try {
    isSaving.value = true;
    const current = props.editForm;
    const original = originalForm.value;
    const updates: Partial<Scene> = {};

    // Check which fields have changed
    if (current.title !== original.title) updates.title = current.title;
    if (current.movie_title !== original.movie_title)
      updates.movie_title = current.movie_title;
    if (current.scene_synopsis !== original.scene_synopsis)
      updates.scene_synopsis = current.scene_synopsis;
    if (current.scene_explanation !== original.scene_explanation)
      updates.scene_explanation = current.scene_explanation;

    // Upload new image if selected
    if (selectedImage.value) {
      const publicId = props.isUpcomingScene
        ? props.selectedScene.scene_public_id || nanoid()
        : current.scene_public_id || nanoid();

      await uploadAndProcessImage(selectedImage.value, publicId);

      // Update public ID in database
      updates.scene_public_id = publicId;
    }

    const { error } = await $supabase
      .from("scenes")
      .update(updates)
      .eq("scene_id", props.selectedScene.scene_id);

    if (error) throw error;

    // Update the original form with new values
    originalForm.value = { ...props.editForm };
    selectedImage.value = null;
    if (imageInput.value) {
      imageInput.value.value = "";
    }

    emit("scene-updated");

    toast.add({
      title: "Success",
      description: "Scene updated successfully!",
      color: "success",
    });
  } catch (error: any) {
    console.error("Error updating scene:", error);
    toast.add({
      title: "Error",
      description: `Error updating scene: ${error.message || "Unknown error"}`,
      color: "error",
    });
  } finally {
    isSaving.value = false;
  }
};

const formatDateTime = (dateString: string) => {
  return new Date(dateString).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = "/placeholder-scene.jpg";
};

const changeToUpcoming = async () => {
  if (!props.selectedScene) return;

  try {
    isChangingStatus.value = true;
    const { error } = await $supabase
      .from("scenes")
      .update({
        date_featured: null,
        status: "upcoming",
      })
      .eq("scene_id", props.selectedScene.scene_id);

    if (error) throw error;

    emit("scene-updated");
    toast.add({
      title: "Success",
      description: "Scene moved to upcoming successfully!",
      color: "success",
    });
  } catch (error: any) {
    console.error("Error changing scene status:", error);
    toast.add({
      title: "Error",
      description: `Error changing scene status: ${
        error.message || "Unknown error"
      }`,
      color: "error",
    });
  } finally {
    isChangingStatus.value = false;
  }
};
</script>
