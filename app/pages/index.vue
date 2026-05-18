<script setup lang="ts">
// Redirect to dashboard
definePageMeta({
  middleware: 'auth',
});

navigateTo('/dashboard');
</script>

<template>
  <div>Redirecting to dashboard...</div>
</template>
