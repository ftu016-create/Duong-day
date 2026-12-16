import * as eng from '../engine/app';

/** Hộp thoại (modal) và thông báo nhanh (toast) dùng chung cho toàn ứng dụng. */
export default function Overlays() {
  return (
    <>
      <div id="mod" onClick={(e) => { if (e.target === e.currentTarget) eng.cm(); }}>
        <div className="box" id="mb" />
      </div>
      <div id="toast" />
    </>
  );
}
