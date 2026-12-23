import type { NextConfig } from 'next'

const config: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [85],
    // Saat pengembangan, foto yang diganti dengan nama sama harus langsung terlihat.
    ...(process.env.NODE_ENV === 'development' && { minimumCacheTTL: 1 }),
  },
}

export default config
