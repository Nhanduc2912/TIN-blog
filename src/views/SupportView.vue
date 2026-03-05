<template>
  <div class="bg-light min-vh-100 pb-5">
    <Navbar />

    <div class="container-fluid px-xl-5 mt-4">
      <div class="row justify-content-center">
        <div class="col-lg-3 col-xl-2 mb-4">
          <Sidebar />
        </div>

        <div class="col-lg-9 col-xl-8">
          <div class="card shadow-sm border-0 rounded-4 mb-4">
            <div class="card-header bg-white border-bottom-0 pt-4 pb-2">
              <h4 class="fw-bold text-primary mb-0">❓ Trung tâm Hỗ trợ & Hướng dẫn</h4>
            </div>

            <div class="card-body p-4">
              <p class="text-muted fs-5 mb-4">
                Mạng xã hội TIN hỗ trợ công cụ soạn thảo <strong>Markdown</strong>. Dưới đây là bảng
                hướng dẫn nhanh các cú pháp phổ biến giúp bài viết của bạn trở nên sinh động, rõ
                ràng và chuyên nghiệp hơn.
              </p>

              <div class="table-responsive">
                <table class="table table-bordered table-hover align-middle mb-0">
                  <thead class="table-light text-center">
                    <tr>
                      <th style="width: 25%" class="py-3">Bạn muốn viết gì?</th>
                      <th style="width: 35%" class="py-3">Cú pháp (Bạn gõ)</th>
                      <th style="width: 40%" class="py-3">Kết quả (Người xem thấy)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td class="fw-semibold text-center text-dark">Tiêu đề (Heading)</td>
                      <td class="bg-light">
                        <code># Tiêu đề lớn nhất (H1)</code><br />
                        <code>## Tiêu đề vừa (H2)</code><br />
                        <code>### Tiêu đề nhỏ (H3)</code>
                      </td>
                      <td>
                        <h1 class="mb-1">Tiêu đề lớn nhất</h1>
                        <h2 class="mb-1">Tiêu đề vừa</h2>
                        <h3 class="mb-0">Tiêu đề nhỏ</h3>
                      </td>
                    </tr>

                    <tr>
                      <td class="fw-semibold text-center text-dark">In đậm & In nghiêng</td>
                      <td class="bg-light">
                        <code>**Chữ in đậm**</code><br />
                        <code>*Chữ in nghiêng*</code><br />
                        <code>***Đậm và nghiêng***</code>
                      </td>
                      <td>
                        <strong>Chữ in đậm</strong><br />
                        <em>Chữ in nghiêng</em><br />
                        <strong><em>Đậm và nghiêng</em></strong>
                      </td>
                    </tr>

                    <tr>
                      <td class="fw-semibold text-center text-dark">Danh sách (List)</td>
                      <td class="bg-light">
                        <code>- Dòng thứ nhất</code><br />
                        <code>- Dòng thứ hai</code><br /><br />
                        <code>1. Bước một</code><br />
                        <code>2. Bước hai</code>
                      </td>
                      <td>
                        <ul class="mb-2">
                          <li>Dòng thứ nhất</li>
                          <li>Dòng thứ hai</li>
                        </ul>
                        <ol class="mb-0">
                          <li>Bước một</li>
                          <li>Bước hai</li>
                        </ol>
                      </td>
                    </tr>

                    <tr>
                      <td class="fw-semibold text-center text-dark">Trích dẫn (Quote)</td>
                      <td class="bg-light"><code>> Đây là một câu nói hay.</code></td>
                      <td>
                        <blockquote
                          class="border-start border-4 border-primary ps-3 mb-0 text-muted fst-italic"
                        >
                          Đây là một câu nói hay.
                        </blockquote>
                      </td>
                    </tr>

                    <tr>
                      <td class="fw-semibold text-center text-dark">Chèn Link & Ảnh</td>
                      <td class="bg-light">
                        Chèn Link:<br />
                        <code>[Trang chủ Google](https://google.com)</code><br /><br />
                        Chèn Ảnh (Link online):<br />
                        <code>![Ảnh mèo](link-anh-con-meo.jpg)</code>
                      </td>
                      <td>
                        <a href="#" class="text-decoration-none fw-bold" @click.prevent
                          >Trang chủ Google</a
                        ><br /><br />
                        <div
                          class="border rounded p-2 text-center text-muted bg-light"
                          style="width: 100px"
                        >
                          <small>🖼️ Hiển thị hình ảnh</small>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div
                class="alert alert-info mt-4 border-0 shadow-sm d-flex gap-3 align-items-start"
                role="alert"
              >
                <span class="fs-2">💡</span>
                <div>
                  <h5 class="alert-heading fw-bold">Mẹo nhỏ cho bạn:</h5>
                  <p class="mb-0">
                    Trong màn hình <strong>Viết bài</strong> và <strong>Sửa bài viết</strong>, hệ
                    thống đã tích hợp sẵn tính năng
                    <strong>Xem trước trực tiếp (Live Preview)</strong>. Bạn cứ thoải mái gõ các cú
                    pháp Markdown ở khung soạn thảo bên trái, kết quả sẽ lập tức hiện ra ở khung bên
                    phải để bạn kiểm tra trước khi bấm nút đăng bài!
                  </p>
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
import Navbar from '../components/Navbar.vue'
import Sidebar from '../components/Sidebar.vue'
</script>

<style scoped>
/* Giúp chữ trong thẻ code hiển thị đẹp hơn */
code {
  color: #d63384;
  word-wrap: break-word;
}
</style>
