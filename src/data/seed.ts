import type { DataSet, Pole } from '../types';

export const today = (): string => new Date().toISOString().slice(0, 10);

/** Tọa độ gốc theo thứ tự [vĩ độ, kinh độ] – không làm tròn. null = chưa có tọa độ. */
export const RAW: Record<string, (number[] | null)[]> = {T1:[[14.222360177840981,107.79596190032953],[14.21807139956704,107.79408299967609],[14.215413332650014,107.79658886685799],[14.212086215100312,107.7997531026992],[14.21077207870105,107.80176580464601],[14.209127633548276,107.8039376628665],[14.208354773028026,107.80778468905534],[14.208371779729331,107.80824400613173]],
T2:[[14.222162614091364,107.79616693245524],[14.217180884675267,107.79573113480384],[14.215642636309148,107.79725509568529],[14.21256115537023,107.80000816794643],[14.211079087395534,107.80206005783914],[14.209607410294282,107.80408780784079],[14.20899790434548,107.80759813306801],[14.20908991578518,107.80789349840369]],
T3:[[14.220006754795806,107.79978624959291],[14.217112989370195,107.7984548144752],[14.215124232995757,107.8000812636069],[14.212433054029018,107.80202762628075],[14.209650865066534,107.8088487414961]]};

export function seed(): DataSet {
  const mk = (r: string, i: number, ll: number[] | null): Pole => ({
    id: `${r}-${i + 1}`, name: `Cột ${r}-${i + 1}`, route: r,
    lat: ll ? ll[0] : null, lon: ll ? ll[1] : null,
    unit: '', updated: today(), status: '', tech: {}, ops: {}, images: [], history: [], issues: [],
  });
  return {
    works: [
      { id: 'CT-IALY', name: 'Nhà máy Thủy điện Ialy', lat: 14.2224237, lon: 107.7958206, color: '#2f8cff', desc: 'Vị trí công trình theo tọa độ được cung cấp.' },
      { id: 'CT-IMR', name: 'Nhà máy Thủy điện Ialy mở rộng (IMR)', lat: 14.2196237, lon: 107.8002709, color: '#2ecc71', desc: 'Vị trí công trình theo tọa độ được cung cấp.' },
      { id: 'CT Trạm 500kv', name: 'Trạm biến áp 500 kV mở rộng', lat: 14.2083784, lon: 107.8088085, color: '#ff8a1f', desc: 'Vị trí công trình theo tọa độ được cung cấp.' },
    ],
    routes: [
      { id: 'T1', name: 'T1 – Ialy đến Trạm 500 kV', color: '#ff3b3b', on: true },
      { id: 'T2', name: 'T2 – Ialy đến Trạm 500 kV', color: '#2f8cff', on: true },
      { id: 'T3', name: 'T3 – IMR đến Trạm 500 kV', color: '#ffd21f', on: true },
    ],
    poles: Object.keys(RAW).flatMap((r) => RAW[r].map((ll, i) => mk(r, i, ll))),
  };
}
