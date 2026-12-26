import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base: works under any GitHub Pages repo name.
export default defineConfig({ base: './', plugins: [react()] })
