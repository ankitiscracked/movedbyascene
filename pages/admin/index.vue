<template>
  <div class="min-h-screen bg-gray-50 py-8">
    <div class="max-w-2xl mx-auto px-4">
      <h1 class="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>
      
      <div class="bg-white shadow rounded-lg p-6">
        <h2 class="text-xl font-semibold text-gray-900 mb-6">Add New Scene</h2>
        
        <form @submit.prevent="handleSubmit" class="space-y-6">
          <div>
            <label for="date_featured" class="block text-sm font-medium text-gray-700">
              Date Featured *
            </label>
            <input
              v-model="form.date_featured"
              type="date"
              id="date_featured"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          
          <div>
            <label for="title" class="block text-sm font-medium text-gray-700">
              Scene Title *
            </label>
            <input
              v-model="form.title"
              type="text"
              id="title"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter scene title"
            />
          </div>
          
          <div>
            <label for="movie_title" class="block text-sm font-medium text-gray-700">
              Movie Title *
            </label>
            <input
              v-model="form.movie_title"
              type="text"
              id="movie_title"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter movie title"
            />
          </div>
          
          <div>
            <label for="scene_synopsis" class="block text-sm font-medium text-gray-700">
              Scene Synopsis
            </label>
            <textarea
              v-model="form.scene_synopsis"
              id="scene_synopsis"
              rows="3"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Brief description of the scene"
            />
          </div>
          
          <div>
            <label for="scene_explanation" class="block text-sm font-medium text-gray-700">
              Scene Explanation
            </label>
            <textarea
              v-model="form.scene_explanation"
              id="scene_explanation"
              rows="4"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              placeholder="Detailed explanation of why this scene is significant"
            />
          </div>
          
          <div>
            <label for="image" class="block text-sm font-medium text-gray-700">
              Scene Image *
            </label>
            <input
              ref="imageInput"
              type="file"
              id="image"
              accept="image/*"
              required
              @change="handleImageChange"
              class="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
            <p class="mt-1 text-sm text-gray-500">Upload an image for this scene</p>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button
              type="button"
              @click="resetForm"
              class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Reset
            </button>
            <button
              type="submit"
              :disabled="isLoading"
              class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {{ isLoading ? 'Creating...' : 'Create Scene' }}
            </button>
          </div>
        </form>
        
        <div v-if="message" class="mt-4 p-4 rounded-md" :class="messageClass">
          {{ message }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'admin'
});

const { $supabase } = useNuxtApp();

const form = ref({
  date_featured: '',
  title: '',
  movie_title: '',
  scene_synopsis: '',
  scene_explanation: ''
});

const selectedImage = ref<File | null>(null);
const imageInput = ref<HTMLInputElement>();
const isLoading = ref(false);
const message = ref('');
const messageType = ref<'success' | 'error'>('success');

const messageClass = computed(() => ({
  'bg-green-50 text-green-800 border border-green-200': messageType.value === 'success',
  'bg-red-50 text-red-800 border border-red-200': messageType.value === 'error'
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
  formData.append('image', imageFile);
  formData.append('filename', dateFeatured);

  const response = await fetch('/api/process-scene-image', {
    method: 'POST',
    body: formData
  });

  if (!response.ok) {
    const errorData = await response.text();
    throw new Error(`Image upload failed: ${errorData}`);
  }

  return response.json();
};

const handleSubmit = async () => {
  if (!selectedImage.value) {
    showMessage('Please select an image', 'error');
    return;
  }

  isLoading.value = true;
  message.value = '';

  try {
    // Create scene entry first
    const sceneData = await createScene(form.value);
    
    // Upload and process image
    await uploadAndProcessImage(selectedImage.value, form.value.date_featured);
    
    showMessage('Scene created successfully!', 'success');
    resetForm();
  } catch (error) {
    console.error('Error creating scene:', error);
    showMessage(`Error: ${error.message}`, 'error');
  } finally {
    isLoading.value = false;
  }
};

const showMessage = (msg: string, type: 'success' | 'error') => {
  message.value = msg;
  messageType.value = type;
  setTimeout(() => {
    message.value = '';
  }, 5000);
};

const resetForm = () => {
  form.value = {
    date_featured: '',
    title: '',
    movie_title: '',
    scene_synopsis: '',
    scene_explanation: ''
  };
  selectedImage.value = null;
  if (imageInput.value) {
    imageInput.value.value = '';
  }
  message.value = '';
};
</script>