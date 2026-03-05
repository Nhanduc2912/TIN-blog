<template>
  <div
    class="d-flex align-items-center justify-content-between p-3 border-bottom bg-white hover-bg-light transition-all"
  >
    <div class="d-flex align-items-center overflow-hidden">
      <router-link :to="`/user/${user.id}`">
        <img
          :src="user.avatar"
          class="rounded-circle me-3 border shadow-sm"
          style="width: 55px; height: 55px; object-fit: cover; cursor: pointer"
        />
      </router-link>

      <div class="text-truncate">
        <router-link
          :to="`/user/${user.id}`"
          class="fw-bold text-dark text-decoration-none d-block text-truncate hover-text-primary fs-6"
        >
          {{ user.fullName }}
        </router-link>
        <small class="text-muted">@{{ user.username }}</small>
      </div>
    </div>

    <div class="d-flex gap-2">
      <template v-if="cardType === 'request'">
        <button
          class="btn btn-sm btn-primary fw-bold px-3"
          @click="$emit('accept', user.friendshipId)"
        >
          Đồng ý
        </button>
        <button
          class="btn btn-sm btn-light border fw-bold px-3"
          @click="$emit('reject', user.friendshipId)"
        >
          Xóa
        </button>
      </template>

      <template v-else-if="cardType === 'friend'">
        <button
          class="btn btn-sm btn-outline-danger fw-bold"
          @click="$emit('remove', user.friendshipId)"
        >
          Hủy kết bạn
        </button>
      </template>

      <template v-else-if="cardType === 'suggestion'">
        <router-link
          :to="`/user/${user.id}`"
          class="btn btn-sm btn-light border fw-bold px-3 rounded-pill"
          >Xem hồ sơ</router-link
        >
      </template>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'

defineProps({
  user: { type: Object, required: true },
  cardType: { type: String, required: true }, // Nhận giá trị: 'request', 'friend', hoặc 'suggestion'
})

defineEmits(['accept', 'reject', 'remove'])
</script>

<style scoped>
.hover-bg-light:hover {
  background-color: #f8f9fa !important;
}
.hover-text-primary:hover {
  color: #0d6efd !important;
}
.transition-all {
  transition: all 0.2s ease-in-out;
}
</style>
