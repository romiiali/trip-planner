import { handler } from "./handlers"
import { setupWorker } from 'msw/browser'


export const worker = setupWorker(...handler)