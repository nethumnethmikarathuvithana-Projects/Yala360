// ─── Imports ──────────────────────────────────────────────────────────────────
// StrictMode: wraps the app to highlight potential issues during development (e.g., double renders)
import { StrictMode } from 'react'
// createRoot: React 18 API for mounting the app into the HTML DOM
import { createRoot } from 'react-dom/client'
// Global CSS styles that apply to the entire application
import './index.css'
// The root component of the whole React application
import App from './App.tsx'

// Log to console to confirm this file ran — useful when debugging blank screens
console.log('main.tsx is executing');

try {
  // Find the <div id="root"> in index.html — this is where React will render the UI
  const rootElement = document.getElementById('root');

  // If there is no #root element (e.g. HTML is broken), throw an error immediately
  if (!rootElement) throw new Error('Failed to find the root element');

  // Create the React root — this is the entry point for React to take control of the DOM
  const root = createRoot(rootElement);

  // Confirm in the console that React is about to render
  console.log('Root created, rendering App');

  // Render the App component inside StrictMode
  // StrictMode only affects development — it has no impact in production builds
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
} catch (e) {
  // If anything goes wrong during startup, log a clear error message
  // This prevents a completely silent blank screen with no explanation
  console.error('Error during render:', e);
}
