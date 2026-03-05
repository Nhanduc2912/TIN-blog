<template>
  <div class="d-flex flex-column min-vh-100">
    <router-view class="flex-grow-1" />

    <Footer />
  </div>
</template>

<script setup>
import { RouterView } from 'vue-router'
import Footer from './components/Footer.vue'
</script>

<style>
/* Reset một chút CSS mặc định và set màu nền toàn cục chuẩn app hiện đại */
body {
  background-color: #f0f2f5; /* Màu xám nhạt giống Facebook/Threads */
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}
</style>
