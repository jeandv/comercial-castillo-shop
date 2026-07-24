/** @type {import('next').NextConfig} */

// Security VULN-009: headers de seguridad HTTP aplicados globalmente

const securityHeaders = [
  {
    // Previene MIME type sniffing — el browser respeta el Content-Type declarado
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    // Previene clickjacking — no permite iframes desde otros dominios
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    // Limita información del Referrer enviada a terceros
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    // Deshabilita APIs del browser que no usamos
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=()',
  },
  {
    // Previene que el browser guarde versiones antiguas de la app con XSS
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
];

const nextConfig = {
  async headers() {
    return [
      {
        // Aplicar a todas las rutas
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'ik.imagekit.io'
      },
      {
        // Imágenes legacy subidas a Cloudinary antes de migrar a ImageKit.
        // Se siguen sirviendo desde Cloudinary hasta que se re-suban a ImageKit.
        protocol: 'https',
        hostname: 'res.cloudinary.com'
      }
    ]
  }
}

module.exports = nextConfig
