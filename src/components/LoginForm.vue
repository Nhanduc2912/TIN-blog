<template>
  <div class="form-wrapper px-4" style="max-width: 420px; width: 100%">
    <h2 class="fw-bold text-dark mb-4">Đăng Nhập</h2>

    <form @submit.prevent="handleLogin">
      <div class="mb-4">
        <label class="form-label fw-semibold text-dark">Tên đăng nhập hoặc Email</label>
        <input
          type="text"
          v-model="loginId"
          class="form-control form-control-lg bg-light border-0 custom-input"
          placeholder="email@gmail.com"
          required
        />
      </div>

      <div class="mb-2">
        <div class="d-flex justify-content-between align-items-center">
          <label class="form-label fw-semibold text-dark mb-0">Mật khẩu</label>
          <router-link
            to="/forgot-password"
            class="text-primary text-decoration-none small fw-semibold hover-underline"
          >
            Quên mật khẩu?
          </router-link>
        </div>
        <input
          type="password"
          v-model="password"
          class="form-control form-control-lg bg-light border-0 custom-input mt-2"
          placeholder=""
          required
        />
      </div>

      <div
        v-if="errorMessage"
        class="alert alert-danger py-2 text-center border-0 rounded-3 mb-4"
        style="background-color: #fde8e8; color: #c81e1e"
      >
        {{ errorMessage }}
      </div>

      <button
        type="submit"
        class="btn btn-primary btn-lg w-100 fw-bold rounded-3 mb-4"
        :disabled="isLoading"
      >
        <span v-if="isLoading" class="spinner-border spinner-border-sm me-2"></span>
        {{ isLoading ? 'Đang xác thực...' : 'Đăng Nhập ➔' }}
      </button>
      <div class="text-center mb-5">
        <span class="text-muted">Chưa có tài khoản? </span>
        <a
          href="#"
          @click.prevent="$emit('switchMode')"
          class="text-primary fw-bold text-decoration-none hover-underline"
        >
          Đăng ký miễn phí
        </a>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, defineEmits } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2'

defineEmits(['switchMode']) // Khai báo sự kiện đổi form

const router = useRouter()
const loginId = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref('')

const handleLogin = async () => {
  isLoading.value = true
  errorMessage.value = ''
  try {
    const response = await axios.get('http://localhost:3000/users')
    const matchedUser = response.data.find(
      (u) =>
        (u.username === loginId.value.trim() || u.email === loginId.value.trim()) &&
        u.password === password.value,
    )

    if (matchedUser) {
      const userToSave = { ...matchedUser }
      delete userToSave.password
      localStorage.setItem('tin_user', JSON.stringify(userToSave))
      await Swal.fire({
        icon: 'success',
        title: 'Thành công!',
        timer: 1500,
        showConfirmButton: false,
      })
      router.push('/home')
    } else {
      errorMessage.value = 'Email hoặc mật khẩu không đúng.'
    }
  } catch (error) {
    errorMessage.value = 'Lỗi kết nối máy chủ.'
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.custom-input {
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 1rem;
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
</style>
