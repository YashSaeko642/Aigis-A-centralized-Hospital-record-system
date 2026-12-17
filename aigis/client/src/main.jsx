import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AuthProvider } from './auth';
import { ToastProvider } from './ui';
import './styles.css';

// Pointer-following light on every glass surface
document.addEventListener('pointermove', (e) => {
  const el = e.target.closest?.('.glass');
  if (!el) return;
  const b = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - b.left}px`);
  el.style.setProperty('--my', `${e.clientY - b.top}px`);
});

createRoot(document.getElementById('root')).render(
  <BrowserRouter><AuthProvider><ToastProvider><App /></ToastProvider></AuthProvider></BrowserRouter>
);
