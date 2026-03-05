<template>
  <div class="bg-light min-vh-100 d-flex justify-content-center align-items-center py-5">
    <div class="card shadow-lg border-0 rounded-4" style="max-width: 500px; width: 100%">
      <div class="card-header bg-white border-bottom-0 pt-4 pb-0 text-center">
        <h3 class="fw-bold text-primary">TẠO TÀI KHOẢN TIN</h3>
        <p class="text-muted small">Tham gia mạng xã hội lớn nhất hành tinh</p>
      </div>

      <div class="card-body p-4 pt-2">
        <div class="progress mb-4" style="height: 8px">
          <div
            class="progress-bar progress-bar-striped progress-bar-animated bg-primary"
            role="progressbar"
            :style="{ width: progressPercentage + '%' }"
          ></div>
        </div>
        <div class="d-flex justify-content-between text-muted small mb-4 fw-semibold">
          <span :class="{ 'text-primary': step >= 1 }">1. Xác thực Email</span>
          <span :class="{ 'text-primary': step >= 2 }">2. Nhập mã OTP</span>
          <span :class="{ 'text-primary': step >= 3 }">3. Hoàn tất</span>
        </div>

        <form v-if="step === 1" @submit.prevent="handleStep1">
          <div class="mb-3">
            <label class="form-label fw-semibold">Họ và Tên của bạn</label>
            <input
              type="text"
              v-model="form.fullName"
              class="form-control"
              placeholder="Ví dụ: Nguyễn Văn A"
              required
            />
          </div>
          <div class="mb-4">
            <label class="form-label fw-semibold">Địa chỉ Email</label>
            <input
              type="email"
              v-model="form.email"
              class="form-control"
              placeholder="Email để nhận mã OTP..."
              required
            />
          </div>
          <button
            type="submit"
            class="btn btn-primary w-100 fw-bold rounded-pill"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
            Tiếp tục & Gửi mã OTP
          </button>
        </form>

        <form v-if="step === 2" @submit.prevent="handleStep2">
          <div class="alert alert-info text-center py-2 mb-4">
            Mã xác minh 6 số đã được gửi đến<br /><strong>{{ form.email }}</strong>
          </div>
          <div class="mb-4">
            <label class="form-label fw-semibold">Nhập mã OTP</label>
            <input
              type="text"
              v-model="inputOtp"
              class="form-control text-center fs-3 fw-bold tracking-widest"
              placeholder="------"
              maxlength="6"
              required
            />
          </div>
          <div class="d-flex gap-2">
            <button type="button" class="btn btn-light fw-bold w-50 rounded-pill" @click="step = 1">
              Quay lại
            </button>
            <button type="submit" class="btn btn-success fw-bold w-50 rounded-pill">
              Xác minh
            </button>
          </div>
        </form>

        <form v-if="step === 3" @submit.prevent="handleStep3">
          <div class="row">
            <div class="col-6 mb-3">
              <label class="form-label fw-semibold">Tên đăng nhập</label>
              <input type="text" v-model="form.username" class="form-control" required />
            </div>
            <div class="col-6 mb-3">
              <label class="form-label fw-semibold">Mật khẩu</label>
              <input type="password" v-model="form.password" class="form-control" required />
            </div>
          </div>

          <div class="row">
            <div class="col-6 mb-4">
              <label class="form-label fw-semibold">Giới tính</label>
              <select v-model="form.gender" class="form-select" required>
                <option value="" disabled>Chọn...</option>
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
                <option value="Khác">Khác</option>
              </select>
            </div>
            <div class="col-6 mb-4">
              <label class="form-label fw-semibold">Ngày sinh</label>
              <input type="date" v-model="form.dob" class="form-control" required />
            </div>
          </div>

          <button
            type="submit"
            class="btn btn-primary w-100 fw-bold rounded-pill"
            :disabled="isLoading"
          >
            <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
            Hoàn tất Đăng ký
          </button>
        </form>
      </div>

      <div class="card-footer bg-white border-0 pb-4 text-center">
        <p class="mb-0 text-muted">
          Đã có tài khoản?
          <router-link to="/login" class="text-primary fw-bold text-decoration-none"
            >Đăng nhập</router-link
          >
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'
import emailjs from '@emailjs/browser'

const router = useRouter()

// Quản lý trạng thái UI
const step = ref(1)
const isLoading = ref(false)
const progressPercentage = computed(() => (step.value / 3) * 100)

// Quản lý dữ liệu Form
const inputOtp = ref('')
const generatedOtp = ref('')
const form = ref({
  fullName: '',
  email: '',
  username: '',
  password: '',
  gender: '',
  dob: '',
})

// BƯỚC 1: Kiểm tra Email trùng lặp & Gửi OTP
const handleStep1 = async () => {
  isLoading.value = true
  try {
    // Check xem email đã tồn tại trong DB chưa
    const response = await axios.get(`http://localhost:3000/users?email=${form.value.email}`)
    if (response.data.length > 0) {
      Swal.fire('Opps!', 'Email này đã được sử dụng. Vui lòng chọn email khác!', 'warning')
      return
    }

    // Tạo OTP ngẫu nhiên
    generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString()

    // GỌI EMAILJS (BẠN NHỚ THAY MÃ CỦA BẠN VÀO NHÉ)
    await emailjs.send(
      'service_65xya5u', // Thay bằng Service ID của sếp
      'template_a63e1vv',
      {
        to_email: form.value.email,
        otp: generatedOtp.value,
      },
      'Zjm65dyIcuEbthcT3',
    )
    step.value = 2 // Chuyển sang bước nhập OTP
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể gửi OTP. Hãy kiểm tra cấu hình EmailJS!', 'error')
  } finally {
    isLoading.value = false
  }
}

// BƯỚC 2: Kiểm tra OTP
const handleStep2 = () => {
  if (inputOtp.value === generatedOtp.value) {
    step.value = 3 // Khớp thì cho qua bước cuối
  } else {
    Swal.fire('Sai mã', 'Mã OTP không chính xác, vui lòng thử lại!', 'error')
  }
}

// BƯỚC 3: Lưu dữ liệu vào Database
const handleStep3 = async () => {
  isLoading.value = true
  try {
    // Check username trùng lặp
    const checkUser = await axios.get(`http://localhost:3000/users?username=${form.value.username}`)
    if (checkUser.data.length > 0) {
      Swal.fire('Opps!', 'Tên đăng nhập đã có người sử dụng!', 'warning')
      isLoading.value = false
      return
    }

    // Gom dữ liệu để tạo User mới (Tạo Avatar tự động dựa trên Tên đăng nhập)
    const newUser = {
      ...form.value,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${form.value.username}`,
    }

    await axios.post('http://localhost:3000/users', newUser)

    await Swal.fire({
      icon: 'success',
      title: 'Tuyệt vời!',
      text: 'Tài khoản của bạn đã được tạo thành công!',
      timer: 2000,
      showConfirmButton: false,
    })

    router.push('/login')
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể tạo tài khoản lúc này!', 'error')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.tracking-widest {
  letter-spacing: 0.5em;
}
</style>
