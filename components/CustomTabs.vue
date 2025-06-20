<template>
  <div class="flex justify-center gap-4 border-b border-gray-200">
    <button
      v-for="item in items"
      :key="item.value"
      @click="$emit('update:modelValue', item.value)"
      :class="[
        'px-4 py-2 text-sm  cursor-pointer font-medium transition-colors',
        modelValue === item.value
          ? 'border-b-2 border-stone-500 text-stone-600'
          : 'text-stone-400 hover:text-stone-700',
      ]"
    >
      {{ item.label }}
    </button>
  </div>
</template>

<script setup lang="ts">
interface TabItem {
  label: string;
  value: string;
}

interface Props {
  items: TabItem[];
  modelValue: string;
}

defineProps<Props>();
defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>
