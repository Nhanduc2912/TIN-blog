<template>
  <div
    class="card border-0 shadow-sm rounded-4 sticky-top d-none d-lg-block"
    style="top: 85px; z-index: 10"
  >
    <div class="card-body p-4">
      <ul class="nav flex-column gap-2">
        <li class="nav-item">
          <router-link
            to="/home"
            class="nav-link text-dark fw-bold fs-5 rounded-3 px-3 py-2 menu-item"
            exact-active-class="active-menu"
          >
            Trang chủ
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            to="/friends"
            class="nav-link text-dark fw-bold fs-5 rounded-3 px-3 py-2 menu-item"
            exact-active-class="active-menu"
          >
            Bạn bè
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            to="/support"
            class="nav-link text-dark fw-bold fs-5 rounded-3 px-3 py-2 menu-item"
            exact-active-class="active-menu"
          >
            Hỗ trợ
          </router-link>
        </li>
        <li class="nav-item">
          <router-link
            to="/profile"
            class="nav-link text-dark fw-bold fs-5 rounded-3 px-3 py-2 menu-item"
            exact-active-class="active-menu"
          >
            Hồ sơ
          </router-link>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
// Không cần hàm alertFeature nữa vì các nút đã được gắn link thật
</script>

<style scoped>
.menu-item:hover {
  background-color: #f8f9fa;
  color: #0d6efd !important;
  transition: all 0.3s;
}
.active-menu {
  background-color: #e9ecef;
  color: #0d6efd !important;
}
</style>
