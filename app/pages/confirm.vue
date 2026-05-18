<script setup>
useHead({
  title: 'Confirm',
  meta: [
    {
      name: 'confirm',
      content: 'confirm page',
    },
  ],
});

const user = useSupabaseUser();

watch(
  user,
  () => {
    console.log('confirm page', user.value);
    if (user.value) {
      return navigateTo('/dashboard');
    } else {
      return navigateTo('/login');
    }
  },
  { immediate: true }
);
</script>

<template>
  <div>Waiting for login...</div>
</template>
