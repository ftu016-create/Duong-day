import * as eng from '../engine/app';

export default function Header() {
  return (
    <header>
      <div className="logo">IALY <b>3D GIS</b></div>
      <div className="sub">QUẢN LÝ CÔNG TRÌNH VÀ ĐƯỜNG DÂY 500 kV</div>
      <input
        type="search" id="q" placeholder="Tìm mã cột, thiết bị, tuyến…"
        onInput={(e) => eng.setFilt(e.currentTarget.value)}
        onKeyDown={(e) => { if (e.key === 'Enter') eng.goFirst(); }}
      />
      <span style={{ flex: 1 }} />
      <button onClick={() => eng.fs()}>⛶ Toàn màn hình</button>
      <button onClick={() => eng.toggleSide()}>☰ Danh sách</button>
      <button className="pr" onClick={() => eng.dash()}>📊 Tổng quan</button>
      <button onClick={() => eng.mgmt()}>🗂 Quản lý dữ liệu</button>
      <button className="pr" onClick={() => eng.bk()}>💾 Sao lưu</button>
    </header>
  );
}
