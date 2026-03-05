<template>
  <div class="sticky-top" style="top: 85px">
    <div class="card border-0 shadow-sm rounded-4 mb-4" v-if="friendRequests.length > 0">
      <div class="card-body">
        <h6 class="fw-bold text-dark mb-3">Lời mời kết bạn ({{ friendRequests.length }})</h6>
        <div v-for="req in friendRequests" :key="req.id" class="mb-3 border-bottom pb-2">
          <div class="d-flex align-items-center mb-2">
            <img
              :src="req.sender.avatar"
              class="rounded-circle me-2"
              style="width: 40px; height: 40px; object-fit: cover"
            />
            <router-link
              :to="`/user/${req.sender.id}`"
              class="fw-bold text-dark text-decoration-none"
              style="font-size: 0.9rem"
            >
              {{ req.sender.fullName }}
            </router-link>
          </div>
          <div class="d-flex gap-2">
            <button
              class="btn btn-sm btn-primary flex-grow-1 fw-bold"
              @click="acceptFriend(req.id)"
            >
              Đồng ý
            </button>
            <button
              class="btn btn-sm btn-light border flex-grow-1 fw-bold"
              @click="rejectFriend(req.id)"
            >
              Xóa
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="card border-0 shadow-sm rounded-4">
      <div class="card-body">
        <h6 class="fw-bold text-muted mb-3">Gợi ý cho bạn</h6>
        <div v-if="suggestedUsers.length === 0" class="text-muted small">Không có gợi ý nào.</div>

        <div
          v-for="user in suggestedUsers"
          :key="user.id"
          class="d-flex align-items-center justify-content-between mb-3"
        >
          <div class="d-flex align-items-center overflow-hidden">
            <img
              :src="user.avatar"
              class="rounded-circle me-2"
              style="width: 40px; height: 40px; object-fit: cover"
            />
            <div class="text-truncate">
              <router-link
                :to="`/user/${user.id}`"
                class="fw-bold text-dark text-decoration-none d-block text-truncate"
                style="font-size: 0.85rem"
              >
                {{ user.fullName }}
              </router-link>
              <small class="text-muted" style="font-size: 0.75rem">@{{ user.username }}</small>
            </div>
          </div>
          <router-link
            :to="`/user/${user.id}`"
            class="btn btn-sm btn-light border rounded-pill px-3 fw-bold"
            style="font-size: 0.8rem"
            >Xem</router-link
          >
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'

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
const acceptFriend = async (friendshipId) => {
  await axios.patch(`http://localhost:3000/friendships/${friendshipId}`, { status: 'accepted' })
  await fetchPosts() // Tải lại để mất lời mời đi
}

const rejectFriend = async (friendshipId) => {
  await axios.delete(`http://localhost:3000/friendships/${friendshipId}`)
  await fetchPosts()
}
</script>
