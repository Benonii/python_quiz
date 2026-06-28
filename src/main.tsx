import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// NOTE: React.StrictMode is intentionally NOT used here. In development it
// double-mounts components, which makes Pyodide's WebAssembly initialization
// hang indefinitely (a known Pyodide + StrictMode incompatibility), leaving the
// coding challenges stuck on "Starting Python…". StrictMode is a no-op in
// production builds, so dropping it only affects dev — and keeps the editor working.
createRoot(document.getElementById('root')!).render(<App />)
