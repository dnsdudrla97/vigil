import type { NextConfig } from "next";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const withBundleAnalyzer: (config: NextConfig) => NextConfig =
  process.env.ANALYZE === "true"
    ? require("@next/bundle-analyzer")({ enabled: true })
    : (config) => config;

const nextConfig: NextConfig = {
  outputFileTracingRoot: __dirname,
  turbopack: {
    resolveAlias: {
      "wagmi/connectors": path.resolve(__dirname, "lib/wagmiConnectorsShim.ts"),
    },
  },
  webpack: (config) => {
    config.externals.push("pino-pretty", "lokijs", "encoding");
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "wagmi/connectors": path.resolve(__dirname, "lib/wagmiConnectorsShim.ts"),
    };
    return config;
  },
};

export default withBundleAnalyzer(nextConfig);
