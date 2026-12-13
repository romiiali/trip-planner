import { handler, serverControl } from './handlers'
import { setupWorker } from 'msw/browser'

export const worker = setupWorker(...handler)
window.serverControl = serverControl
