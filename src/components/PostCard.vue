<template>
  <div class="card shadow-sm mb-4 border-0 rounded-3">
    <div class="card-body">
      <div class="d-flex align-items-center mb-3">
        <router-link :to="`/user/${post.userId}`">
          <img
            :src="post.user?.avatar"
            class="rounded-circle border me-2"
            style="width: 45px; height: 45px; object-fit: cover; cursor: pointer"
            alt="Avatar"
          />
        </router-link>

        <div>
          <router-link :to="`/user/${post.userId}`" class="text-decoration-none text-dark">
            <h6 class="mb-0 fw-bold hover-text-primary">{{ post.user?.fullName }}</h6>
          </router-link>
          <small class="text-muted">{{ formatDate(post.createdAt) }}</small>
        </div>
      </div>

      <h4 class="fw-bold mb-3 text-primary">{{ post.title }}</h4>
      <div
        class="markdown-content text-truncate-multiline"
        v-html="renderMarkdown(post.content)"
      ></div>

      <router-link
        :to="`/post/${post.id}`"
        class="text-primary text-decoration-none fw-bold mt-2 d-inline-block"
      >
        Xem thêm bài viết này &raquo;
      </router-link>

      <img
        v-if="post.image"
        :src="post.image"
        class="img-fluid rounded-3 mt-3 w-100"
        style="max-height: 400px; object-fit: cover"
        alt="Post Image"
      />
    </div>

    <div
      class="card-footer bg-white border-0 d-flex justify-content-between align-items-center pb-3"
    >
      <div class="d-flex align-items-center gap-3">
        <button
          class="btn btn-sm fw-semibold px-3 transition-all"
          :class="hasLiked() ? 'btn-primary' : 'btn-outline-primary'"
          @click="$emit('toggleLike', post)"
        >
          <span v-if="hasLiked()">👍 Đã thích</span>
          <span v-else>👍 Thích</span>
        </button>

        <a
          href="#"
          v-if="post.likes?.length > 0"
          @click.prevent="$emit('showLikesList', post.likes)"
          class="text-decoration-none text-muted fw-semibold hover-text-primary"
          style="font-size: 0.9rem"
        >
          {{ post.likes.length }} người đã thích
        </a>
      </div>

      <router-link
        :to="`/post/${post.id}`"
        class="btn btn-outline-secondary btn-sm fw-semibold px-3 text-decoration-none"
      >
        💬 Bình luận
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue'
import { marked } from 'marked'

// Nhận dữ liệu từ cha truyền xuống
const props = defineProps({
  post: { type: Object, required: true },
  currentUser: { type: Object, required: true },
})

// Khai báo các sự kiện bắn lên cha
defineEmits(['toggleLike', 'showLikesList'])

const hasLiked = () => {
  if (!props.currentUser || !props.post.likes) return false
  return props.post.likes.some((l) => l.userId === props.currentUser.id)
}

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit' })
const renderMarkdown = (text) => marked.parse(text || '', { breaks: true })
</script>

<style scoped>
.text-truncate-multiline {
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
.transition-all {
  transition: all 0.2s ease-in-out;
}
.hover-text-primary:hover {
  color: #0d6efd !important;
  text-decoration: underline !important;
}
:deep(.markdown-content h1),
:deep(.markdown-content h2),
:deep(.markdown-content h3) {
  font-weight: bold;
  margin-top: 1rem;
}
:deep(.markdown-content p) {
  margin-bottom: 0.5rem;
}
</style>
