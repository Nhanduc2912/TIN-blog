<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container-fluid px-4 mt-4">
      <div class="card shadow-sm border-0 rounded-3">
        <div
          class="card-header bg-white border-bottom-0 pt-4 pb-0 d-flex justify-content-between align-items-center"
        >
          <h4 class="fw-bold text-primary mb-0">Tạo bài viết mới</h4>
          <div>
            <button
              type="button"
              class="btn btn-sm btn-outline-info rounded-pill fw-bold me-2"
              data-bs-toggle="modal"
              data-bs-target="#markdownModal"
            >
              Xem cú pháp
            </button>
            <button
              type="button"
              class="btn btn-light border fw-semibold me-2"
              @click="router.push('/home')"
            >
              Hủy
            </button>
            <button
              type="button"
              class="btn btn-primary fw-bold px-4"
              @click="handleSubmit"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span> Đăng bài
              ngay
            </button>
          </div>
        </div>

        <div class="card-body">
          <div class="row mb-3">
            <div class="col-md-6">
              <input
                type="text"
                v-model="post.title"
                class="form-control fw-bold fs-5"
                placeholder="Nhập tiêu đề thật ấn tượng..."
                required
              />
            </div>
            <div class="col-md-6 mt-3 mt-md-0">
              <input
                type="url"
                v-model="post.image"
                class="form-control"
                placeholder="Link ảnh bìa (Không bắt buộc)..."
              />
            </div>
          </div>

          <div class="row border-top pt-3">
            <div class="col-md-6">
              <label class="form-label fw-bold text-secondary">Soạn thảo Markdown</label>

              <textarea
                v-model="post.content"
                class="form-control bg-light border-0 editor-pane p-3"
                placeholder="Gõ nội dung vào đây... Mỗi lần nhấn Enter sẽ tự động xuống dòng. Hỗ trợ **in đậm**, *in nghiêng*, # Tiêu đề"
              ></textarea>
            </div>

            <div class="col-md-6 border-start bg-white preview-pane p-3 rounded-3">
              <label class="form-label fw-bold text-success"
                >Xem trước trực tiếp (Live Preview)</label
              >
              <div v-if="!post.content" class="text-muted fst-italic mt-2">
                Nội dung xem trước sẽ hiển thị ở đây...
              </div>
              <div v-else class="markdown-content" v-html="renderMarkdown(post.content)"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <MarkdownGuideModal />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import { marked } from 'marked'
import Navbar from '../components/Navbar.vue'
import MarkdownGuideModal from '../components/MarkdownGuideModal.vue'

const router = useRouter()
const currentUser = ref(null)
const isLoading = ref(false)

const post = ref({
  title: '',
  image: '',
  content: '',
})

onMounted(() => {
  const userData = localStorage.getItem('tin_user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  } else {
    router.push('/login')
  }
})

// Hàm render Markdown có cấu hình xịn
const renderMarkdown = (text) => {
  if (!text) return ''
  // breaks: true chính là "ma thuật" giúp 1 lần nhấn Enter = 1 lần xuống dòng!
  return marked.parse(text, { breaks: true })
}

const handleSubmit = async () => {
  if (!post.value.title.trim() || !post.value.content.trim()) {
    Swal.fire({
      icon: 'warning',
      title: 'Khoan đã',
      text: 'bạn phải nhập ít nhất Tiêu đề và Nội dung chứ!',
    })
    return
  }

  isLoading.value = true
  const newPost = {
    userId: currentUser.value.id,
    title: post.value.title,
    image: post.value.image,
    content: post.value.content,
    createdAt: new Date().toISOString(),
  }

  try {
    await axios.post('http://localhost:3000/posts', newPost)
    await Swal.fire({
      icon: 'success',
      title: 'Tuyệt vời!',
      text: 'Đã lên sóng thành công!',
      timer: 2000,
      showConfirmButton: false,
    })
    router.push('/home')
  } catch (error) {
    console.error(error)
    Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Không thể đăng bài lúc này!' })
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
/* CSS để khung gõ và khung xem trước bằng nhau, kéo cuộn mượt mà */
.editor-pane,
.preview-pane {
  height: 60vh; /* Chiếm 60% chiều cao màn hình */
  overflow-y: auto;
  font-size: 1.1rem;
}

.editor-pane:focus {
  outline: none;
  box-shadow: none;
  background-color: #fff !important;
  border: 1px solid #0d6efd !important;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3) {
  font-weight: bold;
  margin-top: 1rem;
}
</style>
