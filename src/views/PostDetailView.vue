<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div v-if="isLoading" class="text-center text-muted my-5">
            <div class="spinner-border text-primary mb-2" role="status"></div>
            <p>Đang tải nội dung bài viết...</p>
          </div>

          <div v-else-if="post" class="card shadow-sm mb-4 border-0 rounded-3">
            <div class="card-body">
              <button
                @click="router.push('/home')"
                class="btn btn-sm btn-light text-muted mb-3 fw-semibold"
              >
                &larr; Quay lại Bảng tin
              </button>

              <div class="d-flex align-items-center mb-3">
                <img
                  :src="post.user?.avatar"
                  class="rounded-circle border me-2"
                  style="width: 50px; height: 50px; object-fit: cover"
                />
                <div>
                  <h6 class="mb-0 fw-bold">{{ post.user?.fullName }}</h6>
                  <small class="text-muted">{{ formatDate(post.createdAt) }}</small>
                </div>
              </div>

              <h2 class="fw-bold mb-4 text-primary">{{ post.title }}</h2>
              <div class="markdown-content fs-5" v-html="renderMarkdown(post.content)"></div>
              <img
                v-if="post.image"
                :src="post.image"
                class="img-fluid rounded-3 mt-4 mb-4 w-100"
                style="max-height: 500px; object-fit: cover"
                alt="Post Image"
              />

              <hr />
              <div class="d-flex align-items-center gap-3">
                <button
                  @click="toggleLike"
                  class="btn fw-bold px-4 rounded-pill transition-all"
                  :class="hasLiked ? 'btn-primary' : 'btn-outline-primary'"
                >
                  <span v-if="hasLiked">👍 Đã thích</span>
                  <span v-else>👍 Thích</span>
                </button>

                <a
                  href="#"
                  @click.prevent="showLikesList"
                  class="text-decoration-none text-muted fw-semibold hover-text-primary"
                >
                  {{ likes.length }} người đã thích điều này
                </a>
              </div>
            </div>
          </div>

          <div v-if="post" class="card shadow-sm border-0 rounded-3">
            <div class="card-header bg-white border-bottom-0 pt-4 pb-2">
              <h5 class="fw-bold text-secondary mb-0">Bình luận ({{ comments.length }})</h5>
            </div>
            <div class="card-body">
              <form @submit.prevent="submitComment" class="d-flex gap-3 mb-4">
                <img
                  :src="currentUser?.avatar"
                  class="rounded-circle border"
                  style="width: 45px; height: 45px; object-fit: cover"
                />
                <div class="flex-grow-1">
                  <input
                    type="text"
                    v-model="newComment"
                    class="form-control rounded-pill bg-light border-0 px-4"
                    placeholder="Viết bình luận..."
                    required
                  />
                </div>
                <button
                  type="submit"
                  class="btn btn-primary rounded-pill px-4 fw-bold"
                  :disabled="isCommenting"
                >
                  Gửi
                </button>
              </form>

              <div v-for="comment in comments" :key="comment.id" class="d-flex gap-3 mb-3">
                <img
                  :src="comment.user?.avatar"
                  class="rounded-circle border"
                  style="width: 40px; height: 40px; object-fit: cover"
                />
                <div class="bg-light rounded-4 px-3 py-2 flex-grow-1">
                  <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="fw-bold fs-6">{{ comment.user?.fullName }}</span>
                    <small class="text-muted" style="font-size: 0.75rem">{{
                      formatDate(comment.createdAt)
                    }}</small>
                  </div>
                  <p class="mb-0 text-dark">{{ comment.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue' // Thêm computed
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import { marked } from 'marked'
import Navbar from '../components/Navbar.vue'

const route = useRoute()
const router = useRouter()
const currentUser = ref(null)

const isLoading = ref(true)
const isCommenting = ref(false)
const post = ref(null)
const comments = ref([])
const likes = ref([]) // Mảng chứa danh sách những người đã like
const newComment = ref('')

// Biến kiểm tra xem user hiện tại đã like bài này chưa
const hasLiked = computed(() => likes.value.some((l) => l.userId === currentUser.value?.id))

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  }
  await fetchPostData()
})

const fetchPostData = async () => {
  try {
    const postId = route.params.id

    // Tối ưu hóa: Gọi 4 luồng API cùng 1 lúc (Post, Users, Comments, Likes)
    const [postRes, usersRes, commentsRes, likesRes] = await Promise.all([
      axios.get(`http://localhost:3000/posts/${postId}`),
      axios.get('http://localhost:3000/users'),
      axios.get(`http://localhost:3000/comments?postId=${postId}`),
      axios.get(`http://localhost:3000/likes?postId=${postId}`),
    ])

    const users = usersRes.data

    // Nối dữ liệu
    post.value = { ...postRes.data, user: users.find((u) => u.id === postRes.data.userId) }

    comments.value = commentsRes.data
      .map((c) => ({ ...c, user: users.find((u) => u.id === c.userId) }))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    likes.value = likesRes.data.map((l) => ({ ...l, user: users.find((u) => u.id === l.userId) }))
  } catch (error) {
    Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Không tìm thấy bài viết!' })
    router.push('/home')
  } finally {
    isLoading.value = false
  }
}

// Xử lý nút Bấm Thích / Bỏ Thích
const toggleLike = async () => {
  const postId = route.params.id
  const myLike = likes.value.find((l) => l.userId === currentUser.value.id)

  try {
    if (myLike) {
      // Đã like rồi -> Bấm là Xóa like (Unlike)
      await axios.delete(`http://localhost:3000/likes/${myLike.id}`)
    } else {
      // Chưa like -> Bắn data Like lên server
      await axios.post('http://localhost:3000/likes', {
        postId: postId,
        userId: currentUser.value.id,
      })
    }
    // Lấy lại dữ liệu để cập nhật số đếm
    await fetchPostData()
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể thao tác lúc này', 'error')
  }
}

// Hiển thị danh sách những người đã Like
const showLikesList = () => {
  if (likes.value.length === 0) {
    Swal.fire({
      icon: 'info',
      title: 'Chưa có ai',
      text: 'Hãy là người đầu tiên thích bài viết này!',
      timer: 1500,
      showConfirmButton: false,
    })
    return
  }

  // Tạo HTML để nhúng vào SweetAlert2
  const htmlList = likes.value
    .map(
      (l) => `
    <div class="d-flex align-items-center mb-3 p-2 border rounded bg-light">
      <img src="${l.user?.avatar}" style="width: 45px; height: 45px; object-fit: cover;" class="rounded-circle me-3 border">
      <div class="text-start">
        <div class="fw-bold text-primary" style="font-size: 1.1rem;">${l.user?.fullName}</div>
        <div class="text-muted" style="font-size: 0.85rem;">@${l.user?.username}</div>
      </div>
    </div>
  `,
    )
    .join('')

  Swal.fire({
    title: 'Những người đã thích',
    html: `<div style="max-height: 300px; overflow-y: auto;">${htmlList}</div>`,
    showConfirmButton: false,
    showCloseButton: true,
  })
}

// Hàm comment (giữ nguyên)
const submitComment = async () => {
  if (!newComment.value.trim()) return
  isCommenting.value = true

  const commentData = {
    postId: route.params.id,
    userId: currentUser.value.id,
    content: newComment.value.trim(),
    createdAt: new Date().toISOString(),
  }

  try {
    // 1. Lưu bình luận vào DB
    await axios.post('http://localhost:3000/comments', commentData)

    // 2. BẮN THÔNG BÁO CHO CHỦ BÀI VIẾT (Nếu sếp bình luận dạo)
    if (post.value.userId !== currentUser.value.id) {
      await axios.post('http://localhost:3000/notifications', {
        targetUserId: post.value.userId,
        actorId: currentUser.value.id,
        postId: route.params.id,
        type: 'comment',
        isRead: false,
        createdAt: new Date().toISOString(),
      })
    }

    await fetchPostData()
    newComment.value = ''
  } catch (error) {
    Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Không thể gửi bình luận!' })
  } finally {
    isCommenting.value = false
  }
}

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit' })
const renderMarkdown = (text) => marked.parse(text || '', { breaks: true })
</script>

<style scoped>
.transition-all {
  transition: all 0.2s ease-in-out;
}
.hover-text-primary:hover {
  color: #0d6efd !important;
  text-decoration: underline !important;
}
</style>
