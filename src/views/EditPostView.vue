<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container-fluid px-4 mt-4">
      <div class="card shadow-sm border-0 rounded-3">
        <div
          class="card-header bg-white border-bottom-0 pt-4 pb-0 d-flex justify-content-between align-items-center"
        >
          <h4 class="fw-bold text-warning mb-0">✏️ Chỉnh sửa bài viết</h4>
          <div>
            <button
              type="button"
              class="btn btn-light border fw-semibold me-2"
              @click="router.push('/profile')"
            >
              Hủy
            </button>
            <button
              type="button"
              class="btn btn-warning fw-bold px-4 text-dark"
              @click="handleUpdate"
              :disabled="isLoading"
            >
              <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span> Lưu thay
              đổi
            </button>
          </div>
        </div>

        <div class="card-body">
          <div v-if="isFetching" class="text-center my-5">
            <div class="spinner-border text-warning" role="status"></div>
            <p class="text-muted mt-2">Đang tải nội dung bài viết...</p>
          </div>

          <div v-else>
            <div class="row mb-3">
              <div class="col-md-6">
                <input
                  type="text"
                  v-model="post.title"
                  class="form-control fw-bold fs-5"
                  placeholder="Tiêu đề bài viết..."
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
                <label class="form-label fw-bold text-secondary">Nội dung (Markdown)</label>
                <textarea
                  v-model="post.content"
                  class="form-control bg-light border-0 editor-pane p-3"
                ></textarea>
              </div>

              <div class="col-md-6 border-start bg-white preview-pane p-3 rounded-3">
                <label class="form-label fw-bold text-success">Xem trước trực tiếp</label>
                <div class="markdown-content" v-html="renderMarkdown(post.content)"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import { marked } from 'marked'
import Navbar from '../components/Navbar.vue'

const route = useRoute()
const router = useRouter()
const currentUser = ref(null)

const isLoading = ref(false)
const isFetching = ref(true)

const post = ref({
  title: '',
  image: '',
  content: '',
})

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (!userData) {
    router.push('/login')
    return
  }
  currentUser.value = JSON.parse(userData)

  await fetchOldPost()
})

// Lấy dữ liệu bài viết cũ đắp lên Form
const fetchOldPost = async () => {
  try {
    const postId = route.params.id
    const response = await axios.get(`http://localhost:3000/posts/${postId}`)

    // Bảo mật cơ bản: Nếu bài viết không phải của user đang đăng nhập thì đá văng ra ngoài
    if (response.data.userId !== currentUser.value.id) {
      Swal.fire('Cảnh báo', 'Bạn không có quyền sửa bài của người khác!', 'warning')
      router.push('/home')
      return
    }

    post.value = {
      title: response.data.title,
      image: response.data.image,
      content: response.data.content,
    }
  } catch (error) {
    Swal.fire('Lỗi', 'Không tìm thấy bài viết!', 'error')
    router.push('/profile')
  } finally {
    isFetching.value = false
  }
}

// Hàm render Markdown
const renderMarkdown = (text) => {
  if (!text) return ''
  return marked.parse(text, { breaks: true })
}

// Bắn API cập nhật
const handleUpdate = async () => {
  if (!post.value.title.trim() || !post.value.content.trim()) {
    Swal.fire({
      icon: 'warning',
      title: 'Khoan đã',
      text: 'Tiêu đề và nội dung không được để trống!',
    })
    return
  }

  isLoading.value = true
  try {
    const postId = route.params.id
    // Dùng method PATCH để chỉ cập nhật những trường bị thay đổi, giữ nguyên lượt Like/Comment
    await axios.patch(`http://localhost:3000/posts/${postId}`, {
      title: post.value.title,
      image: post.value.image,
      content: post.value.content,
    })

    await Swal.fire({
      icon: 'success',
      title: 'Hoàn tất!',
      text: 'Bài viết đã được cập nhật.',
      timer: 1500,
      showConfirmButton: false,
    })
    router.push('/profile') // Sửa xong thì quay về tường nhà
  } catch (error) {
    console.error(error)
    Swal.fire({ icon: 'error', title: 'Lỗi', text: 'Không thể lưu thay đổi lúc này!' })
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.editor-pane,
.preview-pane {
  height: 60vh;
  overflow-y: auto;
  font-size: 1.1rem;
}

.editor-pane:focus {
  outline: none;
  box-shadow: none;
  background-color: #fff !important;
  border: 1px solid #ffc107 !important;
}

.markdown-content :deep(h1),
.markdown-content :deep(h2),
.markdown-content :deep(h3) {
  font-weight: bold;
  margin-top: 1rem;
}
</style>
