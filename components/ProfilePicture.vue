<template>
  <div class="relative group">
    <!-- Popover for existing profile picture options -->
    <UPopover
      v-if="profilePictureUrl && isCurrentUser"
      mode="hover"
      :popper="{ placement: 'top' }"
    >
      <div @click="handleAvatarClick" class="relative cursor-pointer">
        <UAvatar :src="profilePictureUrl" :alt="alt" :class="avatarClass" />
      </div>
      
      <template #content>
        <div class="p-2 space-y-1">
          <UButton
            @click="handleReplace"
            variant="ghost"
            size="sm"
            icon="i-heroicons-camera"
            class="w-full justify-start"
          >
            Replace
          </UButton>
          <UButton
            @click="handleDelete"
            variant="ghost"
            size="sm"
            icon="i-heroicons-trash"
            color="red"
            class="w-full justify-start"
            :loading="deleting"
          >
            Delete
          </UButton>
        </div>
      </template>
    </UPopover>

    <!-- Avatar without popover for users without profile picture or not current user -->
    <div
      v-else
      @click="handleAvatarClick"
      class="relative cursor-pointer"
    >
      <UAvatar :src="profilePictureUrl" :alt="alt" :class="avatarClass" />
      
      <!-- Overlay for upload hint -->
      <div
        v-if="!profilePictureUrl && isCurrentUser"
        class="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <UIcon name="i-heroicons-camera" class="w-6 h-6 text-white" />
      </div>
    </div>

    <!-- Hidden file input -->
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      @change="handleFileSelect"
      class="hidden"
    />
  </div>
</template>

<script setup lang="ts">
import { useQuery, useQueryClient } from '@tanstack/vue-query'

interface Props {
  userId: string;
  alt?: string;
  avatarClass?: string;
  isCurrentUser?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  alt: "Profile picture",
  avatarClass: "w-24 h-24",
  isCurrentUser: false,
});

const { $supabase } = useNuxtApp();
const toast = useToast();
const fileInput = ref<HTMLInputElement>();
const uploading = ref(false);
const deleting = ref(false);
const queryClient = useQueryClient();

// Use TanStack Query to cache the signed URL for 1 hour
const { data: profilePictureUrl, refetch: refetchProfilePicture } = useQuery({
  queryKey: ['profilePicture', props.userId],
  queryFn: async () => {
    try {
      // Create a signed URL for accessing the profile picture
      const { data, error } = await $supabase.storage
        .from("profile-pictures")
        .createSignedUrl(props.userId, 3600); // 1 hour expiry

      if (error) {
        // File doesn't exist
        return null;
      }

      return data.signedUrl;
    } catch (error) {
      // File doesn't exist, which is fine
      return null;
    }
  },
  staleTime: 1000 * 60 * 55, // 55 minutes (slightly less than signed URL expiry)
  gcTime: 1000 * 60 * 60, // 1 hour
  enabled: !!props.userId
});

const handleAvatarClick = () => {
  if (!props.isCurrentUser) return;
  fileInput.value?.click();
};

const handleReplace = () => {
  fileInput.value?.click();
};

const handleDelete = async () => {
  if (!props.isCurrentUser) return;

  deleting.value = true;
  try {
    const { error } = await $supabase.storage
      .from("profile-pictures")
      .remove([props.userId]);

    if (error) throw error;

    // Invalidate the profile picture query
    await queryClient.invalidateQueries({
      queryKey: ['profilePicture', props.userId]
    });
    toast.add({
      title: "Profile picture deleted",
      color: "green",
    });
  } catch (error) {
    console.error("Error deleting profile picture:", error);
    toast.add({
      title: "Error deleting profile picture",
      description: "Please try again later",
      color: "red",
    });
  } finally {
    deleting.value = false;
  }
};

const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (!file) return;

  // Validate file size (2MB limit)
  const maxSize = 2 * 1024 * 1024; // 2MB in bytes
  if (file.size > maxSize) {
    toast.add({
      title: "File too large",
      description: "Please select an image under 2MB",
      color: "red",
    });
    target.value = ""; // Clear the input
    return;
  }

  // Validate file type
  if (!file.type.startsWith("image/")) {
    toast.add({
      title: "Invalid file type",
      description: "Please select an image file",
      color: "red",
    });
    target.value = "";
    return;
  }

  await uploadProfilePicture(file);
  target.value = ""; // Clear the input for future uploads
};

const uploadProfilePicture = async (file: File) => {
  uploading.value = true;
  try {
    // Upload to Supabase storage using user ID as filename
    const { error: uploadError } = await $supabase.storage
      .from("profile-pictures")
      .upload(props.userId, file, {
        cacheControl: "3600",
        upsert: true, // Replace if exists
        contentType: file.type,
      });

    if (uploadError) throw uploadError;

    // Invalidate and refetch the profile picture
    await queryClient.invalidateQueries({
      queryKey: ['profilePicture', props.userId]
    });
    await refetchProfilePicture();

    toast.add({
      title: "Profile picture updated",
      color: "green",
    });
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    toast.add({
      title: "Error uploading profile picture",
      description: "Please try again later",
      color: "red",
    });
  } finally {
    uploading.value = false;
  }
};
</script>
