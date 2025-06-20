<template>
  <div class="mx-auto">
    <CustomTabs
      v-model="activeTab"
      :items="[
        { label: 'Activity from members', value: 'feed' },
        { label: 'Thoughts on Scenes', value: 'thoughts' },
      ]"
    />

    <div class="mt-4">
      <CommunityFeed v-if="activeTab === 'feed'" />
      <CommunityThoughts v-if="activeTab === 'thoughts'" />
    </div>
  </div>
</template>

<script setup lang="ts">
const activeTab = ref("feed");
</script>
