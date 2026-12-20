# IALY 3D GIS – Quản lý công trình và đường dây 500 kV

Ứng dụng web GIS (React + TypeScript + Vite) quản lý công trình, tuyến đường dây 500 kV, trụ, thiết bị, kiểm tra, khiếm khuyết và công việc sửa chữa. Chuyển từ bản chạy trên Claude Artifact (bản ngày 20/12/2026).

## Dữ liệu mẫu hiện có
- 3 công trình: Nhà máy Thủy điện Ialy (NMTĐ IALY), Nhà máy Thủy điện Ialy mở rộng (NMTĐ IALY MR), Trạm biến áp 500 kV (TRẠM 500KV TĐ IALY).
- 3 tuyến: **ĐDK 1L**, **ĐDK 2L**, **ĐDK 575** (trước đây T1, T2, T3), 21 hồ sơ trụ: Xà Pooc tích (đầu/cuối), 1L1–1L6, 2L1–2L6, VT1–VT5.
- Thông số kỹ thuật của tuyến và trụ nhập theo tài liệu "thông số đường dây 500kV" (xem `src/data/seed.ts`).
- Ảnh nền vệ tinh tĩnh và ảnh 3 công trình: `public/images/`.

## Chạy thử trên máy
Yêu cầu Node.js 18 trở lên.
```bash
npm install
npm run dev        # mở địa chỉ hiển thị trong terminal (thường http://localhost:5173)
npm run typecheck  # kiểm tra kiểu TypeScript
npm run build      # tạo thư mục dist/
npm run preview    # xem thử bản build
```

## Triển khai GitHub + Vercel
1. Tạo repository trên GitHub, rồi `git init && git add . && git commit -m "IALY 3D GIS" && git branch -M main && git remote add origin <URL> && git push -u origin main`.
2. Vào https://vercel.com/new, chọn repository, bấm **Deploy** (đã có `vercel.json`, không cần biến môi trường).

## Biến môi trường
Không có biến nào bắt buộc. Không đặt khóa bí mật vào biến `VITE_*` vì chúng nằm trong mã chạy trên trình duyệt.

## Lưu trữ – đọc kỹ
- **Hiện chỉ lưu cục bộ**: hồ sơ lưu trong `localStorage` của từng trình duyệt (khóa `ialy3d_v1`); các máy KHÔNG thấy dữ liệu của nhau. Góc dưới bản đồ hiện "⚠ Chỉ lưu trên máy này".
- Ảnh tải lên (kiểm tra, công trình) được nén và lưu cùng hồ sơ trong trình duyệt; dung lượng khoảng 5 MB nên chỉ phù hợp số ít ảnh.
- **Sao lưu / Khôi phục** (nút "Sao lưu"): sao chép JSON để lưu file và dán lại để khôi phục. **Xuất CSV**: Quản lý dữ liệu → Xuất danh sách cột. Nên sao lưu định kỳ.
- Muốn dùng chung nhiều máy cần backend (Firebase, Supabase, API riêng…). Bộ máy có sẵn lớp đồng bộ theo giao diện `db`, `assets`, `user`; viết adapter tại `src/services/platform.ts` để bật (chưa cấu hình, chưa thử với backend thật). Quy tắc quyền ghi phải đặt ở backend.
- Khôi phục bản sao lưu từ trang Claude cũ: dữ liệu vào bình thường (mã T1/T2/T3 cũ tự đổi sang ĐDK 1L/2L/575); ảnh tải lên riêng trên trang cũ nằm trong kho Claude nên sẽ không hiện, riêng 3 ảnh công trình mặc định được giữ.

## Bản đồ
- Nền ảnh vệ tinh tĩnh (căn tọa độ theo trạm Ialy và trạm 500 kV, hướng Bắc ở trên) và ảnh ArcGIS World Imagery trực tuyến (không cần API key) phủ lên khi tải được. Khi trên máy chủ riêng tải được ArcGIS thì ảnh trực tuyến sẽ hiện trên ảnh tĩnh.
- Bản đồ 2D (SVG, Web Mercator), chưa có 3D và địa hình. Đường dây chỉ minh họa vị trí tuyến.
- Ảnh nền được chụp từ nguồn bản đồ trực tuyến của bên thứ ba: kiểm tra điều khoản sử dụng trước khi công bố rộng rãi.

## Cấu trúc
```
index.html            vỏ trang
public/images/        ảnh nền tĩnh và ảnh công trình
src/main.tsx          điểm vào React
src/App.tsx           bố cục + khởi tạo bản đồ một lần
src/components/       Header, Sidebar, MapView, Overlays
src/engine/app.ts     bộ máy bản đồ, hồ sơ, kiểm tra, công việc (chuyển từ Artifact)
src/data/seed.ts      dữ liệu mẫu + bộ đổi tên/thông số theo tài liệu
src/types.ts          kiểu dữ liệu
src/services/platform.ts   điểm nối backend/kho ảnh (hiện trả về null)
src/styles.css        giao diện
```
`src/engine/app.ts` và `src/data/seed.ts` dùng `// @ts-nocheck` vì chuyển nguyên từ JavaScript của bản Artifact; phần còn lại kiểm tra kiểu nghiêm ngặt.
