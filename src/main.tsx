import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Singleton mount guard: ensure the React app is only initialized once
declare global {
  interface Window {
    __INVENTORYPLUS_PRICING_MOUNTED__?: boolean;
    __INVENTORYPLUS_PRICING_ROOT__?: ReturnType<typeof createRoot>;
  }
}

if (!window.__INVENTORYPLUS_PRICING_MOUNTED__) {
  window.__INVENTORYPLUS_PRICING_MOUNTED__ = true;

  // Find or create root element for flexible mounting
  let rootElement = document.getElementById('root');
  if (!rootElement) {
    // If root doesn't exist, create it dynamically (for Divi embedding)
    rootElement = document.createElement('div');
    rootElement.id = 'root';
    rootElement.style.width = '100%';
    
    // Find a parent container to append to
    const container = document.querySelector('[data-pricing-app]') || document.body;
    container.appendChild(rootElement);
  }

  const root = createRoot(rootElement);
  window.__INVENTORYPLUS_PRICING_ROOT__ = root;
  root.render(<App />);
}
