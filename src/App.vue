<template>
  <div class="app-shell">
    <NavBar v-if="!['login', 'register'].includes(route.name)" />
    <main class="page-shell"><RouterView /></main>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import NavBar from './components/NavBar.vue'

const route = useRoute()
</script>
