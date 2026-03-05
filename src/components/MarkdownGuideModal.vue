<template>
  <div
    class="modal fade"
    id="markdownModal"
    tabindex="-1"
    aria-labelledby="markdownModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog modal-lg modal-dialog-scrollable">
      <div class="modal-content rounded-4 border-0 shadow">
        <div class="modal-header bg-light border-bottom-0 pb-3">
          <h5
            class="modal-title fw-bold text-primary d-flex align-items-center gap-2"
            id="markdownModalLabel"
          >
            <span class="fs-4">❓</span> Hướng dẫn nhanh Markdown
          </h5>
          <button
            type="button"
            class="btn-close shadow-none"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>

        <div class="modal-body p-4">
          <p class="text-muted mb-4">
            Sử dụng các cú pháp dưới đây để trang trí bài viết của bạn. Hệ thống sẽ tự động dịch
            chúng thành định dạng tương ứng.
          </p>

          <div class="table-responsive">
            <table class="table table-bordered table-hover align-middle mb-0">
              <thead class="table-light text-center">
                <tr>
                  <th style="width: 25%" class="py-3">Bạn muốn viết gì?</th>
                  <th style="width: 35%" class="py-3">Cú pháp (Bạn gõ)</th>
                  <th style="width: 40%" class="py-3">Kết quả</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="fw-semibold text-center text-dark">Tiêu đề (Heading)</td>
                  <td class="bg-light">
                    <code># Tiêu đề lớn</code><br />
                    <code>## Tiêu đề vừa</code><br />
                    <code>### Tiêu đề nhỏ</code>
                  </td>
                  <td>
                    <h4 class="mb-1 fw-bold">Tiêu đề lớn</h4>
                    <h5 class="mb-1 fw-bold">Tiêu đề vừa</h5>
                    <h6 class="mb-0 fw-bold">Tiêu đề nhỏ</h6>
                  </td>
                </tr>
                <tr>
                  <td class="fw-semibold text-center text-dark">In đậm & In nghiêng</td>
                  <td class="bg-light">
                    <code>**Chữ in đậm**</code><br />
                    <code>*Chữ in nghiêng*</code>
                  </td>
                  <td>
                    <strong>Chữ in đậm</strong><br />
                    <em>Chữ in nghiêng</em>
                  </td>
                </tr>
                <tr>
                  <td class="fw-semibold text-center text-dark">Danh sách (List)</td>
                  <td class="bg-light">
                    <code>- Dòng 1</code><br />
                    <code>- Dòng 2</code>
                  </td>
                  <td>
                    <ul class="mb-0 ps-3">
                      <li>Dòng 1</li>
                      <li>Dòng 2</li>
                    </ul>
                  </td>
                </tr>
                <tr>
                  <td class="fw-semibold text-center text-dark">Trích dẫn (Quote)</td>
                  <td class="bg-light"><code>> Lời hay ý đẹp.</code></td>
                  <td>
                    <blockquote
                      class="border-start border-4 border-primary ps-2 mb-0 text-muted fst-italic"
                    >
                      Lời hay ý đẹp.
                    </blockquote>
                  </td>
                </tr>
                <tr>
                  <td class="fw-semibold text-center text-dark">Chèn Link & Ảnh</td>
                  <td class="bg-light">
                    <code>[Tên Link](https://...)</code><br />
                    <code>![Tên Ảnh](link-anh.jpg)</code>
                  </td>
                  <td>
                    <a href="#" class="text-primary text-decoration-none fw-bold">Tên Link</a><br />
                    <span class="text-muted small">🖼️ Hiển thị ảnh</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="modal-footer border-top-0 bg-light pt-3">
          <button
            type="button"
            class="btn btn-primary rounded-pill fw-bold px-4"
            data-bs-dismiss="modal"
          >
            Đã hiểu & Quay lại viết bài
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Component này chỉ chứa giao diện Modal, Bootstrap sẽ tự động lo phần đóng/mở qua các thuộc tính data-bs-*
</script>

<style scoped>
code {
  color: #d63384;
  word-wrap: break-word;
}
</style>
