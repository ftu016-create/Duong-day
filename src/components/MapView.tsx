import * as eng from '../engine/app';

// [khóa lớp, nhãn, bật mặc định]
const layers: [string, string, boolean][] = [
  ['works', 'Công trình', true], ['poles', 'Cột điện', true], ['line', 'Tuyến đường dây', true],
  ['labels', 'Nhãn tên cột', true], ['cond', 'Tô màu theo tình trạng', false],
];

export default function MapView() {
  return (
    <div id="map">
      <svg id="sv"><g id="tiles" /><g id="ov" /></svg>
      <div className="tools">
        <button title="Phóng to" onClick={() => eng.zoom(1.5)}>＋</button>
        <button title="Thu nhỏ" onClick={() => eng.zoom(1 / 1.5)}>－</button>
        <button title="Định vị toàn bộ công trình" onClick={() => eng.fit(true)}>◎</button>
      </div>
      <div className="lay">
        <b style={{ fontSize: 11, color: 'var(--ac)' }}>LỚP DỮ LIỆU</b>
        {layers.map(([k, label, on]) => (
          <label key={k}>
            <input type="checkbox" defaultChecked={on} onChange={(e) => eng.setLayer(k, e.currentTarget.checked)} />
            {label}
          </label>
        ))}
      </div>
      <div id="warn" /><div id="pop" /><div id="ctx" />
      <div className="bar">
        <span id="cur">Vĩ độ, Kinh độ: —</span><span id="scl" /><span id="stat" />
        <span id="syn" title="Trạng thái đồng bộ dữ liệu" />
      </div>
      <div id="pn" />
    </div>
  );
}
