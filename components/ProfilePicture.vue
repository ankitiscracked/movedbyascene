<template>
  <div class="relative group">
    <!-- Popover for existing profile picture options -->
    <UPopover
      v-if="isCurrentUser && profilePictureExists"
      :popper="{ placement: 'top' }"
    >
      <div
        class="relative flex items-center justify-center w-24 h-24 cursor-pointer"
      >
        <PulsatingDot v-if="uploading" class="absolute w-6 h-6" />
        <UAvatar
          v-else
          :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${props.userId}_thumbnail.png`"
          :alt="alt"
          class="w-full h-full"
        />
      </div>

      <template #content>
        <div class="p-2 space-y-1">
          <UButton
            size="sm"
            @click="handleReplace"
            variant="ghost"
            icon="i-ph-camera"
            class="justify-start w-full cursor-pointer"
          >
            Replace
          </UButton>
          <UButton
            size="sm"
            @click="handleDelete"
            variant="ghost"
            class="justify-start w-full cursor-pointer"
          >
            <PulsatingDot v-if="deleting" />
            <UIcon v-else name="i-ph-trash" class="w-4 h-4" />
            Delete
          </UButton>
        </div>
      </template>
    </UPopover>

    <!-- Avatar without popover for users without profile picture or not current user -->
    <div
      v-else
      @click="handleAvatarClick"
      class="relative flex items-center justify-center w-24 h-24 cursor-pointer"
    >
      <PulsatingDot v-if="uploading" class="absolute w-6 h-6" />
      <UAvatar
        v-else
        :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${props.userId}_thumbnail.png`"
        :alt="alt"
        class="w-full h-full"
      />

      <!-- Overlay for upload hint -->
      <div
        v-if="isCurrentUser"
        class="absolute inset-0 flex items-center justify-center transition-opacity bg-black bg-opacity-50 rounded-full opacity-0 group-hover:opacity-100"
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

const { appUser, refetchUserProfile } = useAuth();
const { dbUser, refetchUserDetails } = useUserDetails(props.userId);

const profilePictureHandlerFunction = "profile-picture-handler";
const profilePictureExists = computed(() => {
  return appUser.value?.profile_picture_exists;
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
    // Delete both original and thumbnail from Supabase storage
    const { error } = await $supabase.functions.invoke(
      profilePictureHandlerFunction,
      {
        method: "DELETE",
      }
    );
    if (error) throw error;

    await refetchUserProfile();
    if (appUser.value?.user_id === dbUser.value.user_id) {
      await refetchUserDetails();
    }
    toast.add({
      title: "Profile picture deleted",
    });
  } catch (error) {
    console.error("Error deleting profile picture:", error);
    toast.add({
      title: "Error deleting profile picture",
      description: "Please try again later",
    });
  } finally {
    deleting.value = false;
  }
};

const handleFileSelect = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (!file) return;

  // Validate file size (5MB limit)
  const maxSize = 5 * 1024 * 1024; // 5MB in bytes
  if (file.size > maxSize) {
    toast.add({
      title: "File too large",
      description: "Please select an image under 5MB",
    });
    target.value = ""; // Clear the input
    return;
  }

  // Validate file type
  if (!file.type.startsWith("image/")) {
    toast.add({
      title: "Invalid file type",
      description: "Please select an image file",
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
    // Prepare form data for the edge function
    const formData = new FormData();
    formData.append("image", file);

    // Call the edge function to handle R2 upload and thumbnail generation
    const { error } = await $supabase.functions.invoke(
      profilePictureHandlerFunction,
      {
        body: formData,
      }
    );

    if (error) throw error;
    await refetchUserProfile();
    if (appUser.value?.user_id === dbUser.value.user_id) {
      await refetchUserDetails();
    }

    toast.add({
      title: "Profile picture updated",
    });
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    toast.add({
      title: "Error uploading profile picture",
      description: "Please try again later",
    });
  } finally {
    uploading.value = false;
  }
};
</script>
