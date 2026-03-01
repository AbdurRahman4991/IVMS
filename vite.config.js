import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers'
import AutoImport from 'unplugin-auto-import/vite'
import path from 'path'
import vueJsx from '@vitejs/plugin-vue-jsx';

export default defineConfig({
  plugins: [
    vue(),
    vueJsx(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      dts: './auto-imports.d.ts', // optional: auto generate type defs
    }),
    Components({
      resolvers: [ElementPlusResolver()],
      dts: './components.d.ts', // optional: auto generate component defs
    }),
  ],
  optimizeDeps: {
    include: [
      'element-plus/es',
      'element-plus/es/components/base/style/css',
      'element-plus/es/components/icon/style/css',
      'element-plus/es/components/collapse-transition/style/css',
      'element-plus/es/components/dialog/style/css',
      'element-plus/es/components/card/style/css',
      'element-plus/es/components/switch/style/css',
      'element-plus/es/components/tag/style/css',
      'element-plus/es/components/form/style/css',
      'element-plus/es/components/form-item/style/css',
      'element-plus/es/components/input/style/css',
      'element-plus/es/components/button/style/css',
      'element-plus/es/components/avatar/style/css',
    ],
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'), // ✅ use cross-platform-safe version
    },
  },
})
