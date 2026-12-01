import { demoApi } from '../demo/demoApi.ts'
import type { QuotationApi } from './types.ts'

// The backend does not have these endpoints yet (roadmap Phase 9), so the screens use the demo
// backend in src/demo/. To connect the real backend, replace demoApi with an implementation of
// QuotationApi that calls it; the screens do not change.
export const api: QuotationApi = demoApi
