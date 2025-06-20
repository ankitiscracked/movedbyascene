<template>
  <UPopover mode="hover" :open-delay="200" :close-delay="200">
    <template v-if="anchor === 'name'">
      <NuxtLink :to="`/profile/${props.user.auth_uid}`" class="hover:underline">
        <span class="font-medium cursor-pointer hover:text-stone-700">
          {{ props.user.full_name }}
        </span>
      </NuxtLink>
    </template>
    <template v-else>
      <NuxtLink :to="`/profile/${props.user.auth_uid}`">
        <UAvatar
          v-if="userDetails?.profile_picture_exists"
          :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${props.user.auth_uid}_thumbnail.png`"
          :alt="props.user.full_name"
          size="md"
          class="cursor-pointer"
        />
        <UAvatar
          v-else
          :alt="props.user.full_name"
          size="md"
          class="cursor-pointer"
        />
      </NuxtLink>
    </template>
    <template #content>
      <div class="p-4 max-w-sm space-y-2">
        <div class="flex items-center gap-3">
          <UAvatar
            :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${props.user.auth_uid}_thumbnail.png`"
            :alt="props.user.full_name"
            size="lg"
          />
          <div>
            <div class="font-medium">
              {{ props.user.full_name }}
            </div>
            <div class="text-sm text-stone-500">
              Member since
              {{ new Date(props.user.created_at).toLocaleDateString() }}
            </div>
          </div>
        </div>
        <div
          v-if="props.user.film_watching_reason"
          class="text-sm text-stone-600"
        >
          <div class="font-medium">Why I watch films:</div>
          {{ props.user.film_watching_reason }}
        </div>
      </div>
    </template>
  </UPopover>
</template>
<script setup lang="ts">
import type { User } from "~/types";

const props = defineProps<{
  user: User;
  anchor: "avatar" | "name";
}>();

const { dbUser: userDetails } = useUserDetails(props.user.auth_uid);
</script>
