import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles/tokens.css';
import './styles/main.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

// Progressive enhancement polyfills loaded strictly when native browser APIs are absent
if (typeof HTMLElement !== 'undefined') {
  if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
    void import('@oddbird/popover-polyfill');
  }
  if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
    void import('@microsoft/focusgroup-polyfill').then((mod) => {
      if (typeof mod.polyfill === 'function') {
        mod.polyfill(document.documentElement);
      }
    });
  }
}

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}
