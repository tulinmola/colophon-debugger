import { defineConfig } from "vite"

export default defineConfig(function ({ mode }) {
  const build = {
    outDir: "../dist",
    minify: false,
    emptyOutDir: true,
    target: "es2022",
    assetsInlineLimit: 0
  }

  if (mode == "dist") {
    build.lib = {
      entry: "colophon-debugger.js",
      formats: ["es"],
      fileName: "colophon-debugger",
      cssFileName: "colophon-debugger"
    }
  }

  return {
    // The package is served from wherever a page installs it, so what it
    // fetches beside itself is found from the module and not the site's root.
    base: mode == "dist" ? "./" : "/",
    publicDir: mode != "dist",
    root: "./src",
    envDir: "../",
    envPrefix: "APP_",
    server: { fs: { strict: "extended" } },
    css: {
      preprocessorOptions: {
        scss: {
          additionalData: `
            @use "sass:math";
            @use "sass:color";
            @use "sass:list";
            @use "/css/_settings.scss" as *;
            @use "/css/_mixins.scss" as *;
          `
        }
      }
    },
    build
  }
})
