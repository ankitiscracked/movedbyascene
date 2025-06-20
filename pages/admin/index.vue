<template>
  <div class="min-h-screen py-8">
    <div class="max-w-2xl mx-auto px-4">
      <h1 class="text-xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <!-- Admin Navigation -->
      <div class="bg-white shadow rounded-lg p-6 mb-8">
        <h2 class="text-xl font-semibold text-gray-900 mb-4">Navigation</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <NuxtLink
            to="/admin/scenes"
            class="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <UIcon name="i-ph-film-strip" class="text-2xl text-blue-600" />
            <div>
              <h3 class="font-medium text-gray-900">Manage Featured Scenes</h3>
              <p class="text-sm text-gray-500">
                View and manage currently featured scenes
              </p>
            </div>
          </NuxtLink>

          <NuxtLink
            to="/admin/upcoming-scenes"
            class="flex items-center gap-3 p-4 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <UIcon name="i-ph-calendar-check" class="text-2xl text-blue-600" />
            <div>
              <h3 class="font-medium text-gray-900">Manage Upcoming Scenes</h3>
              <p class="text-sm text-gray-500">
                Review and manage scene suggestions
              </p>
            </div>
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: "admin",
});

const { $supabase } = useNuxtApp();

const form = ref({
  date_featured: "",
  title: "",
  movie_title: "",
  scene_synopsis: "",
  scene_explanation: "",
});

const selectedImage = ref<File | null>(null);
const imageInput = ref<HTMLInputElement>();
const isLoading = ref(false);
const message = ref("");
const messageType = ref<"success" | "error">("success");

const messageClass = computed(() => ({
  "bg-green-50 text-green-800 border border-green-200":
    messageType.value === "success",
  "bg-red-50 text-red-800 border border-red-200": messageType.value === "error",
}));

const handleImageChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files[0]) {
    selectedImage.value = target.files[0];
  }
};

const { createScene } = useScenes();

const uploadAndProcessImage = async (imageFile: File, dateFeatured: string) => {
  const formData = new FormData();
  formData.append("image", imageFile);
  formData.append("filename", dateFeatured);

  const response = await fetch("/api/process-scene-image", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`Image upload failed: ${errorData}`);
  }

  return response.json();
};

const handleSubmit = async () => {
  if (!selectedImage.value) {
    showMessage("Please select an image", "error");
    return;
  }

  isLoading.value = true;
  message.value = "";

  try {
    // Create scene entry first
    const sceneData = await createScene(form.value);

    // Upload and process image
    await uploadAndProcessImage(selectedImage.value, form.value.date_featured);

    showMessage("Scene created successfully!", "success");
    resetForm();
  } catch (error) {
    console.error("Error creating scene:", error);
    showMessage(`Error: ${error.message}`, "error");
  } finally {
    isLoading.value = false;
  }
};

const showMessage = (msg: string, type: "success" | "error") => {
  message.value = msg;
  messageType.value = type;
  setTimeout(() => {
    message.value = "";
  }, 5000);
};

const resetForm = () => {
  form.value = {
    date_featured: "",
    title: "",
    movie_title: "",
    scene_synopsis: "",
    scene_explanation: "",
  };
  selectedImage.value = null;
  if (imageInput.value) {
    imageInput.value.value = "";
  }
  message.value = "";
};
</script>
