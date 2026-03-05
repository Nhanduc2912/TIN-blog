<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-8">
          <div v-if="isLoading" class="text-center my-5">
            <div class="spinner-border text-primary" role="status"></div>
          </div>

          <div v-else-if="targetUser">
            <div class="card shadow-sm border-0 rounded-4 mb-4">
              <div class="card-body p-4 d-flex flex-column flex-md-row align-items-center gap-4">
                <img
                  :src="targetUser.avatar"
                  class="rounded-circle border border-4 shadow-sm"
                  style="width: 130px; height: 130px; object-fit: cover"
                  alt="Avatar"
                />

                <div class="flex-grow-1 text-center text-md-start">
                  <h3 class="fw-bold text-dark mb-1">{{ targetUser.fullName }}</h3>
                  <p class="text-muted mb-2">@{{ targetUser.username }}</p>

                  <div
                    class="d-flex flex-wrap gap-3 justify-content-center justify-content-md-start mb-3"
                  >
                    <span class="badge bg-light text-dark border"
                      ><i class="bi bi-gender-ambiguous"></i> Giới tính:
                      {{ targetUser.gender || 'Chưa cập nhật' }}</span
                    >
                    <span class="badge bg-light text-dark border"
                      ><i class="bi bi-calendar"></i> Sinh nhật:
                      {{ formatDate(targetUser.dob) }}</span
                    >
                  </div>

                  <div v-if="currentUser.id !== targetUser.id">
                    <button
                      v-if="friendStatus === 'none'"
                      @click="sendFriendRequest"
                      class="btn btn-primary fw-bold rounded-pill px-4"
                    >
                      👋 Kết bạn
                    </button>
                    <button
                      v-else-if="friendStatus === 'pending_sent'"
                      @click="cancelRequest"
                      class="btn btn-secondary fw-bold rounded-pill px-4"
                    >
                      Đã gửi lời mời
                    </button>
                    <button
                      v-else-if="friendStatus === 'pending_received'"
                      @click="acceptRequest"
                      class="btn btn-success fw-bold rounded-pill px-4"
                    >
                      Chấp nhận kết bạn
                    </button>
                    <button
                      v-else-if="friendStatus === 'accepted'"
                      @click="cancelRequest"
                      class="btn btn-outline-danger fw-bold rounded-pill px-4"
                    >
                      Hủy kết bạn
                    </button>
                  </div>
                  <div v-else>
                    <router-link
                      to="/edit-profile"
                      class="btn btn-outline-primary fw-bold rounded-pill px-4"
                      >Chỉnh sửa hồ sơ của bạn</router-link
                    >
                  </div>
                </div>
              </div>
            </div>

            <h5 class="fw-bold mb-3 text-secondary border-bottom pb-2">
              Bài viết của {{ targetUser.fullName }}
            </h5>

            <div
              v-if="userPosts.length === 0"
              class="text-center text-muted my-4 bg-white p-4 rounded-3 shadow-sm"
            >
              Người này chưa đăng bài viết nào.
            </div>

            <PostCard
              v-for="post in userPosts"
              :key="post.id"
              :post="post"
              :currentUser="currentUser"
            />
          </div>

          <div v-else class="text-center my-5">
            <h4>Không tìm thấy người dùng này!</h4>
            <router-link to="/home" class="btn btn-primary mt-3">Về Trang chủ</router-link>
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
const targetUser = ref(null)
const userPosts = ref([])
const isLoading = ref(true)

// friendStatus: 'none', 'pending_sent', 'pending_received', 'accepted'
const friendStatus = ref('none')
const friendshipRecord = ref(null)

onMounted(() => {
  const userData = localStorage.getItem('tin_user')
  if (!userData) {
    router.push('/login')
    return
  }
  currentUser.value = JSON.parse(userData)
  fetchData()
})

// Cập nhật lại data nếu bạn click từ profile người này sang profile người khác
watch(
  () => route.params.id,
  () => {
    if (route.name === 'user-profile') fetchData()
  },
)

const fetchData = async () => {
  isLoading.value = true
  try {
    const targetId = route.params.id

    // Gọi API lấy thông tin User, Bài viết của họ, và Trạng thái bạn bè
    const [userRes, postsRes, friendsRes] = await Promise.all([
      axios.get(`http://localhost:3000/users/${targetId}`),
      axios.get(`http://localhost:3000/posts?userId=${targetId}`),
      axios.get('http://localhost:3000/friendships'),
    ])

    targetUser.value = userRes.data

    // Lấy Like cho bài viết
    const likesRes = await axios.get('http://localhost:3000/likes')
    userPosts.value = postsRes.data
      .map((post) => {
        const postLikes = likesRes.data.filter((l) => l.postId === post.id)
        return { ...post, user: targetUser.value, likes: postLikes }
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    // KIỂM TRA TRẠNG THÁI KẾT BẠN
    const relation = friendsRes.data.find(
      (f) =>
        (f.senderId === currentUser.value.id && f.receiverId === targetId) ||
        (f.senderId === targetId && f.receiverId === currentUser.value.id),
    )

    if (!relation) {
      friendStatus.value = 'none'
    } else {
      friendshipRecord.value = relation
      if (relation.status === 'accepted') friendStatus.value = 'accepted'
      else if (relation.senderId === currentUser.value.id) friendStatus.value = 'pending_sent'
      else friendStatus.value = 'pending_received'
    }
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

// CÁC HÀM XỬ LÝ KẾT BẠN
const sendFriendRequest = async () => {
  try {
    const newRequest = {
      senderId: currentUser.value.id,
      receiverId: targetUser.value.id,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    const res = await axios.post('http://localhost:3000/friendships', newRequest)
    friendshipRecord.value = res.data
    friendStatus.value = 'pending_sent'
    Swal.fire({
      icon: 'success',
      title: 'Đã gửi lời mời',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
    })
  } catch (error) {}
}

const acceptRequest = async () => {
  try {
    await axios.patch(`http://localhost:3000/friendships/${friendshipRecord.value.id}`, {
      status: 'accepted',
    })
    friendStatus.value = 'accepted'
    Swal.fire({
      icon: 'success',
      title: 'Đã trở thành bạn bè!',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
    })
  } catch (error) {}
}

const cancelRequest = async () => {
  try {
    await axios.delete(`http://localhost:3000/friendships/${friendshipRecord.value.id}`)
    friendStatus.value = 'none'
    friendshipRecord.value = null
  } catch (error) {}
}

const formatDate = (dateString) => {
  if (!dateString) return 'Chưa có'
  return new Date(dateString).toLocaleDateString('vi-VN')
}
</script>
