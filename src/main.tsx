import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import '@fontsource/press-start-2p/latin-400.css';
import '@fontsource-variable/space-grotesk/wght.css';
import './index.css';
import App from './App.tsx';

const root = document.getElementById('root');
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
if (root) {
  // production HTML is pre-rendered at build time (scripts/prerender.mjs): hydrate it
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
