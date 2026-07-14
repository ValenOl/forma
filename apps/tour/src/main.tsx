import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// No StrictMode: photo-sphere-viewer's virtual-tour plugin does async,
// imperative init tied directly to mount, and doesn't tolerate the
// double-mount StrictMode does in dev (throws on the loadNode race).
createRoot(document.getElementById('root')!).render(<App />)
