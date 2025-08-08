/** @type {import('next').NextConfig} */
const nextConfig = {
    typescript: {
        ignoreBuildErrors: true,
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'lovely-flamingo-139.convex.cloud',
            },
            {
                protocol: 'https',
                hostname: 'proper-raven-448.convex.cloud',
            },
            {
                protocol: 'https',
                hostname: 'img.clerk.com', // ✅ COMMA WAS MISSING AFTER THIS LINE
            },
            {
                protocol: 'http', // ✅ Allow HTTP for local dev
                hostname: '127.0.0.1',
                port: '3210', // optional, can be removed to allow any port
            },
        ],
    },
};

export default nextConfig;
