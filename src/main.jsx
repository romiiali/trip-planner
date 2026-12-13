import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { worker } from './mocks/browser.js'

worker.start({onUnhandledRequest : 'bypass'}).then(()=>{
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App/>
    </StrictMode>
)
})

// createRoot(document.getElementById('root')).render(
//   <StrictMode>
//     <App />
//   </StrictMode>,
// )
