<template>
  <MainLayout v-if="!isLogin">
    <router-view></router-view>
  </MainLayout>
  <router-view v-else></router-view>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import MainLayout from './layouts/MainLayout.vue'

const route = useRoute()
const isLogin = computed(() => route.name === 'login')
</script>

<style>
/* Global CSS is imported in main.ts */
</style>
