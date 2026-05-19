import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 8080
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core-vendor',
              test: /node_modules[\\/]three([\\/]|$)/,
              priority: 50,
            },
            {
              name: 'three-react-vendor',
              test: /node_modules[\\/]@react-three/,
              priority: 45,
            },
            {
              name: 'animation-vendor',
              test: /node_modules[\\/](gsap|framer-motion)/,
              priority: 30,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom)/,
              priority: 20,
            },
            {
              name: 'vendor',
              test: /node_modules/,
              priority: 10,
            }
          ]
        }
      }
    }
  }
})

