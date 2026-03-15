import { MOCK_DELAY_MS } from '../config'

export const delay = async (ms: number = MOCK_DELAY_MS): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, ms))
}
