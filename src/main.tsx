import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './style.css'

declare global {
  interface Window { Telegram?: { WebApp?: { ready: () => void; expand: () => void; initDataUnsafe?: { user?: { first_name?: string } } } } }
}
window.Telegram?.WebApp?.ready()
window.Telegram?.WebApp?.expand()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>
)