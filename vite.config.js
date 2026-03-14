import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// CHANGE THIS to match your GitHub repo name if different
const REPO_NAME = 'akguardian'

export default defineConfig({
  plugins: [react()],
  base: `/${REPO_NAME}/`,
})
