<template>
  <USelect v-model="value" :items="items" size="lg" placeholder="Go to..." />
</template>

<script setup lang="ts">
const value = ref("");
const items = ref([
  {
    label: "Featured",
    value: "/featured",
  },
  {
    label: "Upcoming Scenes",
    value: "/upcoming-scenes",
  },
  {
    label: "Community",
    value: "/community",
  },
]);

const router = useRouter();
const route = useRoute();

watch(value, (newVal) => {
  router.push(newVal);
});

watch(route, (newVal) => {
  if (newVal.path === "/") {
    value.value = "";
  }
});
</script>
