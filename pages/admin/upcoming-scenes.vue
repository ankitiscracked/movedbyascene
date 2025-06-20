<template>
  <div class="min-h-screen">
    <div class="px-8 pt-4 mx-auto">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-bold text-stone-900">
          Upcoming Scenes Management
        </h1>
        <UButton trailing-icon="i-ph-plus" @click="showCreateForm = true">
          New Scene
        </UButton>
      </div>

      <div class="flex gap-6 h-[calc(100vh-8rem)] mt-4">
        <AdminUpcomingScenesList
          :scenes="upcomingScenes"
          :scenes-loading="upcomingScenesLoading"
          :selected-scene="selectedScene"
          @scene-select="selectScene"
          @add-scene="showCreateForm = true"
        />

        <UpcomingSceneDetail
          v-if="!showCreateForm"
          :selected-scene="selectedScene"
          @scene-updated="handleSceneUpdated"
        />

        <UpcomingScenesCreateForm
          v-else
          @cancel="showCreateForm = false"
          @scene-created="showCreateForm = false"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Scene } from "~/types";

definePageMeta({
  middleware: "admin",
});

const { $supabase } = useNuxtApp();
const {
  upcomingScenes,
  upcomingScenesLoading,
  createScene: createNewScene,
  isCreatingScene,
} = useUpcomingScenes();
const toast = useToast();

// Component state
const selectedScene = ref<Scene | null>(null);
const showCreateForm = ref(false);

// New scene form
const newSceneForm = ref({
  title: "",
  movie_title: "",
  scene_synopsis: "",
  scene_explanation: "",
  emotions: [] as { name: string; explanation: string }[],
});

// Image upload state
const imageInput = ref<HTMLInputElement>();
const selectedImageFile = ref<File | null>(null);
const isUploadingImage = ref(false);

const selectScene = (scene: Scene) => {
  selectedScene.value = scene;
};

const handleSceneUpdated = () => {
  // Clear selection if scene status changed (will be filtered out of upcoming scenes)
  if (selectedScene.value) {
    // The useUpcomingScenes composable will automatically refetch and update the list
    // If the scene is no longer upcoming, it will be removed from the list
    setTimeout(() => {
      if (
        upcomingScenes.value &&
        !upcomingScenes.value.find(
          (s) => s.scene_id === selectedScene.value?.scene_id
        )
      ) {
        selectedScene.value = null;
      }
    }, 1000);
  }
};

const addEmotion = () => {
  newSceneForm.value.emotions.push({
    name: "",
    explanation: "",
  });
};

const removeEmotion = (index: number) => {
  newSceneForm.value.emotions.splice(index, 1);
};

const handleImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (!file) {
    selectedImageFile.value = null;
    return;
  }

  // Validate file type
  if (!file.type.startsWith("image/")) {
    toast.add({
      title: "Invalid file type",
      description: "Please select an image file",
      color: "error",
    });
    target.value = "";
    selectedImageFile.value = null;
    return;
  }

  // Validate file size (10MB limit)
  const maxSize = 10 * 1024 * 1024; // 10MB in bytes
  if (file.size > maxSize) {
    toast.add({
      title: "File too large",
      description: "Please select an image under 10MB",
      color: "error",
    });
    target.value = "";
    selectedImageFile.value = null;
    return;
  }

  selectedImageFile.value = file;
};

const uploadImageToR2 = async (image: File, filename: string) => {
  try {
    const formData = new FormData();
    formData.append("filename", filename);
    formData.append("image", image);
    const { error } = await $supabase.functions.invoke("scene-image-handler", {
      body: formData,
    });
    if (error) throw error;
  } catch (error) {
    console.error("Error uploading image to R2:", error);
    throw error;
  }
};

const createScene = async () => {
  try {
    const filename = crypto.randomUUID();
    const sceneData = {
      title: newSceneForm.value.title,
      movie_title: newSceneForm.value.movie_title,
      scene_synopsis: newSceneForm.value.scene_synopsis || undefined,
      scene_explanation: newSceneForm.value.scene_explanation || undefined,
      scene_image_file_name: filename,
      emotions: newSceneForm.value.emotions,
    };
    // Create the scene
    await Promise.all([
      createNewScene(sceneData),
      uploadImageToR2(selectedImageFile.value!, filename),
    ]);
    cancelCreateForm();

    toast.add({
      title: "Success",
      description: selectedImageFile.value
        ? "Scene created successfully with image and added to voting pool"
        : "Scene created successfully and added to voting pool",
      color: "success",
    });
  } catch (error) {
    console.error("Error creating scene:", error);
    isUploadingImage.value = false;
    toast.add({
      title: "Error",
      description: "Failed to create scene",
      color: "error",
    });
  }
};

const cancelCreateForm = () => {
  showCreateForm.value = false;
  selectedImageFile.value = null;
  isUploadingImage.value = false;
  if (imageInput.value) {
    imageInput.value.value = "";
  }
  newSceneForm.value = {
    title: "",
    movie_title: "",
    scene_synopsis: "",
    scene_explanation: "",
    emotions: [],
  };
};
</script>
