// @ts-nocheck
/* Dữ liệu mẫu (3 công trình, 3 tuyến, 21 trụ) và bộ đổi tên/thông số theo tài liệu "thông số đường dây 500kV".
   Tọa độ gốc theo thứ tự [vĩ độ, kinh độ], không làm tròn. Kiểu dữ liệu: ../types.ts */
export const today = () => new Date().toISOString().slice(0, 10);
/* ===== DỮ LIỆU GỐC (vĩ độ, kinh độ) – không làm tròn ===== */
const RAW={T1:[[14.222360177840981,107.79596190032953],[14.21807139956704,107.79408299967609],[14.215413332650014,107.79658886685799],[14.212086215100312,107.7997531026992],[14.21077207870105,107.80176580464601],[14.209127633548276,107.8039376628665],[14.208354773028026,107.80778468905534],[14.208371779729331,107.80824400613173]],
T2:[[14.222162614091364,107.79616693245524],[14.217180884675267,107.79573113480384],[14.215642636309148,107.79725509568529],[14.21256115537023,107.80000816794643],[14.211079087395534,107.80206005783914],[14.209607410294282,107.80408780784079],[14.20899790434548,107.80759813306801],[14.20908991578518,107.80789349840369]],
T3:[[14.220006754795806,107.79978624959291],[14.217112989370195,107.7984548144752],[14.215124232995757,107.8000812636069],[14.212433054029018,107.80202762628075],[14.209650865066534,107.8088487414961]]};
function seed(){const d=seedRaw();docFix(d);return d}
function seedRaw(){const mk=(r,i,ll)=>({id:r+'-'+(i+1),name:'Cột '+r+'-'+(i+1),route:r,lat:ll?ll[0]:null,lon:ll?ll[1]:null,unit:'',updated:today(),status:'',tech:{},ops:{},images:[],history:[],issues:[]});
return{works:[{id:'CT-IALY',name:'Nhà máy Thủy điện Ialy',lat:14.222280455413104,lon:107.79610297252654,color:'#2f8cff',desc:'Vị trí công trình theo tọa độ được cung cấp.'},{id:'CT-IMR',name:'Nhà máy Thủy điện Ialy mở rộng (IMR)',lat:14.22009501312704,lon:107.7998524433112,color:'#2ecc71',desc:'Vị trí công trình theo tọa độ được cung cấp.'},{id:'CT Trạm 500kv',name:'Trạm biến áp 500 kV mở rộng',lat:14.208660145647178,lon:107.80844230245908,color:'#ff8a1f',desc:'Vị trí công trình theo tọa độ được cung cấp.'}],
routes:[{id:'T1',name:'T1 – Ialy đến Trạm 500 kV',color:'#ff3b3b',on:true},{id:'T2',name:'T2 – Ialy đến Trạm 500 kV',color:'#2f8cff',on:true},{id:'T3',name:'T3 – IMR đến Trạm 500 kV',color:'#ffd21f',on:true}],
poles:Object.keys(RAW).flatMap(r=>RAW[r].map((ll,i)=>mk(r,i,ll)))}}
/* ===== ĐỔI TÊN TUYẾN/TRỤ + THÔNG SỐ THEO TÀI LIỆU (idempotent: chỉ áp dụng khi còn mã cũ T1/T2/T3) ===== */
const RMAP={T1:'ĐDK 1L',T2:'ĐDK 2L',T3:'ĐDK 575'},UN='Công ty Thủy điện Ialy',MT='Thép mạ kẽm (cột thép tổ hợp)',FN='Móng trụ bê tông cốt thép đổ tại chỗ';
const NEWID={T1:['Xà Pooc tích CT-1L','1L1','1L2','1L3','1L4','1L5','1L6','Xà Pooc tích OPY-1L'],T2:['Xà Pooc tích CT-2L','2L1','2L2','2L3','2L4','2L5','2L6','Xà Pooc tích OPY-2L'],T3:['VT1','VT2','VT3','VT4','VT5']};
const SPN={T1:[null,522,382,506,251,300,431,40],T2:[null,565,213,460,276,266,423,40],T3:[null,245.2,366,364.4,789.6]};
const TYP=[['1NT-530B','TĐ-3','BL 64-350'],['N3T-531A','3TĐ-2','BL 48-250'],['N3T-527A','3TĐ-2','BL 48-250'],['N3T-525A','3TĐ-2','BL 48-250'],['N3T-527B','3TĐ-2','BL 48-250']];
const C12='Điểm đầu: Trạm chuyển tiếp. Điểm cuối: Trạm phân phối OPY 500kV. Loại cột: cột thép mạ kẽm, tổ hợp. Móng: bê tông cốt thép đổ tại chỗ. Tiếp địa: hình tia kiểu TĐ-3 và TĐ-1 mạ kẽm. Gồm 6 trụ vận hành, lắp đặt trên các sườn núi cao. Khung định vị dây dẫn: 147 khung (tổng cho ĐDK 1L và 2L). Tổng chiều dài theo tài liệu: ';
const W12='Dây dẫn: ACSR-330 (1 pha 4 dây; 76 tấn tổng cho 1L và 2L). Dây chống sét: OPGW-08 (theo mục thông số chính); bảng thiết bị ghi TK70 (4,4 tấn tổng; ',SU='Sứ: F120/146, F300/195, F21/170 kèm phụ kiện (theo mục thông số chính). Chuỗi néo kép F300/195: 42 chuỗi (mỗi chuỗi 44 bát sứ). Chuỗi đỡ lèo F70/127: 30 chuỗi (mỗi chuỗi 30 bát sứ). Chuỗi néo chống sét F120/146: ';
const RI={T1:{unit:UN,voltage:'500 kV',circuits:'03 pha, mỗi pha phân thành 04 dây',wire:W12+'1L: 2,87 tấn).',insul:SU+'28 chuỗi (mỗi chuỗi 02 bát sứ).',note:C12+'2,432 km.'},T2:{unit:UN,voltage:'500 kV',circuits:'03 pha, mỗi pha phân thành 04 dây',wire:W12+'2L: 1,6 tấn).',insul:SU+'14 chuỗi (mỗi chuỗi 02 bát sứ).',note:C12+'2,243 km.'},T3:{unit:UN,voltage:'500 kV',circuits:'Một mạch; 03 pha, mỗi pha phân thành 04 dây',wire:'Dây dẫn: ACSR-330/43 (22 544 m). Dây chống sét: Phlox 116 (313 m). Dây cáp quang: OPGW-120 (1 977 m).',insul:'Chuỗi néo kép dây dẫn NP-30: 27 chuỗi. Chuỗi néo Pooctich dây dẫn NDP-30: 3 chuỗi. Chuỗi đỡ lèo ĐL 6: 24 chuỗi. Chuỗi néo dây chống sét NS: 4 chuỗi. Khung định vị FJZ-445/250: 213 bộ. Chống rung dây dẫn FR 3: 144; chống rung dây chống sét FR 1: 4 bộ. Khóa néo dây NY-330/43.',note:'Điểm đầu: Trạm GIS NMTĐ Ialy mở rộng. Điểm cuối: nối với xà Pooctich Trạm OPY 500kV. Cột néo thép một mạch, mạ kẽm, tổ hợp. Tổng chiều dài theo tài liệu: 1,81 km (VT5 đến xà Pooctich Trạm OPY 500kV: 44,8 m).'}};
const ne=o=>Object.fromEntries(Object.entries(o||{}).filter(e=>e[1]));
function poleTech(o,i){const id=NEWID[o][i],sp=SPN[o][i],t={};if(/^Xà/.test(id)){t.type='Xà Pooc tích';t.note=(i?'Điểm cuối ':'Điểm đầu ')+RMAP[o]+' tại '+(i?'Trạm phân phối OPY 500kV.':'Trạm chuyển tiếp.')}
else if(o=='T3'){t.type=i?'N511-66C (chân lệch)':'PI 34C';t.material='Thép mạ kẽm (cột néo một mạch, tổ hợp)';t.foundation='Móng trụ bê tông cốt thép đổ tại chỗ, ký hiệu móng '+['2x MB10x10-6.6-4.34','4T50-48M','4T50-38','2T50-48/2T65-48','4T55-56'][i];t.ground=i?'RS 12D':'RS 4'}
else{const k=i-1,ty=k<5?TYP[k]:[o=='T1'?'N3T-525B':'N3T-527B','3TĐ-2','BL 56-250'];t.type=ty[0];t.ground=ty[1];t.anchor=ty[2];t.material=MT;t.foundation=FN;t.note='Lắp đặt trên sườn núi cao.'}
if(sp!=null)t.span=String(sp);return t}
function docFix(d){if(!d.routes.some(r=>RMAP[r.id]))return false;
d.routes.forEach(r=>{const o=r.id,n=RMAP[o];if(!n)return;r.id=n;r.name=n;r.info=Object.assign({},RI[o],ne(r.info))});
d.poles.forEach(p=>{const o=p.route,m=String(p.id).match(/^(T\d)-(\d+)$/);if(!RMAP[o]||!m||m[1]!=o)return;const i=m[2]-1,id=NEWID[o][i];if(!id)return;p.id=id;p.route=RMAP[o];p.name=/^Xà/.test(id)?'Xà Pooc tích ('+(i?'Trạm OPY 500kV':'Trạm chuyển tiếp')+') – '+RMAP[o]:'Trụ '+id;p.unit=p.unit||UN;p.tech=Object.assign(poleTech(o,i),ne(p.tech));p.ops=Object.assign({voltage:'500 kV'},ne(p.ops))});
return true}

export { seed, docFix };
