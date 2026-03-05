<template>
  <nav class="navbar navbar-expand-lg bg-white sticky-top shadow-sm py-2">
    <div class="container-fluid px-lg-5">
      <router-link class="navbar-brand fw-bold text-primary fs-3 me-5" to="/home">
        TIN<span class="text-warning">.</span>
      </router-link>

      <button
        class="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navbarContent"
      >
        <span class="navbar-toggler-icon"></span>
      </button>

      <div class="collapse navbar-collapse" id="navbarContent">
        <form class="d-flex mx-auto w-100" style="max-width: 500px" @submit.prevent="handleSearch">
          <div class="input-group">
            <span class="input-group-text bg-light border-0 rounded-start-pill ps-3">🔍</span>
            <input
              type="search"
              class="form-control bg-light border-0 rounded-end-pill py-2"
              placeholder="Tìm bài viết, nội dung..."
              v-model="searchQuery"
            />
          </div>
        </form>

        <div class="d-flex align-items-center gap-3 mt-3 mt-lg-0 justify-content-center">
          <router-link
            to="/create-post"
            class="btn btn-primary rounded-pill fw-bold px-3 d-flex align-items-center gap-2"
          >
            <span></span> <span class="d-none d-lg-inline">Viết bài</span>
          </router-link>

          <div class="dropdown">
            <button
              class="btn btn-light rounded-circle position-relative p-2"
              data-bs-toggle="dropdown"
              @click="markAsRead"
            >
              🔔
              <span
                v-if="unreadCount > 0"
                class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
                style="font-size: 0.65rem"
              >
                {{ unreadCount }}
              </span>
            </button>
            <ul
              class="dropdown-menu dropdown-menu-end shadow border-0 mt-3 rounded-3"
              style="width: 320px; max-height: 400px; overflow-y: auto"
            >
              <li class="px-3 py-2 border-bottom fw-bold text-primary">Thông báo của bạn</li>
              <li v-if="notifications.length === 0" class="px-3 py-3 text-center text-muted">
                <small>Chưa có thông báo nào</small>
              </li>

              <li
                v-for="noti in notifications"
                :key="noti.id"
                class="border-bottom"
                :class="{ 'bg-light': !noti.isRead }"
              >
                <router-link
                  :to="`/post/${noti.postId}`"
                  class="dropdown-item py-2 text-wrap"
                  style="font-size: 0.85rem"
                >
                  <strong>{{ noti.actor?.fullName }}</strong>
                  <span v-if="noti.type === 'like'"> đã 👍 thích bài viết của bạn.</span>
                  <span v-else-if="noti.type === 'comment'">
                    đã 💬 bình luận bài viết của bạn.</span
                  >
                  <br /><small class="text-muted">{{ formatDate(noti.createdAt) }}</small>
                </router-link>
              </li>
            </ul>
          </div>

          <div class="dropdown" v-if="currentUser">
            <a
              class="text-decoration-none text-dark d-flex align-items-center dropdown-toggle p-1 rounded-pill hover-bg-light"
              href="#"
              data-bs-toggle="dropdown"
            >
              <img
                :src="currentUser.avatar"
                class="rounded-circle border me-2"
                style="width: 38px; height: 38px; object-fit: cover"
              />
              <span class="fw-semibold d-none d-xl-inline me-1">{{ currentUser.fullName }}</span>
            </a>
            <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-3 rounded-3">
              <li>
                <router-link class="dropdown-item py-2 fw-semibold" to="/profile"
                  >👤 Trang cá nhân</router-link
                >
              </li>
              <li>
                <button class="dropdown-item py-2 text-danger fw-bold" @click="handleLogout">
                  🚪 Đăng xuất
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'

const router = useRouter()
const route = useRoute()
const currentUser = ref(null)
const searchQuery = ref('')
const notifications = ref([])

const unreadCount = computed(() => notifications.value.filter((n) => !n.isRead).length)

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (userData) {
    currentUser.value = JSON.parse(userData)
    await fetchNotifications()
  }
})

// Tự động tải lại thông báo mỗi khi chuyển trang
watch(
  () => route.fullPath,
  () => {
    if (currentUser.value) fetchNotifications()
  },
)

const fetchNotifications = async () => {
  if (!currentUser.value) return
  try {
    const [notifRes, usersRes] = await Promise.all([
      axios.get('http://localhost:3000/notifications'), // Kéo toàn bộ về
      axios.get('http://localhost:3000/users'),
    ])

    const users = usersRes.data

    // TỰ LỌC BẰNG JAVASCRIPT: Chỉ lấy thông báo của mình & Sắp xếp mới nhất lên đầu
    const myNotifs = notifRes.data
      .filter((n) => n.targetUserId === currentUser.value.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    // Ghép Avatar và Tên của người tương tác vào
    notifications.value = myNotifs.map((n) => ({
      ...n,
      actor: users.find((u) => u.id === n.actorId),
    }))
  } catch (error) {
    console.error('Lỗi tải thông báo:', error)
  }
}

// Khi bấm vào quả chuông, đánh dấu tất cả là đã đọc
const markAsRead = async () => {
  const unreadNotifs = notifications.value.filter((n) => !n.isRead)
  unreadNotifs.forEach(async (n) => {
    n.isRead = true
    await axios.patch(`http://localhost:3000/notifications/${n.id}`, { isRead: true })
  })
}

// Chức năng Tìm kiếm: Đẩy từ khóa lên URL
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push(`/search?q=${searchQuery.value.trim()}`)
    searchQuery.value = ''
  }
}

const formatDate = (dateString) =>
  new Date(dateString).toLocaleDateString('vi-VN', { hour: '2-digit', minute: '2-digit' })

const handleLogout = () => {
  localStorage.removeItem('tin_user')
  router.push('/login')
}
</script>

<style scoped>
.hover-bg-light:hover {
  background-color: #f8f9fa;
}
.dropdown-menu {
  min-width: 220px;
}
</style>
