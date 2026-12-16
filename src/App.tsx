import { useEffect, useRef } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MapView from './components/MapView';
import Overlays from './components/Overlays';
import { startApp } from './engine/app';

export default function App() {
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return; // chỉ khởi tạo bản đồ một lần
    started.current = true;
    startApp();
  }, []);
  return (
    <>
      <Header />
      <main>
        <Sidebar />
        <MapView />
      </main>
      <Overlays />
    </>
  );
}
