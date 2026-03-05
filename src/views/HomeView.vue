<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />

    <div class="container-fluid px-xl-5 mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-3 col-xl-2 mb-4">
          <Sidebar />
        </div>

        <div class="col-lg-6 col-xl-6">
          <div class="card shadow-sm mb-4 border-0 rounded-3">
            <div class="card-body d-flex align-items-center">
              <img
                :src="currentUser?.avatar"
                class="rounded-circle border me-3"
                style="width: 50px; height: 50px; object-fit: cover"
              />
              <button
                class="btn btn-light rounded-pill w-100 text-start text-muted py-2 px-4 border"
                @click="router.push('/create-post')"
              >
                Bạn đang nghĩ gì thế? Viết blog bằng Markdown ngay...
              </button>
            </div>
          </div>

          <div v-if="isLoading" class="text-center text-muted my-5">
            <div class="spinner-border text-primary mb-2" role="status"></div>
            <p>Đang tải dữ liệu từ máy chủ...</p>
          </div>

          <div v-else>
            <div v-if="posts.length === 0" class="text-center text-muted my-5">
              <p>Chưa có bài viết nào. Hãy là người đầu tiên khai bút!</p>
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

        <div class="slidebarright col-lg-3 col-xl-3 d-none d-lg-block">
          <SuggestFriend />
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
import Navbar from '../components/Navbar.vue'
import PostCard from '../components/PostCard.vue'
import Sidebar from '../components/Sidebar.vue'
import SuggestFriend from '@/components/SuggestFriend.vue'

const router = useRouter()
const currentUser = ref(null)
const isLoading = ref(true)
const posts = ref([])
const suggestedUsers = ref([])
const friendRequests = ref([])

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
  }
  await fetchPosts()
})

const fetchPosts = async () => {
  isLoading.value = true
  try {
    const [postsRes, usersRes, likesRes, friendsRes] = await Promise.all([
      axios.get('http://localhost:3000/posts'),
      axios.get('http://localhost:3000/users'),
      axios.get('http://localhost:3000/likes'),
      axios.get('http://localhost:3000/friendships'),
    ])

    const users = usersRes.data
    const allLikes = likesRes.data
    const friendships = friendsRes.data

    // 1. Xử lý hiển thị bài viết
    const mergedPosts = postsRes.data.map((post) => {
      const author = users.find((u) => u.id === post.userId)
      const postLikes = allLikes
        .filter((l) => l.postId === post.id)
        .map((l) => ({ ...l, user: users.find((u) => u.id === l.userId) }))
      return { ...post, user: author, likes: postLikes }
    })
    posts.value = mergedPosts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    // 2. Xử lý Lời mời kết bạn (Người khác gửi cho mình, status = pending)
    friendRequests.value = friendships
      .filter((f) => f.receiverId === currentUser.value.id && f.status === 'pending')
      .map((f) => ({ ...f, sender: users.find((u) => u.id === f.senderId) }))

    // 3. Xử lý Gợi ý kết bạn (Lọc ra những người KHÔNG PHẢI là mình và CHƯA CÓ mối quan hệ)
    const myRelations = friendships.filter(
      (f) => f.senderId === currentUser.value.id || f.receiverId === currentUser.value.id,
    )
    const relatedUserIds = myRelations.map((f) =>
      f.senderId === currentUser.value.id ? f.receiverId : f.senderId,
    )

    suggestedUsers.value = users
      .filter((u) => u.id !== currentUser.value.id && !relatedUserIds.includes(u.id))
      .slice(0, 5) // Chỉ lấy 5 người ngẫu nhiên/đầu tiên để gợi ý
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const toggleLike = async (post) => {
  if (!currentUser.value) return
  const myLike = post.likes.find((l) => l.userId === currentUser.value.id)

  try {
    if (myLike) {
      await axios.delete(`http://localhost:3000/likes/${myLike.id}`)
    } else {
      await axios.post('http://localhost:3000/likes', {
        postId: post.id,
        userId: currentUser.value.id,
      })

      // BẮN THÔNG BÁO: Nếu bạn đi like bài CỦA NGƯỜI KHÁC thì mới thông báo
      if (post.userId !== currentUser.value.id) {
        await axios.post('http://localhost:3000/notifications', {
          targetUserId: post.userId,
          actorId: currentUser.value.id,
          postId: post.id,
          type: 'like',
          isRead: false,
          createdAt: new Date().toISOString(),
        })
      }
    }

    // Cập nhật ngầm danh sách Like
    const [likesRes, usersRes] = await Promise.all([
      axios.get('http://localhost:3000/likes'),
      axios.get('http://localhost:3000/users'),
    ])
    const targetPost = posts.value.find((p) => p.id === post.id)
    if (targetPost) {
      targetPost.likes = likesRes.data
        .filter((l) => l.postId === post.id)
        .map((l) => ({ ...l, user: usersRes.data.find((u) => u.id === l.userId) }))
    }
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể thao tác lúc này', 'error')
  }
}

const showLikesList = (likesList) => {
  if (!likesList || likesList.length === 0) return
  const htmlList = likesList
    .map(
      (l) => `
    <div class="d-flex align-items-center mb-3 p-2 border rounded bg-light text-start">
      <img src="${l.user?.avatar}" style="width: 45px; height: 45px; object-fit: cover;" class="rounded-circle me-3 border">
      <div>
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
</script>

<style scoped>
.slidebarright {
  z-index: 999;
}
</style>
