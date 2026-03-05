<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />
    <div class="container mt-5">
      <div class="row justify-content-center">
        <div class="col-lg-6">
          <div class="card shadow-sm border-0 rounded-3">
            <div
              class="card-header bg-white border-bottom-0 pt-4 pb-0 d-flex justify-content-between align-items-center"
            >
              <h4 class="fw-bold text-primary mb-0">Chỉnh sửa Hồ sơ</h4>
              <button
                @click="router.push('/profile')"
                class="btn btn-sm btn-light border fw-semibold"
              >
                Hủy
              </button>
            </div>

            <div class="card-body p-4">
              <div class="text-center mb-4">
                <img
                  :src="userForm.avatar"
                  class="rounded-circle border border-3 shadow-sm mb-2"
                  style="width: 100px; height: 100px; object-fit: cover"
                />
              </div>

              <form @submit.prevent="handleSave">
                <div class="mb-3">
                  <label class="form-label fw-semibold">Họ và tên</label>
                  <input type="text" v-model="userForm.fullName" class="form-control" required />
                </div>

                <div class="mb-3">
                  <label class="form-label fw-semibold">Tên đăng nhập (Không thể sửa)</label>
                  <input
                    type="text"
                    v-model="userForm.username"
                    class="form-control bg-light"
                    readonly
                  />
                </div>

                <div class="p-3 bg-white border rounded-3 mb-4 shadow-sm position-relative">
                  <span
                    class="badge bg-warning text-dark position-absolute top-0 start-0 translate-middle-y ms-3"
                  >
                    Cần xác thực OTP khi thay đổi
                  </span>
                  <h6 class="fw-bold text-danger mb-3 mt-2">Thông tin bảo mật</h6>
                  <div class="mb-3">
                    <label class="form-label fw-semibold">Email liên hệ</label>
                    <input type="email" v-model="userForm.email" class="form-control" required />
                  </div>
                  <div class="mb-2">
                    <label class="form-label fw-semibold">Đổi Mật khẩu mới</label>
                    <input
                      type="password"
                      v-model="userForm.password"
                      class="form-control"
                      placeholder="Để trống nếu không muốn đổi..."
                    />
                  </div>
                </div>

                <div class="mb-4">
                  <label class="form-label fw-semibold">Link Ảnh đại diện</label>
                  <input type="url" v-model="userForm.avatar" class="form-control" />
                </div>

                <button type="submit" class="btn btn-primary w-100 fw-bold" :disabled="isLoading">
                  <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
                  Lưu thay đổi
                </button>
              </form>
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
import emailjs from '@emailjs/browser'
import Navbar from '../components/Navbar.vue'

const router = useRouter()
const isLoading = ref(false)
const currentUserId = ref(null)

// Biến lưu thông tin gốc để so sánh xem người dùng có thay đổi không
const originalData = ref({})

const userForm = ref({ fullName: '', username: '', email: '', password: '', avatar: '' })

onMounted(async () => {
  const userData = localStorage.getItem('tin_user')
  if (!userData) {
    router.push('/login')
    return
  }
  currentUserId.value = JSON.parse(userData).id

  try {
    const response = await axios.get(`http://localhost:3000/users/${currentUserId.value}`)
    const data = response.data

    // Lưu lại dữ liệu gốc
    originalData.value = { ...data }

    // Đổ dữ liệu ra form (Riêng mật khẩu để trống cho đẹp UX)
    userForm.value = {
      fullName: data.fullName,
      username: data.username,
      email: data.email,
      password: '', // Để trống, nếu nhập vào thì mới tính là đổi pass
      avatar: data.avatar,
    }
  } catch (error) {
    Swal.fire('Lỗi', 'Không tải được dữ liệu', 'error')
  }
})

// Hàm kiểm tra và xử lý khi bấm Lưu
const handleSave = async () => {
  isLoading.value = true

  // 1. Chuẩn bị gói dữ liệu sẽ cập nhật
  const payload = {
    fullName: userForm.value.fullName,
    avatar: userForm.value.avatar,
    email: userForm.value.email,
  }

  let isSecurityChanged = false

  // Kiểm tra xem Email có bị đổi không
  if (userForm.value.email !== originalData.value.email) {
    isSecurityChanged = true
  }

  // Kiểm tra xem có nhập mật khẩu mới không
  if (userForm.value.password && userForm.value.password.trim() !== '') {
    payload.password = userForm.value.password
    isSecurityChanged = true
  } else {
    // Nếu không nhập thì giữ nguyên pass cũ
    payload.password = originalData.value.password
  }

  // 2. Logic rẽ nhánh
  if (isSecurityChanged) {
    // Nếu đổi thông tin nhạy cảm -> Gửi OTP
    await sendOtpAndVerify(payload)
  } else {
    // Nếu chỉ đổi tên/avatar -> Lưu luôn
    await executeUpdate(payload)
  }
}

// Hàm gửi OTP và hiển thị Popup xác thực
const sendOtpAndVerify = async (payload) => {
  try {
    // Tạo mã OTP ngẫu nhiên
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString()

    // Gửi OTP về EMAIL GỐC (để chứng minh chủ tài khoản đang thao tác)
    await emailjs.send(
      'service_65xya5u', // <--- Thay Service ID
      'template_a63e1vv', // <--- Thay Template ID
      { to_email: originalData.value.email, otp: generatedOtp },
      'Zjm65dyIcuEbthcT3', // <--- Thay Public Key
    )

    isLoading.value = false // Tắt loading để hiện popup

    // Dùng SweetAlert2 để tạo popup nhập OTP cực xịn
    const { value: enteredOtp } = await Swal.fire({
      title: 'Xác thực bảo mật',
      html: `Bạn đang thay đổi thông tin nhạy cảm.<br>Vui lòng nhập mã OTP 6 số vừa được gửi đến email <b>${originalData.value.email}</b>`,
      input: 'text',
      inputAttributes: {
        maxlength: 6,
        autocapitalize: 'off',
        autocorrect: 'off',
        style: 'text-align: center; font-size: 1.5rem; letter-spacing: 0.5rem;',
      },
      showCancelButton: true,
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
      confirmButtonColor: '#198754',
      preConfirm: (value) => {
        if (!value || value !== generatedOtp) {
          Swal.showValidationMessage('Mã OTP không chính xác!')
          return false
        }
        return true
      },
    })

    // Nếu nhập đúng OTP
    if (enteredOtp) {
      isLoading.value = true
      await executeUpdate(payload)
    }
  } catch (error) {
    isLoading.value = false
    Swal.fire('Lỗi', 'Không thể gửi mã OTP lúc này. Vui lòng thử lại!', 'error')
  }
}

// Hàm lưu dữ liệu vào db.json
const executeUpdate = async (payload) => {
  try {
    const response = await axios.patch(
      `http://localhost:3000/users/${currentUserId.value}`,
      payload,
    )

    // Cập nhật lại localStorage (Giấu password đi)
    const updatedUser = { ...response.data }
    delete updatedUser.password
    localStorage.setItem('tin_user', JSON.stringify(updatedUser))

    await Swal.fire({
      icon: 'success',
      title: 'Thành công!',
      text: 'Hồ sơ của bạn đã được cập nhật an toàn.',
      timer: 2000,
      showConfirmButton: false,
    })

    router.push('/profile')
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể cập nhật!', 'error')
  } finally {
    isLoading.value = false
  }
}
</script>
