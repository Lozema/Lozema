import '@lozema/core/styles.css';
import '@lozema/core/charts.css';
import '@lozema/bridge/grid.css';
import './app.css';
import './own-theme.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
