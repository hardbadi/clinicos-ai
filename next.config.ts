import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Prisma 7 ships @prisma/client as a native driver-adapter package.
  // Keeping it (and `pg`) external to the bundle avoids Turbopack trying
  // to trace/bundle native + generated engine code it doesn't need to.
  serverExternalPackages: ["@prisma/client", "pg"],

  turbopack: {
    resolveAlias: {
      ".prisma/client/default": "./node_modules/.prisma/client/default.js",
    },
  },

  images: {
    // Clerk avatars today; clinic logo uploads (UploadThing) join this
    // list in a later phase. Kept narrow on purpose.
    remotePatterns: [
      { protocol: "https", hostname: "img.clerk.com" },
      { protocol: "https", hostname: "images.clerk.dev" },
    ],
  },
};

export default nextConfig;
