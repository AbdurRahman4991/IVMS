<template>
  <div class="common-territory-component">
    <!-- Placeholder for: {{ title }} - Level: {{ title_level }} -->
  </div>
</template>

<script setup>
import { defineProps } from 'vue';

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  title_level: {
    type: [String, Number],
    default: ''
  }
});
</script>
