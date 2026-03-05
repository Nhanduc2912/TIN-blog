<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="card shadow-sm border-0 rounded-3 mb-4 text-center">
            <div class="card-body py-5">
              <img
                :src="userInfo.avatar"
                class="rounded-circle border border-4 shadow-sm mb-3"
                style="width: 150px; height: 150px; object-fit: cover"
                alt="Avatar"
              />
              <h2 class="fw-bold text-dark">{{ userInfo.fullName }}</h2>
              <p class="text-muted fs-5 mb-4">@{{ userInfo.username }}</p>

              <router-link to="/edit-profile" class="btn btn-primary fw-bold px-4 rounded-pill">
                ✏️ Chỉnh sửa hồ sơ
              </router-link>
            </div>
          </div>

          <h4 class="fw-bold mb-3 text-secondary border-bottom pb-2">Bài viết của tôi</h4>

          <div v-if="isLoading" class="text-center my-4">
            <div class="spinner-border text-primary" role="status"></div>
          </div>

          <div v-else>
            <div
              v-if="myPosts.length === 0"
              class="text-center text-muted my-5 p-5 bg-white rounded-3 shadow-sm"
            >
              <h5>Bạn chưa đăng bài nào cả!</h5>
              <router-link to="/create-post" class="btn btn-outline-primary mt-3"
                >Viết bài ngay</router-link
              >
            </div>

            <div
              v-for="post in myPosts"
              :key="post.id"
              class="card shadow-sm mb-4 border-0 rounded-3"
            >
              <div class="card-body">
                <div class="d-flex align-items-center mb-3">
                  <img
                    :src="userInfo.avatar"
                    class="rounded-circle border me-2"
                    style="width: 45px; height: 45px; object-fit: cover"
                  />
                  <div>
                    <h6 class="mb-0 fw-bold">{{ userInfo.fullName }}</h6>
                    <small class="text-muted">{{ formatDate(post.createdAt) }}</small>
                  </div>
                </div>

                <h4 class="fw-bold mb-2 text-primary">{{ post.title }}</h4>
                <div
                  class="markdown-content text-truncate-multiline"
                  v-html="renderMarkdown(post.content)"
                ></div>

                <div class="d-flex gap-2 mt-3">
                  <router-link
                    :to="`/post/${post.id}`"
                    class="btn btn-sm btn-outline-primary fw-bold"
                  >
                    Xem chi tiết
                  </router-link>

                  <button
                    class="btn btn-sm btn-outline-warning fw-bold text-dark"
                    @click="editPost(post.id)"
                  >
                    Sửa
                  </button>

                  <button
                    class="btn btn-sm btn-outline-danger fw-bold"
                    @click="deletePost(post.id)"
                  >
                    Xóa
                  </button>
                </div>

                <img
                  v-if="post.image"
                  :src="post.image"
                  class="img-fluid rounded-3 mt-3 w-100"
                  style="max-height: 300px; object-fit: cover"
                  alt="Post Image"
                />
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
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import { marked } from 'marked'
import Navbar from '../components/Navbar.vue'

const router = useRouter()
const isLoading = ref(true)
const userInfo = ref({})
const myPosts = ref([])

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (!userData) {
    router.push('/login')
    return
  }
  userInfo.value = JSON.parse(userData)
  await fetchMyPosts()
})

const fetchMyPosts = async () => {
  try {
    // Kéo toàn bộ bài viết về
    const response = await axios.get('http://localhost:3000/posts')

    // Lọc ra NHỮNG BÀI VIẾT CỦA USER NÀY và sắp xếp mới nhất lên đầu
    const filtered = response.data.filter((post) => post.userId === userInfo.value.id)
    myPosts.value = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch (error) {
    console.error('Lỗi tải bài viết:', error)
  } finally {
    isLoading.value = false
  }
}

const editPost = (postId) => {
  router.push(`/edit-post/${postId}`)
}

// Tính năng Xóa bài viết thần thánh
const deletePost = async (postId) => {
  const result = await Swal.fire({
    title: 'Xóa bài viết này?',
    text: 'Hành động này sẽ xóa vĩnh viễn bài viết khỏi Bảng tin!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc3545',
    cancelButtonColor: '#6c757d',
    confirmButtonText: 'Đúng, xóa luôn!',
    cancelButtonText: 'Hủy bỏ',
  })

  if (result.isConfirmed) {
    try {
      // Gọi API yêu cầu xóa bài viết
      await axios.delete(`http://localhost:3000/posts/${postId}`)
      Swal.fire('Đã xóa!', 'Bài viết của bạn đã bốc hơi thành công.', 'success')
      // Gọi lại hàm để render lại danh sách bài viết trên tường
      await fetchMyPosts()
    } catch (error) {
      Swal.fire('Lỗi', 'Không thể xóa bài viết lúc này', 'error')
    }
  }
}

const renderMarkdown = (text) => marked.parse(text || '', { breaks: true })
const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit' })
</script>

<style scoped>
.text-truncate-multiline {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
