import type { NextConfig } from "next";
const config: NextConfig = {
  devIndicators: false,
  images: { imageSizes: [32, 48, 64, 96, 128, 256, 384, 480] },
  turbopack: { root: process.cwd() },
};
export default config;
