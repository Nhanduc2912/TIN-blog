<template>
  <div
    class="vh-100 d-flex flex-column justify-content-center align-items-center bg-light text-center px-3"
  >
    <h1
      class="display-1 fw-bold text-primary mb-0"
      style="font-size: 8rem; text-shadow: 4px 4px 0px #e9ecef"
    >
      404
    </h1>
    <p class="text-muted mb-4 fs-5" style="max-width: 500px">
      Đường dẫn Bạn đang tìm kiếm không tồn tại, đã bị xóa hoặc sếp gõ nhầm. Hệ thống không thể tìm
      thấy trang này!
    </p>
    <router-link to="/home" class="btn btn-primary btn-lg rounded-pill fw-bold px-5 shadow-sm">
      &larr; Đưa tôi về Trang chủ
    </router-link>
  </div>
</template>
