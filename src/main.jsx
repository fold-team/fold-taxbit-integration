import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './theme.css'
import App from './App.jsx'

// The app passes ?theme=dark|light; anything else is treated as light. Only
// app builds that size the WebView to this page send it, so its presence also
// tells us the page must not scroll itself (see index.css).
const params = new URLSearchParams(window.location.search)
document.documentElement.dataset.theme = params.get('theme') === 'dark' ? 'dark' : 'light'
if (params.has('theme')) {
  document.documentElement.dataset.appSized = ''
}

createRoot(document.getElementById('root')).render(<App />)

// Tell the app how tall the page is, so it can size the WebView to fit and
// scroll the whole screen instead of scrolling inside the form. Older app
// builds ignore this message.
const root = document.getElementById('root')
let lastHeight = 0
const reportHeight = () => {
  const height = Math.ceil(root.getBoundingClientRect().height)
  if (height && height !== lastHeight) {
    lastHeight = height
    window.ReactNativeWebView?.postMessage(`height:${height}`)
  }
}
new ResizeObserver(reportHeight).observe(root)
