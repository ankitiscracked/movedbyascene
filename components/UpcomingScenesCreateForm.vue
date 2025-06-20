<template>
  <div class="flex flex-col flex-1 h-full p-4">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h2 class="text-lg font-medium text-stone-900">Add New Upcoming Scene</h2>
    </div>

    <!-- Form Content -->
    <div class="flex-1 overflow-y-auto mt-4">
      <UForm
        ref="formRef"
        :state="state"
        :schema="formSchema"
        @submit.prevent="createScene"
        class="space-y-4"
      >
        <UFormField label="Title" name="title">
          <UInput
            v-model="state.title"
            placeholder="Scene title"
            required
            class="w-1/2"
          />
        </UFormField>

        <UFormField label="Movie Title" name="movie_title">
          <UInput
            v-model="state.movie_title"
            placeholder="Movie title"
            required
            class="w-1/2"
          />
        </UFormField>

        <UFormField label="Synopsis" name="scene_synopsis">
          <UTextarea
            v-model="state.scene_synopsis"
            placeholder="Brief description of the scene"
            :rows="3"
            class="w-[90%]"
          />
        </UFormField>

        <UFormField label="Explanation" name="scene_explanation">
          <UTextarea
            v-model="state.scene_explanation"
            placeholder="Why this scene is significant"
            :rows="3"
            class="w-[90%]"
          />
        </UFormField>

        <UFormField label="Scene Image" name="scene_image">
          <input
            @change="handleImageSelect"
            ref="imageInput"
            type="file"
            accept="image/jpeg"
            class="block w-1/2 text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />

          <div v-if="selectedImageFile" class="mt-2">
            <p class="text-sm text-green-600">
              Selected: {{ selectedImageFile.name }}
            </p>
          </div>
        </UFormField>

        <div class="flex pt-4 space-x-3 max-w-max">
          <UButton type="submit" :loading="isCreatingScene" class="flex-1">
            {{ isCreatingScene ? "Creating Scene..." : "Create Scene" }}
          </UButton>
          <UButton
            type="button"
            color="neutral"
            variant="outline"
            @click="$emit('cancel')"
          >
            Cancel
          </UButton>
        </div>
      </UForm>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui";
import { nanoid } from "nanoid";
import { z } from "zod/v4";

const { $supabase } = useNuxtApp();
const { createScene: createNewScene } = useUpcomingScenes();
const toast = useToast();
const formRef = useTemplateRef("formRef");

const emit = defineEmits<{
  (e: "cancel"): void;
  (e: "scene-created"): void;
}>();

const formSchema = z.object({
  title: z.string().min(1),
  movie_title: z.string().min(1),
  scene_synopsis: z.string().min(1),
  scene_explanation: z.string().optional(),
});

type FormSchema = z.output<typeof formSchema>;

// Form state
const state = ref<FormSchema>({
  title: "",
  movie_title: "",
  scene_synopsis: "",
  scene_explanation: "",
});

// Image upload state
const imageInput = ref<HTMLInputElement>();
const selectedImageFile = ref<File | null>(null);
const isCreatingScene = ref(false);

const handleImageSelect = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (!file) {
    formRef.value?.setErrors([
      {
        name: "scene_image",
        message: "Please select an image file",
      },
    ]);
    return;
  }

  // Validate file type
  if (!file.type.startsWith("image/")) {
    formRef.value?.setErrors([
      {
        name: "scene_image",
        message: "Invalid file type",
      },
    ]);
    return;
  }

  // Validate file size (10MB limit)
  const maxSize = 1 * 1024 * 1024; // 1MB in bytes
  if (file.size > maxSize) {
    formRef.value?.setErrors([
      {
        name: "scene_image",
        message: "File too large. Please select an image under 10MB.",
      },
    ]);
    return;
  }

  formRef.value?.setErrors([]);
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

const createScene = async (event: FormSubmitEvent<FormSchema>) => {
  try {
    isCreatingScene.value = true;
    const publicId = nanoid(16);
    const sceneData = {
      title: state.value.title,
      movie_title: state.value.movie_title,
      scene_synopsis: state.value.scene_synopsis,
      scene_explanation: state.value.scene_explanation,
      scene_public_id: publicId,
    };
    // Create the scene
    await Promise.all([
      createNewScene(sceneData),
      uploadImageToR2(selectedImageFile.value!, publicId),
    ]);

    toast.add({
      title: "Success",
      description: selectedImageFile.value
        ? "Scene created successfully with image and added to voting pool"
        : "Scene created successfully and added to voting pool",
    });
  } catch (error) {
    console.error("Error creating scene:", error);
    toast.add({
      title: "Error",
      description: "Failed to create scene",
    });
  } finally {
    isCreatingScene.value = false;
  }
};
</script>
