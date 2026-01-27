/// <reference types="vitest/config" />
import { name, version } from "#package.json";
import { defineConfig, loadEnv, UserConfig } from "vite";
import { config as testConfig } from "./test/config";

// // GitLab sets this for Pages jobs
// const isWebBuild =
//   process.env.BUILD_TARGET === "web" || process.env.GITLAB_PAGES === "true";

const config = defineConfig(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async ({ command, mode, isSsrBuild, isPreview }) => {
    if (isSsrBuild) throw new Error("SSR builds not supported on device");

    const env = loadEnv(mode, process.cwd(), "");

    const define = {
      __APP_VERSION__: JSON.stringify(version),
      __APP_NAME__: JSON.stringify(name),
      __NODE_ENV__: JSON.stringify(env["NODE_ENV"]),
    };

    const sharedOptions: UserConfig = {
      root: process.cwd(),
      base: "/",

      publicDir: "public",
      appType: "spa",
      define: define,
      test: testConfig,
      // resolve: {
      //   alias: {},
      // },
      build: {
        rollupOptions: {
          output: {
            // stable names (no hashes)
            entryFileNames: "assets/[name].js",
            chunkFileNames: "assets/[name].js",
            assetFileNames: "assets/[name][extname]",
          },
          onwarn: (warning, warn) => {
            warn(warning);
          },
        },
      },
    };

    const options: {
      [key: string | symbol]: UserConfig;
    } = {
      development: {},
      production: {},
    };

    switch (command) {
      case "serve": {
        return {
          mode: "development",
          ...sharedOptions,
          ...options.development,
        } satisfies UserConfig;
      }
      case "build":
      default: {
        return {
          mode: "production",
          ...sharedOptions,
          ...options.production,
        } satisfies UserConfig;
      }
    }
  }
);

export default config;
