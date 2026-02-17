import { defineConfig } from "vite";
import glsl from "vite-plugin-glsl";

export default defineConfig({
	base: "./",
	plugins: [glsl()],
	build: {
		outDir: "dist",
		minify: "terser",
		terserOptions: {
			compress: {
				passes: 10,
			},
			mangle: true,
		},
		reportCompressedSize: true,
		rollupOptions: {
			output: {
				entryFileNames: "main.js",
				chunkFileNames: "[name].js",
				assetFileNames: "[name].[ext]",
				format: "iife",
			},
		},
	},
	server: {
		port: 5173,
		host: true,
		cors: true,
		hmr: {
			protocol: "ws",
			host: "localhost",
			port: 5173,
		},
		watch: {
			usePolling: true,
		},
	},
	preview: {
		port: 4173,
		cors: true,
	},
});
