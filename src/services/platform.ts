/**
 * Điểm nối với nền tảng lưu trữ ngoài (cơ sở dữ liệu dùng chung, kho ảnh, thông tin người dùng).
 * Bản độc lập CHƯA cấu hình backend nên mọi capability đều trả về null:
 *  - dữ liệu chỉ lưu trong localStorage của từng trình duyệt (trạng thái "Chỉ lưu trên máy này");
 *  - ảnh được nén và lưu cùng hồ sơ trong trình duyệt.
 * Muốn đồng bộ nhiều máy: viết adapter cho 'db' (collection/doc/onSnapshot/set/delete),
 * 'assets' (upload/delete) và 'user' (can) rồi trả về ở đây — xem README.
 */
export type Capability = 'db' | 'assets' | 'user';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const platform: { use(name: Capability): Promise<any | null> } = {
  async use() {
    return null;
  },
};
