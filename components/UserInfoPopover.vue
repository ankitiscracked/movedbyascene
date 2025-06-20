<template>
  <UPopover mode="hover" :open-delay="200" :close-delay="200">
    <template v-if="anchor === 'name'">
      <span class="font-medium cursor-pointer hover:text-stone-700">
        {{ action.user.full_name }}
      </span>
    </template>
    <template v-else>
      <UAvatar
        :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${action.user.auth_uid}_thumbnail.png`"
        :alt="action.user.full_name"
        size="md"
        class="cursor-pointer"
      />
    </template>
    <template #content>
      <div class="p-4 max-w-sm space-y-2">
        <div class="flex items-center gap-3">
          <UAvatar
            :src="`${PROFILE_IMAGE_BUCKET_BASE_URL}/${action.user.auth_uid}_thumbnail.png`"
            :alt="action.user.full_name"
            size="lg"
          />
          <div>
            <div class="font-medium">
              {{ action.user.full_name }}
            </div>
            <div class="text-sm text-stone-500">
              Member since
              {{ new Date(action.user.created_at).toLocaleDateString() }}
            </div>
          </div>
        </div>
        <div
          v-if="action.user.film_watching_reason"
          class="text-sm text-stone-600"
        >
          <div class="font-medium">Why I watch films:</div>
          {{ action.user.film_watching_reason }}
        </div>
      </div>
    </template>
  </UPopover>
</template>
<script setup lang="ts">
import type { FeedItem } from "~/types";

const props = defineProps<{
  action: FeedItem;
  anchor: "avatar" | "name";
}>();
</script>
