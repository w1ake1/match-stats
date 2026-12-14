<script setup>
import { state } from '../store/app'
</script>

<template>
  <div class="toast" :class="{ show: !!state.toastMsg }">{{ state.toastMsg }}</div>
</template>
