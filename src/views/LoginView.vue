<template>
  <div class="container-fluid p-0 vh-100">
    <div class="row g-0 h-100">
      <div
        class="col-lg-6 d-none d-lg-flex flex-column justify-content-center align-items-start p-5 brand-pane transition-all"
      >
        <div class="ms-xl-5 ps-xl-5">
          <h1 class="display-3 fw-bold text-white mb-3">
            {{ currentMode === 'login' ? 'Welcome back,' : 'Join us,' }}<br />
            <span class="text-primary">TIN. </span>
          </h1>
          <p class="fs-5 text-light opacity-75" style="max-width: 480px; line-height: 1.6">
            {{
              currentMode === 'login'
                ? 'Sáng tạo bài viết tiếp theo của bạn, kết nối với cộng đồng và lan tỏa tầm ảnh hưởng — tất cả hội tụ tại một nơi.'
                : 'Tạo tài khoản ngay hôm nay để bắt đầu chia sẻ câu chuyện của bạn với hàng ngàn người dùng khác trên khắp thế giới.'
            }}
          </p>
        </div>
      </div>

      <div
        class="col-12 col-lg-6 d-flex align-items-center justify-content-center bg-white position-relative overflow-hidden"
      >
        <LoginForm v-if="currentMode === 'login'" @switchMode="currentMode = 'register'" />

        <RegisterForm v-else @switchMode="currentMode = 'login'" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LoginForm from '../components/LoginForm.vue'
import RegisterForm from '../components/RegisterForm.vue'

// Quản lý trạng thái xem đang ở màn hình nào: 'login' hoặc 'register'
const currentMode = ref('login')
</script>

<style scoped>
.brand-pane {
  background-color: #111827;
}
.transition-all {
  transition: all 0.3s ease-in-out;
}
</style>
