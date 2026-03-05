<template>
  <div class="form-wrapper px-4" style="max-width: 450px; width: 100%">
    <div class="text-end mb-4">
      <span class="text-muted">Đã có tài khoản? </span>
      <a
        href="#"
        @click.prevent="$emit('switchMode')"
        class="text-primary fw-bold text-decoration-none hover-underline"
      >
        Đăng nhập ngay
      </a>
    </div>

    <h2 class="fw-bold text-dark mb-2">Tạo Tài Khoản</h2>
    <p class="text-muted mb-4">Gia nhập cộng đồng TIN chỉ với 4 bước đơn giản.</p>

    <div class="progress mb-3" style="height: 6px">
      <div class="progress-bar bg-primary" :style="{ width: progressPercentage + '%' }"></div>
    </div>
    <div
      class="d-flex justify-content-between text-muted small mb-4 fw-semibold"
      style="font-size: 0.75rem"
    >
      <span :class="{ 'text-primary': step >= 1 }">1. Tài khoản</span>
      <span :class="{ 'text-primary': step >= 2 }">2. Email</span>
      <span :class="{ 'text-primary': step >= 3 }">3. Xác thực</span>
      <span :class="{ 'text-primary': step >= 4 }">4. Hồ sơ</span>
    </div>

    <form v-if="step === 1" @submit.prevent="handleStep1">
      <div class="mb-3">
        <label class="form-label fw-semibold text-dark">Tên đăng nhập</label>
        <input
          type="text"
          v-model="form.username"
          class="form-control form-control-lg bg-light border-0 custom-input"
          required
        />
      </div>
      <div class="mb-4">
        <label class="form-label fw-semibold text-dark">Mật khẩu</label>
        <input
          type="password"
          v-model="form.password"
          class="form-control form-control-lg bg-light border-0 custom-input"
          required
        />
      </div>
      <button
        type="submit"
        class="btn btn-primary btn-lg w-100 fw-bold rounded-3"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span> Tiếp tục ➔
      </button>
    </form>

    <form v-if="step === 2" @submit.prevent="handleStep2">
      <div class="mb-4">
        <label class="form-label fw-semibold text-dark">Email của bạn</label>
        <input
          type="email"
          v-model="form.email"
          class="form-control form-control-lg bg-light border-0 custom-input"
          placeholder=""
          required
        />
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-light border w-50 fw-bold rounded-3" @click="step = 1">
          Quay lại
        </button>
        <button type="submit" class="btn btn-primary w-50 fw-bold rounded-3" :disabled="isLoading">
          <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span> Gửi mã OTP
        </button>
      </div>
    </form>

    <form v-if="step === 3" @submit.prevent="handleStep3">
      <div
        class="alert alert-info py-2 text-center mb-4 border-0"
        style="background-color: #e1effe; color: #1e429f"
      >
        Mã 6 số đã được gửi đến <b>{{ form.email }}</b>
      </div>
      <div class="mb-4">
        <input
          type="text"
          v-model="inputOtp"
          class="form-control form-control-lg bg-light border-0 text-center fs-3 tracking-widest custom-input"
          placeholder="------"
          maxlength="6"
          required
        />
      </div>
      <div class="d-flex gap-2">
        <button type="button" class="btn btn-light border w-50 fw-bold rounded-3" @click="step = 2">
          Quay lại
        </button>
        <button type="submit" class="btn btn-success w-50 fw-bold rounded-3">Xác minh</button>
      </div>
    </form>

    <form v-if="step === 4" @submit.prevent="handleStep4">
      <div class="mb-3">
        <label class="form-label fw-semibold text-dark small">Họ và Tên</label>
        <input
          type="text"
          v-model="form.fullName"
          class="form-control bg-light border-0 custom-input"
          placeholder="Nhập tên hiển thị của bạn"
          required
        />
      </div>
      <div class="row g-2">
        <div class="col-6 mb-4">
          <label class="form-label fw-semibold text-dark small">Giới tính</label>
          <select v-model="form.gender" class="form-select bg-light border-0 custom-input" required>
            <option value="Nam">Nam</option>
            <option value="Nữ">Nữ</option>
            <option value="Khác">Khác</option>
          </select>
        </div>
        <div class="col-6 mb-4">
          <label class="form-label fw-semibold text-dark small">Ngày sinh</label>
          <input
            type="date"
            v-model="form.dob"
            class="form-control bg-light border-0 custom-input"
            required
          />
        </div>
      </div>
      <button
        type="submit"
        class="btn btn-primary btn-lg w-100 fw-bold rounded-3"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span> Hoàn tất Đăng
        ký
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, defineEmits } from 'vue'
import axios from 'axios'
import Swal from 'sweetalert2'
import emailjs from '@emailjs/browser'

const emit = defineEmits(['switchMode'])

const step = ref(1)
const isLoading = ref(false)
// Cập nhật chia cho 4 để thanh tiến trình chạy đúng
const progressPercentage = computed(() => (step.value / 4) * 100)
const inputOtp = ref('')
const generatedOtp = ref('')

const form = ref({ fullName: '', email: '', username: '', password: '', gender: 'Nam', dob: '' })

// Bước 1: Kiểm tra Tên đăng nhập
const handleStep1 = async () => {
  isLoading.value = true
  try {
    const checkUser = await axios.get(`http://localhost:3000/users?username=${form.value.username}`)
    if (checkUser.data.length > 0) {
      Swal.fire('Opps', 'Tên đăng nhập đã tồn tại, vui lòng chọn tên khác!', 'warning')
      return
    }
    step.value = 2 // Nếu chưa ai dùng thì qua bước 2
  } catch (error) {
    Swal.fire('Lỗi', 'Không thể kiểm tra dữ liệu lúc này', 'error')
  } finally {
    isLoading.value = false
  }
}

// Bước 2: Kiểm tra Email và Gửi OTP
const handleStep2 = async () => {
  isLoading.value = true
  try {
    const checkEmail = await axios.get(`http://localhost:3000/users?email=${form.value.email}`)
    if (checkEmail.data.length > 0) {
      Swal.fire('Opps', 'Email đã tồn tại trong hệ thống!', 'warning')
      return
    }

    generatedOtp.value = Math.floor(100000 + Math.random() * 900000).toString()
    await emailjs.send(
      'service_65xya5u',
      'template_a63e1vv',
      { to_email: form.value.email, otp: generatedOtp.value },
      'Zjm65dyIcuEbthcT3',
    )
    step.value = 3 // Gửi mail thành công thì qua bước nhập OTP
  } catch (e) {
    Swal.fire('Lỗi', 'Không gửi được OTP. Hãy kiểm tra lại email!', 'error')
  } finally {
    isLoading.value = false
  }
}

// Bước 3: Xác nhận OTP
const handleStep3 = () => {
  if (inputOtp.value === generatedOtp.value) {
    step.value = 4 // Mã đúng thì qua bước cuối
  } else {
    Swal.fire('Sai mã', 'OTP không chính xác!', 'error')
  }
}

// Bước 4: Lưu dữ liệu tạo tài khoản
const handleStep4 = async () => {
  isLoading.value = true
  try {
    const newUser = {
      ...form.value,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${form.value.username}`,
    }
    await axios.post('http://localhost:3000/users', newUser)
    await Swal.fire({
      icon: 'success',
      title: 'Tuyệt vời!',
      text: 'Tạo tài khoản thành công!',
      timer: 2000,
      showConfirmButton: false,
    })
    emit('switchMode') // Quay lại form đăng nhập
  } catch (e) {
    Swal.fire('Lỗi', 'Không thể tạo tài khoản', 'error')
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.custom-input {
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 0.95rem;
}
.custom-input:focus {
  box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.15);
  background-color: #fff !important;
  border: 1px solid #0d6efd !important;
}
.hover-underline:hover {
  text-decoration: underline !important;
}
.btn-primary {
  background-color: #1d4ed8;
  border-color: #1d4ed8;
  padding: 0.8rem;
}
.btn-primary:hover {
  background-color: #1e40af;
  border-color: #1e40af;
}
.tracking-widest {
  letter-spacing: 0.5em;
}
</style>
