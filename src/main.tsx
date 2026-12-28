import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register Service Worker for offline installable PWA capability
registerSW({
  immediate: true,
  onRegisteredSW() {
    // Service worker active for offline caching and installation
  },
  onRegisterError() {
    // Ignore registration errors in restricted sandbox iframes
  },
});

createRoot(document.getElementById('root')!).render(<App />);
