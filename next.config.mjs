/** @type {import('next').NextConfig} */
const nextConfig = {
  // Future AGI's traceAI SDK is loaded server-side only, when keys are present.
  serverExternalPackages: ["@traceai/fi-core"],
};
export default nextConfig;
