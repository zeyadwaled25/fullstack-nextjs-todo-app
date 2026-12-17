import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The Rust-free Prisma client loads its query compiler (.wasm) from disk at
  // runtime. Next's file tracer can't see that read, so include it explicitly
  // or the serverless functions on Vercel would crash with ENOENT.
  outputFileTracingIncludes: {
    "/**": ["./node_modules/.prisma/client/query_compiler_bg.wasm"],
  },
};

export default nextConfig;
