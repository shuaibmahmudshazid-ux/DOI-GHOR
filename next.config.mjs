/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  serverExternalPackages: ["firebase-admin", "@aws-sdk/client-s3"],
};

export default nextConfig;
