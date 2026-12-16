import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

// Không dùng StrictMode: bộ máy bản đồ gắn sự kiện DOM trực tiếp và chỉ được khởi tạo một lần.
createRoot(document.getElementById('root')!).render(<App />);
