<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container-fluid px-xl-5 mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-3 col-xl-2 mb-4">
          <Sidebar />
        </div>

        <div class="col-lg-9 col-xl-8">
          <div v-if="isLoading" class="text-center my-5">
            <div class="spinner-border text-primary"></div>
          </div>

          <div v-else class="row">
            <div class="col-md-7 mb-4">
              <div class="card shadow-sm border-0 rounded-4 mb-4">
                <div class="card-header bg-white border-bottom-0 pt-4 pb-2">
                  <h5 class="fw-bold text-dark mb-0">
                    Lời mời kết bạn ({{ friendRequests.length }})
                  </h5>
                </div>
                <div class="card-body p-0">
                  <div v-if="friendRequests.length === 0" class="p-4 text-center text-muted">
                    Không có lời mời nào.
                  </div>

                  <UserCard
                    v-for="user in friendRequests"
                    :key="user.id"
                    :user="user"
                    cardType="request"
                    @accept="handleAccept"
                    @reject="handleReject"
                  />
                </div>
              </div>

              <div class="card shadow-sm border-0 rounded-4">
                <div class="card-header bg-white border-bottom-0 pt-4 pb-2">
                  <h5 class="fw-bold text-dark mb-0">Những người bạn có thể biết</h5>
                </div>
                <div class="card-body p-0">
                  <div v-if="suggestedUsers.length === 0" class="p-4 text-center text-muted">
                    Đang tìm kiếm gợi ý...
                  </div>

                  <UserCard
                    v-for="user in suggestedUsers"
                    :key="user.id"
                    :user="user"
                    cardType="suggestion"
                  />
                </div>
              </div>
            </div>

            <div class="col-md-5">
              <div class="card shadow-sm border-0 rounded-4 sticky-top" style="top: 85px">
                <div
                  class="card-header bg-white border-bottom-0 pt-4 pb-2 d-flex justify-content-between align-items-center"
                >
                  <h5 class="fw-bold text-dark mb-0">Bạn bè ({{ myFriends.length }})</h5>
                </div>
                <div class="card-body p-0" style="max-height: 70vh; overflow-y: auto">
                  <div v-if="myFriends.length === 0" class="p-4 text-center text-muted">
                    Bạn chưa có người bạn nào trên TIN.
                  </div>

                  <UserCard
                    v-for="user in myFriends"
                    :key="user.id"
                    :user="user"
                    cardType="friend"
                    @remove="handleRemove"
                  />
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Navbar from '../components/Navbar.vue'
import Sidebar from '../components/Sidebar.vue'
import UserCard from '../components/UserCard.vue'

const router = useRouter()
const currentUser = ref(null)
const isLoading = ref(true)

const friendRequests = ref([])
const myFriends = ref([])
const suggestedUsers = ref([])

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (!userData) {
    router.push('/login')
    return
  }
  currentUser.value = JSON.parse(userData)
  await fetchData()
})

const fetchData = async () => {
  isLoading.value = true
  try {
    const [usersRes, friendsRes] = await Promise.all([
      axios.get('http://localhost:3000/users'),
      axios.get('http://localhost:3000/friendships'),
    ])

    const allUsers = usersRes.data
    const allFriendships = friendsRes.data

    // 1. Phân loại Lời mời kết bạn (Pending - Người ta gửi mình)
    friendRequests.value = allFriendships
      .filter((f) => f.receiverId === currentUser.value.id && f.status === 'pending')
      .map((f) => {
        const sender = allUsers.find((u) => u.id === f.senderId)
        return { ...sender, friendshipId: f.id }
      })

    // 2. Phân loại Bạn bè đã kết nối (Accepted)
    myFriends.value = allFriendships
      .filter(
        (f) =>
          f.status === 'accepted' &&
          (f.senderId === currentUser.value.id || f.receiverId === currentUser.value.id),
      )
      .map((f) => {
        const friendId = f.senderId === currentUser.value.id ? f.receiverId : f.senderId
        const friend = allUsers.find((u) => u.id === friendId)
        return { ...friend, friendshipId: f.id }
      })

    // 3. Phân loại Gợi ý kết bạn (Những người không nằm trong danh sách 1 và 2)
    const relatedUserIds = allFriendships
      .filter((f) => f.senderId === currentUser.value.id || f.receiverId === currentUser.value.id)
      .flatMap((f) => [f.senderId, f.receiverId])

    suggestedUsers.value = allUsers
      .filter((u) => u.id !== currentUser.value.id && !relatedUserIds.includes(u.id))
      .slice(0, 10) // Lấy 10 gợi ý
  } catch (error) {
    console.error('Lỗi lấy dữ liệu:', error)
  } finally {
    isLoading.value = false
  }
}

// Hàm xử lý khi bắt sự kiện từ UserCard
const handleAccept = async (friendshipId) => {
  await axios.patch(`http://localhost:3000/friendships/${friendshipId}`, { status: 'accepted' })
  await fetchData() // Tải lại trang sau khi đồng ý
}

const handleReject = async (friendshipId) => {
  await axios.delete(`http://localhost:3000/friendships/${friendshipId}`)
  await fetchData()
}

const handleRemove = async (friendshipId) => {
  await axios.delete(`http://localhost:3000/friendships/${friendshipId}`)
  await fetchData()
}
</script>
