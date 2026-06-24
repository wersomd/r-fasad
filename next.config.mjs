/** @type {import('next').NextConfig} */
const nextConfig = {
  // node:sqlite is a Node builtin and is treated as external automatically.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
};

export default nextConfig;
