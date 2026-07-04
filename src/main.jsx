/**
 * main.jsx — App entry point
 * Loads seed data on first run, then renders the React app.
 */
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { loadSeedData } from './data/seedData.js';
import { isSeedLoaded } from './utils/storage.js';

// Load seed data only once (first time the app opens in the browser)
if (!isSeedLoaded()) {
  loadSeedData();
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
