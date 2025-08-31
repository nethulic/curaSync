import React from 'react';
import ReactDOM from 'react-dom/client';  // Ensure this import is from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';
import { getCLS, getFCP, getFID, getLCP, getTTFB } from 'web-vitals';  // Import individual metrics

// Create root element and render
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);

// Log performance metrics to the console
getCLS(console.log);
getFCP(console.log);
getFID(console.log);
getLCP(console.log);
getTTFB(console.log);
