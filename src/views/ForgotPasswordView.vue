<template>
  <div class="container vh-100 d-flex justify-content-center align-items-center">
    <div class="card shadow-lg p-4 border-0 rounded-4" style="max-width: 450px; width: 100%">
      <div class="text-center mb-4">
        <h3 class="text-primary fw-bold">QUÊN MẬT KHẨU</h3>
        <p class="text-muted">Lấy lại quyền kiểm soát tài khoản của bạn</p>
      </div>

      <form v-if="step === 1" @submit.prevent="handleCheckEmail">
        <div class="mb-4">
          <label class="form-label fw-semibold">Nhập Email đã đăng ký</label>
          <input
            type="email"
            v-model="email"
            class="form-control"
            placeholder="admin@example.com"
            required
          />
        </div>
        <button type="submit" class="btn btn-primary w-100 fw-bold" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          Gửi mã OTP xác nhận
        </button>
        <div class="text-center mt-3">
          <router-link to="/login" class="text-decoration-none text-muted"
            >&larr; Quay lại đăng nhập</router-link
          >
        </div>
      </form>

      <form v-if="step === 2" @submit.prevent="verifyOTP">
        <div class="alert alert-success text-center py-2 mb-4">
          Mã OTP 6 số đã được gửi đến<br /><strong>{{ email }}</strong>
        </div>
        <div class="mb-4">
          <label class="form-label fw-semibold">Nhập mã OTP</label>
          <input
            type="text"
            v-model="inputOtp"
            class="form-control text-center fs-4 fw-bold shadow-sm"
            placeholder="------"
            maxlength="6"
            required
          />
        </div>
        <button type="submit" class="btn btn-success w-100 fw-bold">Xác thực OTP</button>
      </form>

      <form v-if="step === 3" @submit.prevent="handleResetPassword">
        <div class="mb-3">
          <label class="form-label fw-semibold">Mật khẩu mới</label>
          <input type="password" v-model="newPassword" class="form-control" required />
        </div>
        <div class="mb-4">
          <label class="form-label fw-semibold">Xác nhận Mật khẩu mới</label>
          <input type="password" v-model="confirmPassword" class="form-control" required />
        </div>
        <button type="submit" class="btn btn-warning w-100 fw-bold text-dark" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
          Đổi mật khẩu & Đăng nhập
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import emailjs from '@emailjs/browser'

const router = useRouter()

// Các biến quản lý trạng thái
const step = ref(1)
const isLoading = ref(false)
const email = ref('')
const inputOtp = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

// Các biến lưu trữ ngầm
const generatedOtp = ref('')
const targetUserId = ref(null)

// Bước 1: Kiểm tra Email và Gửi OTP
const handleCheckEmail = async () => {
  isLoading.value = true
  try {
    // Tìm user có email tương ứng trong db.json
    const response = await axios.get(`http://localhost:3000/users?email=${email.value}`)

    if (response.data.length === 0) {
      Swal.fire('Lỗi', 'Email này chưa từng đăng ký trên hệ thống!', 'error')
      isLoading.value = false
      return
    }

    targetUserId.value = response.data[0].id // Lưu lại ID của user để lát đổi pass

    // Random ra 1 mã OTP 6 số
    generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString()

    // GỌI EMAILJS ĐỂ GỬI MAIL (SẾP PHẢI THAY MÃ CỦA SẾP VÀO ĐÂY)
    await emailjs.send(
      'service_65xya5u', // Thay bằng Service ID của sếp
      'template_a63e1vv', // Thay bằng Template ID của sếp
      {
        to_email: email.value, // Gửi đến email sếp nhập
        otp: generatedOtp.value, // Truyền biến {{otp}} vào nội dung mail
      },
      'Zjm65dyIcuEbthcT3', // Thay bằng Public Key của sếp
    )

    // Gửi thành công thì chuyển sang form nhập OTP
    step.value = 2
  } catch (error) {
    console.error(error)
    Swal.fire('Lỗi', 'Không thể gửi email lúc này. Vui lòng thử lại!', 'error')
  } finally {
    isLoading.value = false
  }
}

// Bước 2: Kiểm tra OTP do sếp nhập
const verifyOTP = () => {
  if (inputOtp.value === generatedOtp.value) {
    step.value = 3 // Khớp thì sang bước đổi pass
  } else {
    Swal.fire('Sai rồi', 'Mã OTP không chính xác!', 'error')
  }
}

// Bước 3: Cập nhật mật khẩu mới lên db.json
const handleResetPassword = async () => {
  if (newPassword.value !== confirmPassword.value) {
    Swal.fire('Lỗi', 'Mật khẩu xác nhận không khớp!', 'warning')
    return
  }

  isLoading.value = true
  try {
    // Dùng PATCH để cập nhật đúng thuộc tính password của user đó
    await axios.patch(`http://localhost:3000/users/${targetUserId.value}`, {
      password: newPassword.value,
    })

    await Swal.fire({
      icon: 'success',
      title: 'Hoàn tất',
      text: 'Mật khẩu đã được thiết lập lại!',
      timer: 2000,
      showConfirmButton: false,
    })
    router.push('/login') // Đổi xong đá văng về trang đăng nhập
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể đổi mật khẩu!', 'error')
  } finally {
    isLoading.value = false
  }
}
</script>
