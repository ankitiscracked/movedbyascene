<template>
  <Landing />
</template>

<script setup>
import { useAuth } from "~/composables/useAuth";

const { user } = useAuth();
// if (user) {
//   navigateTo("/featured");
// }
</script>
