# IALY 3D GIS – Quản lý công trình và đường dây 500 kV

Ứng dụng web GIS (React + TypeScript + Vite) quản lý 3 công trình (Nhà máy Thủy điện Ialy, IMR, Trạm biến áp 500 kV mở rộng), 3 tuyến đường dây T1–T3 và 21 hồ sơ cột. Giao diện và chức năng chuyển nguyên từ bản Claude Artifact.

## Chạy thử trên máy
Yêu cầu: Node.js 18 trở lên.

```bash
npm install
npm run dev        # mở địa chỉ hiển thị trong terminal (thường http://localhost:5173)
```

Kiểm tra và build:

```bash
npm run typecheck  # kiểm tra kiểu TypeScript
npm run build      # tạo thư mục dist/
npm run preview    # xem thử bản build
```

## Triển khai lên GitHub và Vercel
1. Tạo repository mới trên GitHub, rồi:
   ```bash
   git init && git add . && git commit -m "IALY 3D GIS"
   git branch -M main
   git remote add origin https://github.com/<tài-khoản>/<tên-repo>.git
   git push -u origin main
   ```
2. Vào https://vercel.com/new, chọn repository vừa tạo. Vercel tự nhận Vite; `vercel.json` đã đặt sẵn `npm run build` và thư mục `dist`.
3. Bấm **Deploy**. Không cần cấu hình biến môi trường.

## Biến môi trường
Không có biến nào bắt buộc. `.env.example` chỉ ghi chú: nếu sau này gắn backend, chỉ đưa giá trị công khai vào biến `VITE_*`; không đặt khóa bí mật vì mọi biến `VITE_*` đều nằm trong mã chạy trên trình duyệt.

## Lưu trữ dữ liệu – đọc kỹ
- **Hiện tại chỉ lưu cục bộ**: toàn bộ hồ sơ lưu trong `localStorage` của từng trình duyệt (khóa `ialy3d_v1`). Hai máy khác nhau KHÔNG thấy dữ liệu của nhau. Xóa dữ liệu trình duyệt sẽ mất dữ liệu nếu chưa sao lưu.
- Góc dưới bản đồ hiện “⚠ Chỉ lưu trên máy này”.
- Ảnh tải lên được nén (tối đa 900 px) và lưu cùng hồ sơ trong trình duyệt; dung lượng localStorage khoảng 5 MB nên chỉ phù hợp số ít ảnh.
- **Sao lưu / Khôi phục** (nút “Sao lưu”): sao chép JSON để lưu thành file, và dán lại để khôi phục. Nên sao lưu định kỳ.
- **Xuất CSV**: Quản lý dữ liệu → Xuất danh sách cột.
- **Muốn dùng chung nhiều máy** cần backend (Firebase/Firestore, Supabase, API riêng…). Bộ máy đã có sẵn lớp đồng bộ theo giao diện `db` (collection/doc/onSnapshot/set/delete), `assets` (upload/delete) và `user` (can). Viết adapter trong `src/services/platform.ts` để trả về các đối tượng đó là bật được đồng bộ; khi đó trạng thái đổi thành “☁ Đã đồng bộ”. Quy tắc bảo mật (ai được ghi) phải đặt ở phía backend, không đặt trong mã trình duyệt. Phần này chưa được cấu hình hay kiểm thử.

## Bản đồ
- Nền ảnh vệ tinh ArcGIS World Imagery (không cần API key). Nếu tải ảnh thất bại, ứng dụng hiện thông báo và dùng nền lưới tọa độ dự phòng.
- Đây là bản đồ 2D (SVG, chiếu Web Mercator). Chưa có chế độ 3D và chưa có địa hình thực.
- Đường dây chỉ minh họa vị trí tuyến; không suy diễn chiều cao cột, độ võng hay thông số thiết kế.

## Cấu trúc
```
index.html            vỏ trang
src/main.tsx          điểm vào React
src/App.tsx           bố cục + khởi tạo bản đồ một lần
src/components/       Header, Sidebar, MapView, Overlays
src/engine/app.ts     bộ máy bản đồ, hồ sơ, lưu trữ (chuyển từ Artifact)
src/data/seed.ts      dữ liệu 3 công trình, 3 tuyến, 21 cột (có kiểu)
src/types.ts          kiểu dữ liệu
src/services/platform.ts   điểm nối backend/kho ảnh (hiện trả về null)
src/styles.css        giao diện
```
Lưu ý: `src/engine/app.ts` dùng `// @ts-nocheck` vì được chuyển nguyên từ mã JavaScript của bản Artifact; các phần còn lại kiểm tra kiểu nghiêm ngặt. Dần dần có thể tách engine thành component React có kiểu đầy đủ.
