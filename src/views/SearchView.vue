<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="fw-bold mb-0">
              Kết quả tìm kiếm cho: <span class="text-primary">"{{ route.query.q }}"</span>
            </h4>
            <button @click="router.push('/home')" class="btn btn-sm btn-outline-secondary">
              Trở về
            </button>
          </div>

          <div v-if="isLoading" class="text-center text-muted my-5">
            <div class="spinner-border text-primary mb-2"></div>
            <p>Đang quét dữ liệu...</p>
          </div>

          <div v-else>
            <div
              v-if="posts.length === 0"
              class="text-center text-muted my-5 p-5 bg-white rounded-3 shadow-sm"
            >
              <h5>Không tìm thấy bài viết nào phù hợp!</h5>
              <p>Sếp thử dùng từ khóa khác xem sao.</p>
            </div>

            <PostCard
              v-for="post in posts"
              :key="post.id"
              :post="post"
              :currentUser="currentUser"
              @toggleLike="toggleLike"
              @showLikesList="showLikesList"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import Navbar from '../components/Navbar.vue'
import PostCard from '../components/PostCard.vue'

const route = useRoute()
const router = useRouter()
const currentUser = ref(null)
const isLoading = ref(true)
const posts = ref([])

onMounted(() => {
  const userData = localStorage.getItem('tin_user')
  if (userData) currentUser.value = JSON.parse(userData)
  fetchSearchResults()
})

// Nếu sếp đang ở trang Search mà gõ tìm từ khóa khác, nó tự động tìm lại
watch(
  () => route.query.q,
  () => {
    fetchSearchResults()
  },
)

const fetchSearchResults = async () => {
  const keyword = route.query.q?.toLowerCase() || ''
  if (!keyword) return

  isLoading.value = true
  try {
    const [postsRes, usersRes, likesRes] = await Promise.all([
      axios.get('http://localhost:3000/posts'), // Kéo hết bài về
      axios.get('http://localhost:3000/users'),
      axios.get('http://localhost:3000/likes'),
    ])

    const users = usersRes.data
    const allLikes = likesRes.data

    // TỰ LỌC BẰNG JAVASCRIPT: Tìm những bài có chứa từ khóa trong Tiêu đề HOẶC Nội dung
    const matchedPosts = postsRes.data.filter(
      (post) =>
        (post.title && post.title.toLowerCase().includes(keyword)) ||
        (post.content && post.content.toLowerCase().includes(keyword)),
    )

    posts.value = matchedPosts
      .map((post) => {
        const author = users.find((u) => u.id === post.userId)
        const postLikes = allLikes
          .filter((l) => l.postId === post.id)
          .map((l) => ({ ...l, user: users.find((u) => u.id === l.userId) }))
        return { ...post, user: author, likes: postLikes }
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

// Logic Like mượn tạm từ HomeView
const toggleLike = async (post) => {
  if (!currentUser.value) return
  const myLike = post.likes.find((l) => l.userId === currentUser.value.id)
  try {
    if (myLike) await axios.delete(`http://localhost:3000/likes/${myLike.id}`)
    else
      await axios.post('http://localhost:3000/likes', {
        postId: post.id,
        userId: currentUser.value.id,
      })
    fetchSearchResults() // Tải lại âm thầm
  } catch (error) {}
}
const showLikesList = (likesList) => {
  // ... (Tương tự HomeView)
}
</script>
