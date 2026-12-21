import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const FIREBASE_SNIPPET = `  <script type="module">
  // Import the functions you need from the SDKs you need
  import { initializeApp } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js";
  import { getAnalytics } from "https://www.gstatic.com/firebasejs/13.2.0/firebase-analytics.js";
  // Your web app's Firebase configuration
  const firebaseConfig = {
    apiKey: "AIzaSyCVb60N58hNr2U0E_KUp8I9bOqvnpWyBRU",
    authDomain: "sign-in-4f969.firebaseapp.com",
    databaseURL: "https://sign-in-4f969-default-rtdb.firebaseio.com",
    projectId: "sign-in-4f969",
    storageBucket: "sign-in-4f969.firebasestorage.app",
    messagingSenderId: "761483454383",
    appId: "1:761483454383:web:0130be356302213056715a",
    measurementId: "G-9NHS6SHXKD"
  };
  // Initialize Firebase (isolated so offline / file:// never blocks the app)
  try {
    const app = initializeApp(firebaseConfig);
    getAnalytics(app);
  } catch (err) {
    console.warn("Firebase analytics unavailable:", err);
  }
  </script>`

function inlineSingleHtmlPlugin(): Plugin {
  let outHtml: string | null = null

  return {
    name: 'inline-single-html',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html']
      if (!htmlAsset || htmlAsset.type !== 'asset') return

      let html = String(htmlAsset.source)

      // Inline CSS assets referenced by <link rel="stylesheet" href="...">
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'asset' && fileName.endsWith('.css')) {
          const css = String(item.source).replace(/<\/style/gi, '<\\/style')
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const linkRegex = new RegExp(
            `<link\\b[^>]*rel=["']stylesheet["'][^>]*href=["'](?:\\.\\/|\\/)?${escaped}["'][^>]*>`,
            'i'
          )
          if (linkRegex.test(html)) {
            html = html.replace(linkRegex, () => `<style>${css}</style>`)
            delete bundle[fileName]
          }
        }
      }

      // Inline favicon.svg as data URI so no external asset file is needed on file://
      const faviconPath = path.resolve(import.meta.dirname, 'public', 'favicon.svg')
      if (fs.existsSync(faviconPath)) {
        const svgData = fs.readFileSync(faviconPath, 'utf-8')
        const dataUri = `data:image/svg+xml;base64,${Buffer.from(svgData).toString('base64')}`
        html = html.replace(
          /<link\b[^>]*rel=["']icon["'][^>]*href=["'](?:\.\/|\/)?favicon\.svg["'][^>]*>/i,
          `<link rel="icon" type="image/svg+xml" href="${dataUri}" />`
        )
      }

      // Inline bundled entry JS as a classic <script> (works directly over file:// without module CORS errors)
      for (const [fileName, item] of Object.entries(bundle)) {
        if (item.type === 'chunk' && item.isEntry) {
          const code = item.code.replace(/<\/script/gi, '<\\/script')
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
          const scriptRegex = new RegExp(
            `<script\\b[^>]*src=["'](?:\\.\\/|\\/)?${escaped}["'][^>]*><\\/script>`,
            'i'
          )
          if (scriptRegex.test(html)) {
            html = html.replace(scriptRegex, '')
            html = html.replace(
              /<\/body>/i,
              () => `  <script>${code}</script>\n${FIREBASE_SNIPPET}\n  </body>`
            )
            delete bundle[fileName]
          }
        }
      }

      htmlAsset.source = html
      outHtml = html
    },
    closeBundle() {
      if (outHtml) {
        const rootIndexPath = path.resolve(import.meta.dirname, '..', 'index.html')
        fs.writeFileSync(rootIndexPath, outHtml, 'utf-8')
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    inlineSingleHtmlPlugin(),
  ],
  build: {
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      output: {
        format: 'iife',
        codeSplitting: false,
        entryFileNames: 'assets/app.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
  server: {
    port: 5173,
    open: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
      },
    },
  },
})
