/**
 * main.jsx — Application entry point.
 *
 * This file bootstraps the React application by:
 * 1. Importing the global CSS (Tailwind CSS directives + custom animations)
 * 2. Finding the root DOM element (#root) defined in index.html
 * 3. Rendering the App component inside React's StrictMode for development warnings
 */

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)