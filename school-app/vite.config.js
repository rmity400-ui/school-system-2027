import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500, // ដំឡើងដែនកំណត់ដល់ 1500 kB នោះវានឹងលែងលោតព្រមានទៀតហើយ!
  }
})