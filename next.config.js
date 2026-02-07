/** @type {import('next').NextConfig} */
module.exports = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'refur-app.s3.ap-south-1.amazonaws.com',
        port: '',
      },
    ],
  },
};
