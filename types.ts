export interface Work { id: string; name: string; lat: number; lon: number; color: string; desc: string; ord?: number }
export interface Route { id: string; name: string; color: string; on?: boolean; info?: Record<string, string>; ord?: number }
export interface PoleImage { cat: string; date: string; cap: string; src: string; id?: string }
export interface Inspection { date: string; by: string; content: string; found: string; rec: string; imgs?: { url: string; id?: string }[] }
export interface Issue { text: string; level: string; date: string; fix: string; done: boolean }
export interface Pole {
  id: string; name: string; route: string;
  lat: number | null; lon: number | null;
  unit: string; updated: string; status: string;
  tech: Record<string, string>; ops: Record<string, string>;
  images: PoleImage[]; history: Inspection[]; issues: Issue[]; ord?: number;
}
export interface DataSet { works: Work[]; routes: Route[]; poles: Pole[] }
