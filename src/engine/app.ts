// @ts-nocheck
/* IALY 3D GIS – bộ máy bản đồ/hồ sơ, chuyển nguyên logic từ bản Claude Artifact.
   Các hàm được gắn vào window vì giao diện sinh động dùng thuộc tính onclick/onchange trong HTML.
   Dữ liệu mẫu: ../data/seed.ts · Giao diện tĩnh: ../components · Nền tảng/backend: ../services/platform.ts */
import {seed,today} from '../data/seed';
import {platform} from '../services/platform';

const $=id=>document.getElementById(id),esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const Z=256*Math.pow(2,17),RAD=Math.PI/180;
const wx=lo=>(lo+180)/360*Z,wy=la=>(1-Math.log(Math.tan(la*RAD)+1/Math.cos(la*RAD))/Math.PI)/2*Z;
const ix=x=>x/Z*360-180,iy=y=>180/Math.PI*Math.atan(Math.sinh(Math.PI*(1-2*y/Z)));
const KEY='ialy3d_v1';
function load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&d.works&&d.routes&&d.poles){d.works.forEach(w=>{if(w.id=='CT-TBA500')w.id='CT Trạm 500kv'});d.poles.forEach(p=>(p.images||[]).forEach(m=>{if(m.cat=='insp')m.cat='real'}));const t=d.poles.find(p=>p.id=='T2-8');if(t&&t.lat==null&&t.lon==null){t.lat=14.20908991578518;t.lon=107.80789349840369;t.updated=today()}return d}}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){if(!DB)toast('Không lưu được (bộ nhớ đầy hoặc bị chặn). Hãy dùng Sao lưu.')}syncOut()}
let S=load(),V={cx:0,cy:0,k:1},W=800,H=600,sel=null,selRoute=null,tab='info',filt='',stF='all',rf='all',pop=null;
const L={works:1,poles:1,line:1,labels:1};
const gp=id=>S.poles.find(p=>p.id==id),gw=id=>S.works.find(w=>w.id==id),gr=id=>S.routes.find(r=>r.id==id)||{name:id,color:'#aaa'};
const has=p=>p.lat!=null&&p.lon!=null,stt=p=>has(p)?(p.status||'Đang quản lý'):'Chưa cập nhật tọa độ';
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2800)}
/* ===== BẢN ĐỒ ===== */
let tOkN=0,tErN=0;function tOk(){tOkN++;chk()}function tEr(){tErN++;chk()}
function chk(){const w=$('warn');if(tOkN>0){w.style.display='none'}else if(tErN>=4){w.style.display='block';w.textContent='Không tải được ảnh vệ tinh ArcGIS (mạng hoặc trang chặn). Đang dùng nền dự phòng dạng lưới tọa độ – dữ liệu vị trí vẫn hiển thị đúng.'}}
function pts(){return[...S.works,...S.poles.filter(has)]}
function buildTiles(){const a=pts().map(p=>[wx(p.lon),wy(p.lat)]),x0=Math.floor(Math.min(...a.map(q=>q[0]))/256)-1,x1=Math.floor(Math.max(...a.map(q=>q[0]))/256)+1,y0=Math.floor(Math.min(...a.map(q=>q[1]))/256)-1,y1=Math.floor(Math.max(...a.map(q=>q[1]))/256)+1;let h='';
for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)h+=`<image href="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/17/${y}/${x}" x="${x*256}" y="${y*256}" width="256" height="256" onload="tOk()" onerror="tEr()"/>`;$('tiles').innerHTML=h;setTimeout(()=>{if(!tOkN){tErN=Math.max(tErN,4);chk()}},5000)}
function fit(anim?:boolean,list?:any[]){const a=(list||pts()).map(p=>[wx(p.lon),wy(p.lat)]);if(!a.length)return;const xs=a.map(q=>q[0]),ys=a.map(q=>q[1]),bw=Math.max(...xs)-Math.min(...xs)||50,bh=Math.max(...ys)-Math.min(...ys)||50,k=Math.min(W/(bw*1.4),H/(bh*1.4),6),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;anim?fly(cx,cy,k):(V={cx,cy,k},draw())}
function fly(cx,cy,k){const a={...V},t0=performance.now();(function s(t){const u=Math.min(1,(t-t0)/600),e=1-Math.pow(1-u,3);V.cx=a.cx+(cx-a.cx)*e;V.cy=a.cy+(cy-a.cy)*e;V.k=a.k*Math.pow(k/a.k,e);draw();if(u<1)requestAnimationFrame(s)})(t0)}
function zoom(f:number,mx?:number,my?:number){mx=mx==null?W/2:mx;my=my==null?H/2:my;const wxm=(mx-W/2)/V.k+V.cx,wym=(my-H/2)/V.k+V.cy;V.k=Math.max(.15,Math.min(8,V.k*f));V.cx=wxm-(mx-W/2)/V.k;V.cy=wym-(my-H/2)/V.k;draw()}
const sx=p=>(wx(p.lon)-V.cx)*V.k+W/2,sy=p=>(wy(p.lat)-V.cy)*V.k+H/2;
function draw(){const r=$('map').getBoundingClientRect();W=r.width;H=r.height;const sv=$('sv');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);
$('tiles').setAttribute('transform',`translate(${W/2-V.cx*V.k} ${H/2-V.cy*V.k}) scale(${V.k})`);let o='';
if(L.line)S.routes.forEach(r=>{if(r.on===false)return;const a=S.poles.filter(p=>p.route==r.id&&has(p)).map(p=>sx(p)+','+sy(p));if(a.length<2)return;const hl=selRoute==r.id,dm=selRoute&&!hl,s=a.join(' ');
o+=`<polyline points="${s}" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="${hl?8:5}" stroke-linejoin="round"/><polyline points="${s}" fill="none" stroke="${r.color}" stroke-width="${hl?4.5:2.5}" opacity="${dm?.35:1}" stroke-linejoin="round"/><polyline data-k="r:${r.id}" points="${s}" fill="none" stroke="transparent" stroke-width="14" style="cursor:pointer;pointer-events:stroke"/>`});
if(L.works)S.works.forEach(w=>{const x=sx(w),y=sy(w);o+=`<g data-k="w:${w.id}" transform="translate(${x} ${y})" style="cursor:pointer"><circle r="19" fill="${w.color}" opacity=".25"/><circle r="11" fill="${w.color}" stroke="#fff" stroke-width="2"/><text class="lb" x="15" y="-14" style="font-size:12px">${esc(w.id)}</text></g>`});
if(L.poles)S.poles.forEach(p=>{if(!has(p)||gr(p.route).on===false)return;const x=sx(p),y=sy(p),c=gr(p.route).color,sl=sel&&sel.id==p.id;o+=`<g data-k="p:${p.id}" transform="translate(${x} ${y})" style="cursor:pointer"><rect x="-6" y="-6" width="12" height="12" transform="rotate(45)" fill="${c}" stroke="${sl?'#0ff':'#fff'}" stroke-width="${sl?3:1.5}"/>${L.labels?`<text class="lb" x="10" y="-7">${esc(p.id)}</text>`:''}</g>`});
$('ov').innerHTML=o;
if(pop){const e=pop.t=='p'?gp(pop.id):gw(pop.id);if(e){const el=$('pop');el.style.left=Math.min(W-260,Math.max(4,sx(e)+14))+'px';el.style.top=Math.min(H-170,Math.max(4,sy(e)-20))+'px'}}
const mpp=156543.03392*Math.cos(iy(V.cy)*RAD)/Math.pow(2,17)/V.k,N=[1,2,5,10,20,50,100,200,500,1000,2000],m=N.filter(n=>n<=mpp*110).pop()||1;
$('scl').innerHTML=`<span class="sc" style="width:${m/mpp}px;display:inline-block"></span> ${m>=1000?m/1000+' km':m+' m'}`;
const hp=S.poles.filter(has).length;$('stat').textContent=`${S.works.length} công trình · ${S.routes.length} tuyến · ${S.poles.length} cột (${hp} có tọa độ, ${S.poles.length-hp} chưa)`}
/* tương tác bản đồ */
function bindMap(){const sv=$('sv');let d=null;
sv.addEventListener('pointerdown',e=>{if(e.button!=0)return;d={x:e.clientX,y:e.clientY,cx:V.cx,cy:V.cy,mv:0,t:e.target.closest('[data-k]')};sv.setPointerCapture(e.pointerId);hideCtx()});
sv.addEventListener('pointermove',e=>{const r=sv.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;
$('cur').textContent=`Vĩ độ, Kinh độ: ${iy((my-H/2)/V.k+V.cy).toFixed(7)}, ${ix((mx-W/2)/V.k+V.cx).toFixed(7)}`;
if(d){const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)d.mv=1;if(d.mv){V.cx=d.cx-dx/V.k;V.cy=d.cy-dy/V.k;draw()}}});
sv.addEventListener('pointerup',e=>{if(d&&!d.mv){if(d.t){const[t,id]=d.t.dataset.k.split(':');showPop(t,id)}else closePop()}d=null});
sv.addEventListener('wheel',e=>{e.preventDefault();const r=sv.getBoundingClientRect();zoom(e.deltaY<0?1.25:.8,e.clientX-r.left,e.clientY-r.top)},{passive:false});
sv.addEventListener('contextmenu',e=>{e.preventDefault();const t=e.target.closest('[data-k]');if(!t||!t.dataset.k.startsWith('p:'))return hideCtx();const id=t.dataset.k.slice(2),r=$('map').getBoundingClientRect();
const M=[['Thông tin cơ bản','info'],['Thông số kỹ thuật','tech'],['Thông số vận hành','ops'],['Hình ảnh thực tế','real'],['Lịch sử kiểm tra','hist'],['Lưu ý và tồn tại','issues'],['Vị trí và tọa độ','pos'],['Chỉnh sửa thông tin','info'],['Cập nhật hình ảnh','real'],['Xóa hồ sơ','del']];
const c=$('ctx');c.innerHTML=`<div style="color:var(--ac);font-weight:700">${esc(id)}</div>`+M.map((m,i)=>`<div onclick="ctxGo('${id}','${m[1]}')">${i+1}. ${m[0]}</div>`).join('');c.style.display='block';c.style.left=Math.min(r.width-220,e.clientX-r.left)+'px';c.style.top=Math.min(r.height-380,e.clientY-r.top)+'px'});
window.addEventListener('resize',draw)}
function hideCtx(){$('ctx').style.display='none'}function closePop(){pop=null;$('pop').style.display='none'}
function ctxGo(id,t){hideCtx();t=='del'?delPole(id):openP(id,t)}
function showPop(t,id){if(t=='r'){closePop();selRoute=id;openR(id);side();draw();return}pop={t,id};const el=$('pop'),e=t=='p'?gp(id):gw(id);if(t=='p'){sel={t,id};el.innerHTML=`<h4>${esc(e.id)}</h4><p>Tuyến: <b>${esc(gr(e.route).name)}</b></p><p>Tọa độ: <b>${e.lat}, ${e.lon}</b></p><p>Trạng thái hồ sơ: <b>${esc(stt(e))}</b></p><button class="pr" onclick="openP('${id}')">Xem hồ sơ chi tiết</button> <button onclick="closePop()">Đóng</button>`;selRoute=e.route}
else el.innerHTML=`<h4>${esc(e.name)}</h4><p>Mã: <b>${esc(e.id)}</b></p><p>Tọa độ: <b>${e.lat}, ${e.lon}</b></p><p>${esc(e.desc||'Chưa có mô tả')}</p><button class="pr" onclick="openW('${id}')">Chỉnh sửa thông tin</button> <button onclick="closePop()">Đóng</button>`;
el.style.display='block';draw();side()}
function fs(){try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>toast('Trình duyệt không cho phép toàn màn hình trong khung này'))}catch(e){toast('Không hỗ trợ toàn màn hình')}}
/* ===== THANH BÊN TRÁI ===== */
const match=p=>(!filt||(p.id+' '+p.name+' '+gr(p.route).name).toLowerCase().includes(filt))&&(stF=='all'||(stF=='has'&&has(p))||(stF=='no'&&!has(p)))&&(rf=='all'||rf==p.route);
function side(){let h=`<div class="sec"><input type="checkbox" ${L.works?'checked':''} onchange="L.works=this.checked;draw()"> CÔNG TRÌNH</div>`+S.works.map(w=>`<div class="it" onclick="goW('${w.id}')"><i class="d" style="background:${w.color}"></i>${esc(w.name)}</div>`).join('');
h+=`<div class="sec"><input type="checkbox" ${L.line?'checked':''} onchange="L.line=this.checked;draw()"> TUYẾN ĐƯỜNG DÂY</div>`+S.routes.map(r=>`<div class="it" style="${selRoute==r.id?'background:var(--p2)':''}"><input type="checkbox" ${r.on!==false?'checked':''} onchange="tgR('${r.id}',this.checked)"><i class="d" style="background:${r.color}"></i><span style="flex:1" onclick="selR('${r.id}')">${esc(r.name)}</span><button style="padding:0 6px" title="Hồ sơ đường dây" onclick="openR('${r.id}')">ⓘ</button></div>`).join('');
h+=`<div class="sec"><input type="checkbox" ${L.poles?'checked':''} onchange="L.poles=this.checked;draw()"> DANH SÁCH CỘT</div><div class="flt"><select onchange="setRf(this.value)"><option value="all">Mọi tuyến</option>${S.routes.map(r=>`<option value="${r.id}" ${rf==r.id?'selected':''}>${esc(r.id)}</option>`).join('')}</select><select onchange="setStF(this.value)"><option value="all">Mọi trạng thái</option><option value="has" ${stF=='has'?'selected':''}>Có tọa độ</option><option value="no" ${stF=='no'?'selected':''}>Chưa có tọa độ</option></select></div>`;
S.routes.forEach(r=>{const a=S.poles.filter(p=>p.route==r.id&&match(p));if(!a.length)return;h+=`<details ${filt||rf!='all'||stF!='all'?'open':''}><summary style="color:${r.color};font-weight:600">${esc(r.id)} (${a.length})</summary><div>${a.map(p=>`<div class="it ${has(p)?'':'miss'}" onclick="pick('${p.id}')">${esc(p.id)}<small>${has(p)?esc(p.status||'Đang quản lý'):'Chưa cập nhật vị trí'}</small></div>`).join('')}</div></details>`});
$('side').innerHTML=h}
function tgR(id,v){gr(id).on=v;save();if(!v&&selRoute==id)selRoute=null;draw()}
function selR(id){selRoute=selRoute==id?null:id;if(selRoute)fit(true,S.poles.filter(p=>p.route==id&&has(p)));side();draw()}
function pick(id){const p=gp(id);if(!has(p)){toast('Cột chưa có tọa độ – mở hồ sơ để cập nhật');return openP(id,'pos')}if(gr(p.route).on===false){gr(p.route).on=true}fly(wx(p.lon),wy(p.lat),Math.max(V.k,2.5));showPop('p',id)}
function goW(id){const w=gw(id);fly(wx(w.lon),wy(w.lat),Math.max(V.k,2));showPop('w',id)}
function goFirst(){const p=S.poles.find(match);if(p)pick(p.id);else toast('Không tìm thấy')}
/* ===== BẢNG HỒ SƠ ===== */
const TABS=[['info','Cơ bản'],['tech','Kỹ thuật'],['ops','Vận hành'],['real','Ảnh thực tế'],['hist','Kiểm tra'],['issues','Tồn tại'],['pos','Vị trí']];
const FD={info:[['name','Tên cột'],['unit','Đơn vị quản lý'],['updated','Ngày cập nhật','date'],['status','Trạng thái hồ sơ']],tech:[['type','Loại cột'],['height','Chiều cao cột'],['material','Vật liệu'],['foundation','Loại móng'],['circuits','Số mạch'],['wire','Thông tin dây dẫn'],['insul','Thông tin cách điện'],['note','Ghi chú kỹ thuật','a']],ops:[['voltage','Điện áp'],['state','Tình trạng vận hành'],['lastCheck','Ngày kiểm tra gần nhất','date'],['note','Ghi chú vận hành','a']]};
function openP(id,t){pend=[];sel={t:'p',id};tab=t||'info';pn();draw()}
function pn(){const p=gp(sel.id);if(!p)return;const el=$('pn');el.style.display='flex';let b='';
const obj=k=>k=='info'?p:p[k];
if(FD[tab]){if(tab=='info')b+=`<label>Mã cột<input value="${esc(p.id)}" readonly></label><label>Tuyến đường dây<select id="f_route">${S.routes.map(r=>`<option value="${r.id}" ${r.id==p.route?'selected':''}>${esc(r.name)}</option>`).join('')}</select></label>`;
b+=FD[tab].map(f=>`<label>${f[1]}${f[2]=='a'?`<textarea id="f_${f[0]}" rows="3">${esc(obj(tab)[f[0]])}</textarea>`:`<input id="f_${f[0]}" ${f[2]?'type="date"':''} value="${esc(obj(tab)[f[0]])}">`}</label>`).join('')+`<button class="pr" onclick="saveF()">Lưu thay đổi</button>`;if(tab!='info')b+=`<p class="m">Để trống nếu chưa có dữ liệu – nhập khi có hồ sơ chính thức.</p>`}
else if(tab=='real'||tab=='insp'){const a=p.images.map((m,i)=>[m,i]).filter(x=>x[0].cat==tab);b+=`<div class="card"><label>Ngày chụp<input type="date" id="i_d" value="${today()}"></label><label>Chú thích<input id="i_c"></label><label>Chọn ảnh (nhiều ảnh)<input type="file" accept="image/*" multiple onchange="addImgs('${tab}',this.files)"></label></div><div class="gal">${a.map(x=>`<figure><img src="${x[0].src}" onclick="big(${x[1]})"><figcaption>${esc(x[0].date)} – ${esc(x[0].cap)}</figcaption><button class="dg" onclick="delImg(${x[1]})">Xóa ảnh</button></figure>`).join('')||'<p class="m">Chưa có hình ảnh.</p>'}</div>`}
else if(tab=='hist'){b+=p.history.map((h,i)=>`<div class="card"><b>${esc(h.date)}</b> – ${esc(h.by)}<br>Nội dung: ${esc(h.content)}<br>Tình trạng: ${esc(h.found)}<br>Kiến nghị: ${esc(h.rec)}<br><div style="display:flex;gap:4px;flex-wrap:wrap;margin:4px 0">${(h.imgs||[]).map((m,j)=>`<span style="position:relative"><img src="${m.url}" style="width:70px;height:56px;object-fit:cover;border-radius:5px;cursor:zoom-in" onclick="bigU(this.src)"><button style="position:absolute;top:0;right:0;padding:0 4px" onclick="delHI(${i},${j})">✕</button></span>`).join('')}</div><label>Thêm ảnh hiện trường<input type="file" accept="image/*" multiple onchange="addHI(${i},this.files)"></label><button class="dg" onclick="delSub('history',${i})">Xóa</button></div>`).join('')||'<p class="m">Chưa có lịch sử kiểm tra.</p>';
b+=`<div class="card"><b>Thêm lần kiểm tra</b><label>Ngày kiểm tra<input type="date" id="h_date" value="${today()}"></label><label>Người kiểm tra<input id="h_by"></label><label>Nội dung kiểm tra<textarea id="h_content" rows="2"></textarea></label><label>Tình trạng phát hiện<input id="h_found"></label><label>Kiến nghị xử lý<input id="h_rec"></label><label>Ảnh hiện trường (chọn nhiều ảnh)<input type="file" accept="image/*" multiple onchange="pickH(this.files)"></label><div id="h_prev">${pend.map(m=>`<img src="${m.url}" style="width:60px;height:48px;object-fit:cover;border-radius:5px;margin:2px">`).join('')}</div><button class="pr" onclick="addSub('history',['date','by','content','found','rec'],'h_')">Thêm</button></div>`}
else if(tab=='issues'){b+=p.issues.map((h,i)=>`<div class="card"><b>${esc(h.text)}</b> <span class="st ${h.done?'':'no'}">${h.done?'Đã khắc phục':'Chưa khắc phục'}</span><br>Mức độ: ${esc(h.level)} · Ghi nhận: ${esc(h.date)}<br>Biện pháp: ${esc(h.fix)}<br><button onclick="tgIssue(${i})">Đổi trạng thái</button> <button class="dg" onclick="delSub('issues',${i})">Xóa</button></div>`).join('')||'<p class="m">Chưa ghi nhận tồn tại.</p>';
b+=`<div class="card"><b>Thêm tồn tại</b><label>Nội dung tồn tại<textarea id="s_text" rows="2"></textarea></label><label>Mức độ<select id="s_level"><option>Thấp</option><option>Trung bình</option><option>Cao</option></select></label><label>Ngày ghi nhận<input type="date" id="s_date" value="${today()}"></label><label>Biện pháp xử lý<input id="s_fix"></label><button class="pr" onclick="addSub('issues',['text','level','date','fix'],'s_')">Thêm</button></div>`}
else if(tab=='pos'){b+=`<label>Vĩ độ (latitude)<input id="f_lat" value="${p.lat==null?'':p.lat}"></label><label>Kinh độ (longitude)<input id="f_lon" value="${p.lon==null?'':p.lon}"></label><button class="pr" onclick="savePos()">Cập nhật tọa độ</button> ${has(p)?`<button onclick="pick('${p.id}')">Bay tới cột</button>`:''}<p class="m">${has(p)?'Nhập đúng thứ tự vĩ độ trước, kinh độ sau.':'Cột chưa có tọa độ: không hiển thị marker và không nối đường dây cho tới khi bạn nhập tọa độ.'}</p>`}
el.innerHTML=`<div class="hd"><span>${esc(p.id)} <span class="st ${has(p)?'':'no'}">${esc(stt(p))}</span></span><button onclick="closeP()">✕</button></div><div class="tabs">${TABS.map(t=>`<button class="${tab==t[0]?'on':''}" onclick="setTab('${t[0]}')">${t[1]}</button>`).join('')}</div><div id="pb">${b}</div><div style="padding:8px 12px;border-top:1px solid var(--b)"><button class="dg" onclick="delPole('${p.id}')">Xóa hồ sơ</button></div>`}
function closeP(){$('pn').style.display='none';sel=null;draw()}
function saveF(){const p=gp(sel.id),o=tab=='info'?p:p[tab];FD[tab].forEach(f=>o[f[0]]=$('f_'+f[0]).value);if(tab=='info'){p.route=$('f_route').value;p.updated=p.updated||today()}else p.updated=today();save();toast('Đã lưu');pn();draw();side()}
function savePos(){const p=gp(sel.id),a=$('f_lat').value.trim(),b=$('f_lon').value.trim();if(!a&&!b){p.lat=p.lon=null}else{const la=Number(a),lo=Number(b);if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>85||Math.abs(lo)>180)return toast('Tọa độ không hợp lệ');p.lat=la;p.lon=lo}p.updated=today();save();toast('Đã cập nhật tọa độ');pn();draw();side()}
function addSub(k,f,pre){const p=gp(sel.id),o={};f.forEach(x=>o[x]=$(pre+x).value);if(!(o.content||o.text||'').trim())return toast('Vui lòng nhập nội dung');if(k=='issues')o.done=false;if(k=='history'){o.imgs=pend;pend=[]}p[k].push(o);save();pn()}
function delSub(k,i){const x=gp(sel.id)[k].splice(i,1)[0];((x&&x.imgs)||[]).forEach(delAsset);save();pn()}function tgIssue(i){const h=gp(sel.id).issues[i];h.done=!h.done;save();pn()}
/* ảnh: ưu tiên kho ảnh (assets) của tài khoản chủ trang; không có quyền thì lưu tạm trong trình duyệt */
let _A,pend=[];
async function getA(){if(_A===undefined){try{_A=await platform.use('assets')}catch(e){_A=null}}return _A}
function toCv(f,max){return new Promise((ok,no)=>{const r=new FileReader();r.onerror=no;r.onload=()=>{const im=new Image();im.onerror=no;im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);ok(cv)};im.src=r.result};r.readAsDataURL(f)})}
async function upImgs(files){const out=[],A=await getA();if(DB&&!A){toast('Cần quyền tải ảnh lên kho ảnh – nhờ chủ trang cấp quyền Cộng tác viên hoặc Biên tập viên');return[]}let n=0;toast('Đang tải ảnh…');for(const f of files){try{let m=null;if(A){try{const cv=await toCv(f,1600),b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.82)),u=await A.upload(b);m={url:u.url,id:u.id};n++}catch(e){}}if(!m){const c2=await toCv(f,900);m={url:c2.toDataURL('image/jpeg',.65)}}out.push(m)}catch(e){toast('Không đọc được một ảnh')}}
toast(n?`Đã lưu ${n} ảnh vào kho ảnh của tài khoản`:(A?'Tải lên kho ảnh thất bại – ảnh lưu tạm trong trình duyệt':'Chưa có quyền kho ảnh – ảnh lưu trong trình duyệt'));return out}
async function delAsset(m){if(m&&m.id){const A=await getA();try{A&&await A.delete(m.id)}catch(e){}}}
async function addImgs(cat,files){const id=sel.id,d=$('i_d').value,c=$('i_c').value,a=await upImgs(files),p=gp(id);if(!p)return;a.forEach(m=>p.images.push({cat,date:d,cap:c,src:m.url,id:m.id}));save();if(sel&&sel.id==id)pn()}
async function pickH(files){const a=await upImgs(files);pend.push(...a);const e=$('h_prev');if(e)e.innerHTML=pend.map(m=>`<img src="${m.url}" style="width:60px;height:48px;object-fit:cover;border-radius:5px;margin:2px">`).join('')}
async function addHI(i,files){const id=sel.id,a=await upImgs(files),p=gp(id),h=p&&p.history[i];if(!h)return;h.imgs=(h.imgs||[]).concat(a);save();if(sel&&sel.id==id)pn()}
function delHI(i,j){const h=gp(sel.id).history[i],m=h.imgs.splice(j,1)[0];delAsset(m);save();pn()}
function bigU(s){mo(`<img src="${s}" style="width:100%;border-radius:8px"><p><button onclick="cm()">Đóng</button></p>`)}
function delImg(i){const m=gp(sel.id).images.splice(i,1)[0];delAsset(m);save();pn()}
function big(i){mo(`<img src="${gp(sel.id).images[i].src}" style="width:100%;border-radius:8px"><p>${esc(gp(sel.id).images[i].cap)}</p><button onclick="cm()">Đóng</button>`)}
function delPole(id){ask(`Xóa vĩnh viễn hồ sơ cột ${id}?`,()=>{S.poles=S.poles.filter(p=>p.id!=id);save();closeP();closePop();side();draw();toast('Đã xóa '+id)})}
function openW(id){const w=gw(id);sel=null;const el=$('pn');el.style.display='flex';el.innerHTML=`<div class="hd"><span>${esc(w.id)}</span><button onclick="closeP()">✕</button></div><div id="pb"><label>Tên công trình<input id="w_n" value="${esc(w.name)}"></label><label>Vĩ độ<input id="w_a" value="${w.lat}"></label><label>Kinh độ<input id="w_o" value="${w.lon}"></label><label>Mô tả<textarea id="w_d" rows="3">${esc(w.desc)}</textarea></label><button class="pr" onclick="saveW('${id}')">Lưu</button></div>`}
function saveW(id){const w=gw(id),la=Number($('w_a').value),lo=Number($('w_o').value);if(!isFinite(la)||!isFinite(lo))return toast('Tọa độ không hợp lệ');w.name=$('w_n').value;w.lat=la;w.lon=lo;w.desc=$('w_d').value;save();toast('Đã lưu');side();draw();showPop('w',id)}
/* ===== HỒ SƠ ĐƯỜNG DÂY ===== */
function dist(a,b){const dl=(b.lat-a.lat)*RAD,dn=(b.lon-a.lon)*RAD,x=Math.sin(dl/2)**2+Math.cos(a.lat*RAD)*Math.cos(b.lat*RAD)*Math.sin(dn/2)**2;return 12742017.6*Math.asin(Math.sqrt(x))}
const RF=[['unit','Đơn vị quản lý'],['voltage','Điện áp'],['circuits','Số mạch'],['wire','Thông tin dây dẫn'],['insul','Thông tin cách điện'],['note','Ghi chú','a']];
function openR(id){const r=S.routes.find(x=>x.id==id);if(!r)return;sel=null;r.info=r.info||{};const a=S.poles.filter(p=>p.route==id),c=a.filter(has);let km=0;for(let i=1;i<c.length;i++)km+=dist(c[i-1],c[i]);const el=$('pn');el.style.display='flex';
el.innerHTML=`<div class="hd"><span><i class="d" style="background:${r.color}"></i> Đường dây ${esc(r.id)}</span><button onclick="closeP()">✕</button></div><div id="pb"><div class="card">Số cột: <b>${a.length}</b> (có tọa độ ${c.length}, chưa có ${a.length-c.length})<br>Chiều dài theo tọa độ cột: <b>${(km/1000).toFixed(3)} km</b> <span class="m">(tổng đoạn thẳng nối các cột, chỉ mang tính minh họa)</span></div><label>Tên tuyến<input id="rp_n" value="${esc(r.name)}"></label><label>Màu hiển thị<input type="color" id="rp_c" value="${r.color}"></label>${RF.map(f=>`<label>${f[1]}${f[2]?`<textarea id="rp_${f[0]}" rows="3">${esc(r.info[f[0]])}</textarea>`:`<input id="rp_${f[0]}" value="${esc(r.info[f[0]])}">`}</label>`).join('')}<p class="m">Để trống nếu chưa có dữ liệu chính thức.</p><button class="pr" onclick="saveR('${id}')">Lưu</button> <button onclick="fitRoute('${id}')">Bay tới tuyến</button> <button class="dg" onclick="delR('${id}')">Xóa tuyến</button><div class="sec">DANH SÁCH CỘT</div>${a.map(p=>`<div class="it ${has(p)?'':'miss'}" onclick="has(gp('${p.id}'))?pick('${p.id}'):openP('${p.id}','pos')">${esc(p.id)}<small>${has(p)?'':'Chưa cập nhật vị trí'}</small></div>`).join('')||'<p class="m">Tuyến chưa có cột.</p>'}</div>`}
function saveR(id){const r=S.routes.find(x=>x.id==id);r.name=$('rp_n').value||r.id;r.color=$('rp_c').value;RF.forEach(f=>r.info[f[0]]=$('rp_'+f[0]).value);save();toast('Đã lưu');side();draw();openR(id)}
function delR(id){if(S.poles.some(p=>p.route==id))return toast('Tuyến còn cột – hãy xóa hoặc chuyển cột sang tuyến khác trước');ask(`Xóa tuyến ${id}?`,()=>{S.routes=S.routes.filter(r=>r.id!=id);if(selRoute==id)selRoute=null;rf='all';save();closeP();side();draw()})}
/* ===== QUẢN LÝ DỮ LIỆU ===== */
function mo(h){$('mb').innerHTML=h;$('mod').style.display='flex'}function cm(){$('mod').style.display='none'}
let _cb=null;function ask(m,cb){_cb=cb;mo(`<p>${esc(m)}</p><button class="dg" onclick="runCb()">Xác nhận</button> <button onclick="cm()">Hủy</button>`)}
function mgmt(){mo(`<h3 style="margin:0 0 8px">Quản lý dữ liệu</h3><div style="display:grid;gap:6px"><button onclick="addPoleF()">➕ Thêm cột mới</button><button onclick="addRouteF()">➕ Thêm tuyến đường dây</button><button onclick="csv()">📄 Xuất danh sách cột (CSV)</button><button onclick="bk()">💾 Sao lưu / Khôi phục</button><button onclick="cm()">Đóng</button></div><p class="m">Bộ lọc theo tuyến/trạng thái và tìm kiếm nằm ở thanh bên trái và ô tìm kiếm phía trên.</p>`)}
function addPoleF(){mo(`<h3 style="margin:0">Thêm cột mới</h3><p><label>Tuyến<br><select id="n_r">${S.routes.map(r=>`<option value="${r.id}">${esc(r.name)}</option>`).join('')}</select></label></p><p><label>Mã cột<br><input id="n_id" placeholder="vd: T3-6"></label></p><p><label>Vĩ độ (để trống nếu chưa có)<br><input id="n_a"></label></p><p><label>Kinh độ<br><input id="n_o"></label></p><button class="pr" onclick="doAddPole()">Thêm</button> <button onclick="cm()">Hủy</button>`)}
function doAddPole(){const id=$('n_id').value.trim(),r=$('n_r').value,a=$('n_a').value.trim(),o=$('n_o').value.trim();if(!id)return toast('Nhập mã cột');if(gp(id))return toast('Mã cột đã tồn tại');let la=null,lo=null;if(a||o){la=Number(a);lo=Number(o);if(!a||!o||!isFinite(la)||!isFinite(lo))return toast('Tọa độ không hợp lệ')}
S.poles.push({id,name:'Cột '+id,route:r,lat:la,lon:lo,unit:'',updated:today(),status:'',tech:{},ops:{},images:[],history:[],issues:[]});save();cm();side();draw();toast('Đã thêm '+id)}
function addRouteF(){mo(`<h3 style="margin:0">Thêm tuyến đường dây</h3><p><label>Mã tuyến<br><input id="r_id" placeholder="vd: T4"></label></p><p><label>Tên tuyến<br><input id="r_n"></label></p><p><label>Màu<br><input type="color" id="r_c" value="#22d3ee"></label></p><button class="pr" onclick="doAddRoute()">Thêm</button> <button onclick="cm()">Hủy</button>`)}
function doAddRoute(){const id=$('r_id').value.trim();if(!id||S.routes.some(r=>r.id==id))return toast('Mã tuyến trống hoặc đã tồn tại');S.routes.push({id,name:$('r_n').value||id,color:$('r_c').value,on:true});save();cm();side();draw()}
function csv(){const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"',h=['Mã cột','Tên','Tuyến','Vĩ độ','Kinh độ','Trạng thái','Đơn vị quản lý','Ngày cập nhật','Loại cột','Chiều cao','Điện áp','Tình trạng vận hành'];
const t=[h.map(q).join(',')].concat(S.poles.map(p=>[p.id,p.name,gr(p.route).name,p.lat,p.lon,stt(p),p.unit,p.updated,p.tech.type,p.tech.height,p.ops.voltage,p.ops.state].map(q).join(','))).join('\n');
mo(`<h3 style="margin:0 0 6px">Xuất CSV (${S.poles.length} cột)</h3><p class="m">Sao chép nội dung, dán vào Excel hoặc lưu thành file .csv.</p><textarea id="ta" readonly>${esc(t)}</textarea><p><button class="pr" onclick="cp()">Sao chép</button> <button onclick="cm()">Đóng</button></p>`)}
function bk(){mo(`<h3 style="margin:0 0 6px">Sao lưu / Khôi phục</h3><p class="m">Sao chép JSON bên dưới và lưu vào file. Để khôi phục: dán JSON hoặc chọn file .json rồi bấm Khôi phục.</p><textarea id="ta">${esc(JSON.stringify(S))}</textarea><p><button class="pr" onclick="cp()">Sao chép bản sao lưu</button> <input type="file" accept=".json,application/json" onchange="rdF(this.files[0])"></p><p><button class="dg" onclick="restore()">Khôi phục từ nội dung trên</button> <button class="dg" onclick="resetSample()">Đặt lại dữ liệu mẫu</button> <button onclick="cm()">Đóng</button></p>`)}
function rdF(f){if(!f)return;const r=new FileReader();r.onload=()=>{$('ta').value=r.result};r.readAsText(f)}
function restore(){let d;try{d=JSON.parse($('ta').value)}catch(e){return toast('JSON không hợp lệ')}if(!d||!Array.isArray(d.works)||!Array.isArray(d.routes)||!Array.isArray(d.poles))return toast('Bản sao lưu không đúng định dạng');ask(`Khôi phục ${d.poles.length} cột và thay thế dữ liệu hiện tại?`,()=>{S=d;save();selRoute=null;closeP();closePop();side();fit();toast('Đã khôi phục')})}
function cp(){const t=$('ta');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Đã sao chép'),()=>{document.execCommand('copy');toast('Đã sao chép')})}catch(e){document.execCommand('copy');toast('Đã sao chép')}}
/* ===== ĐỒNG BỘ DỮ LIỆU DÙNG CHUNG (db) ===== */
let DB=null,canW=true,shadow={},lastSnap={},got={},seeded=false,busy=false,wq=Promise.resolve();
const ky=id=>String(id).replace(/[^A-Za-z0-9_-]/g,c=>'~'+c.charCodeAt(0).toString(16)+'~');
function setSt(s){const e=$('syn');if(e)e.textContent={cloud:'☁ Đã đồng bộ',local:'⚠ Chỉ lưu trên máy này',ro:'👁 Chỉ xem',load:'☁ Đang kết nối…'}[s]}
function ensureOrd(a){let m=Math.max(-1,...a.map(x=>x.ord==null?-1:x.ord));a.forEach(x=>{if(x.ord==null)x.ord=++m})}
function ents(){ensureOrd(S.works);ensureOrd(S.routes);ensureOrd(S.poles);const m={};S.works.forEach(x=>m['works/'+ky(x.id)]=x);S.routes.forEach(x=>m['routes/'+ky(x.id)]=x);S.poles.forEach(x=>m['poles/'+ky(x.id)]=x);return m}
function wErr(e){toast(e&&e.code=='invalid_argument'?'Không ghi được: không đủ quyền hoặc hồ sơ quá lớn':'Lỗi đồng bộ ('+((e&&e.code)||'không rõ')+')')}
function syncOut(){if(!DB||!seeded||busy)return;if(!canW){toast('Bạn chỉ có quyền xem – thay đổi không được lưu');applyDB();return}const m=ents();
for(const p in m){const j=JSON.stringify(m[p]);if(shadow[p]!==j){shadow[p]=j;const d=JSON.parse(j);wq=wq.then(()=>DB.doc(p).set(d)).catch(wErr)}}
for(const p of Object.keys(shadow)){if(!(p in m)){delete shadow[p];wq=wq.then(()=>DB.doc(p).delete()).catch(wErr)}}}
function applyDB(){shadow={};const g=n=>(lastSnap[n]||[]).filter(d=>d.exists).map(d=>{const o=JSON.parse(JSON.stringify(d.data()));shadow[n+'/'+d.id]=JSON.stringify(o);return o}).sort((a,b)=>(a.ord==null?0:a.ord)-(b.ord==null?0:b.ord));
S={works:g('works'),routes:g('routes'),poles:g('poles')};try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
if(sel&&sel.t=='p'&&!gp(sel.id))closeP();side();draw()}
function onSnap(n,s){lastSnap[n]=s.docs;if(!s.metadata.fromCache)got[n]=1;if(!(got.works&&got.routes&&got.poles))return;
const empty=['works','routes','poles'].every(k=>!(lastSnap[k]||[]).some(d=>d.exists));
if(!seeded){seeded=true;setSt(canW?'cloud':'ro');if(empty){shadow={};if(canW){syncOut();busy=true;wq=wq.then(()=>{busy=false;applyDB()})}return}}
if(!busy)applyDB()}
async function initDB(){setSt('load');let U=null;try{U=await platform.use('user')}catch(e){}
try{DB=await platform.use('db')}catch(e){DB=null}
if(!DB){setSt('local');return}
try{if(U&&(await U.can('data.write'))===false)canW=false}catch(e){}
const tm=setTimeout(()=>{if(!seeded){setSt('local');toast('Chưa kết nối được cơ sở dữ liệu – đang dùng dữ liệu lưu trên máy')}},10000);
['works','routes','poles'].forEach(n=>DB.collection(n).onSnapshot(s=>{clearTimeout(tm);onSnap(n,s)},e=>{setSt('local');toast('Lỗi đồng bộ ('+((e&&e.code)||'không rõ')+')')}))}
/* ===== KHỞI CHẠY (được gọi từ App.tsx sau khi giao diện đã render) ===== */
function startApp(){initDB();try{bindMap();side();const r=$('map').getBoundingClientRect();W=r.width;H=r.height;buildTiles();fit();save()}catch(e){document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;top:60px;left:20px;background:#400;padding:10px;border-radius:8px">Lỗi khởi tạo: '+esc(e.message)+'</div>')}}
/* hàm trợ giúp thay cho các phép gán trong thuộc tính onclick/onchange */
function setFilt(v){filt=String(v).trim().toLowerCase();side()}
function setRf(v){rf=v;side()}
function setStF(v){stF=v;side()}
function setTab(t){tab=t;pn()}
function fitRoute(id){fit(true,S.poles.filter(p=>p.route==id&&has(p)))}
function runCb(){cm();_cb()}
function resetSample(){ask('Đặt lại toàn bộ về dữ liệu mẫu?',()=>{S=seed();save();selRoute=null;side();fit();closeP();toast('Đã đặt lại dữ liệu mẫu')})}
function setLayer(k,v){L[k]=v?1:0;if(k!=='labels')side();draw()}
function toggleSide(){$('side').classList.toggle('h');setTimeout(draw,50)}

Object.assign(window,{addHI,addImgs,addPoleF,addRouteF,addSub,applyDB,ask,big,bigU,bindMap,bk,buildTiles,chk,closeP,closePop,cm,cp,csv,ctxGo,delAsset,delHI,delImg,delPole,delR,delSub,dist,doAddPole,doAddRoute,draw,ensureOrd,ents,fit,fitRoute,fly,fs,getA,goFirst,goW,hideCtx,initDB,load,mgmt,mo,onSnap,openP,openR,openW,pick,pickH,pn,pts,rdF,resetSample,restore,runCb,save,saveF,savePos,saveR,saveW,selR,setFilt,setLayer,setRf,setSt,setStF,setTab,showPop,side,startApp,syncOut,tEr,tOk,tgIssue,tgR,toCv,toast,toggleSide,upImgs,wErr,zoom,$,L,has,gp});
export {fs,mgmt,bk,zoom,fit,side,draw,goFirst,setFilt,toggleSide,setLayer,cm,startApp};
