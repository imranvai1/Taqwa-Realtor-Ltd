import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Configure Cloudinary strictly from server-side environment variables
const cloudinaryCloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
const cloudinaryApiKey = process.env.CLOUDINARY_API_KEY || '';
const cloudinaryApiSecret = process.env.CLOUDINARY_API_SECRET || '';

const isCloudinaryConfigured = Boolean(
  cloudinaryCloudName &&
    cloudinaryApiKey &&
    cloudinaryApiSecret &&
    !cloudinaryCloudName.startsWith('MY_') &&
    !cloudinaryApiKey.startsWith('MY_') &&
    !cloudinaryApiSecret.startsWith('MY_')
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: cloudinaryCloudName,
    api_key: cloudinaryApiKey,
    api_secret: cloudinaryApiSecret,
    secure: true,
  });
}

// Simple in-memory rate limiter for public endpoints
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Enterprise Security Headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');

    const cspDirectives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://maps.googleapis.com https://*.googleapis.com https://apis.google.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://maps.googleapis.com https://maps.gstatic.com https://*.google.com https://*.googleapis.com https://*.googleusercontent.com",
      "connect-src 'self' ws: wss: https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://api.cloudinary.com https://*.run.app",
      "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
      "object-src 'none'",
      "base-uri 'self'",
    ];
    res.setHeader('Content-Security-Policy', cspDirectives.join('; '));
    next();
  });

  // Health endpoint
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Takwa Realtor Homes Limited',
      cloudinaryConfigured: isCloudinaryConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  // Cloudinary configuration check (never exposes API secret)
  app.get('/api/cloudinary/status', (_req, res) => {
    res.json({
      configured: isCloudinaryConfigured,
      cloudName: isCloudinaryConfigured ? cloudinaryCloudName : null,
      maxFileSizeBytes: 8 * 1024 * 1024,
      allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
    });
  });

  // Signed Cloudinary upload parameters endpoint (server-side signature only)
  app.post('/api/cloudinary/sign', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (!checkRateLimit(`sign:${clientIp}`, 30, 60_000)) {
      res.status(429).json({ error: 'Too many upload signature requests. Please wait a moment.' });
      return;
    }

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required for property image uploads.' });
      return;
    }

    if (!isCloudinaryConfigured) {
      res.status(503).json({
        configured: false,
        error:
          'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not yet configured on the server.',
      });
      return;
    }

    const folderInput = typeof req.body?.folder === 'string' ? req.body.folder : 'takwa_properties';
    const sanitizedFolder = folderInput.replace(/[^a-zA-Z0-9_/-]/g, '').slice(0, 64) || 'takwa_properties';
    const timestamp = Math.round(Date.now() / 1000);

    const paramsToSign: Record<string, string | number> = {
      folder: sanitizedFolder,
      timestamp,
      transformation: 'q_auto,f_auto',
    };

    const signature = cloudinary.utils.api_sign_request(paramsToSign, cloudinaryApiSecret);

    res.json({
      configured: true,
      signature,
      timestamp,
      folder: sanitizedFolder,
      cloudName: cloudinaryCloudName,
      apiKey: cloudinaryApiKey,
      transformation: 'q_auto,f_auto',
    });
  });

  // Server-side Cloudinary image deletion endpoint
  app.post('/api/cloudinary/delete', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!isCloudinaryConfigured) {
      res.status(503).json({ error: 'Cloudinary is not configured on the server.' });
      return;
    }

    const publicId = typeof req.body?.publicId === 'string' ? req.body.publicId.trim() : '';
    if (!publicId || publicId.length > 200) {
      res.status(400).json({ error: 'Invalid Cloudinary publicId.' });
      return;
    }

    try {
      const result = await cloudinary.uploader.destroy(publicId);
      res.json({ deleted: true, result });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to delete Cloudinary image.',
      });
    }
  });

  // Future Payment Architecture Readiness Metadata (Phase 10)
  app.get('/api/payments/readiness', (_req, res) => {
    res.json({
      enabled: false,
      phase: 'prepared-v2',
      plannedGateways: ['bKash', 'Nagad', 'Card'],
      supportedCycles: ['one_time', 'monthly', 'annual'],
      note: 'Payment processing is disabled in v1; schema and plan definitions are prepared for Phase 2 activation.',
    });
  });

  // SEO: robots.txt
  app.get('/robots.txt', (req, res) => {
    const origin = process.env.APP_URL && !process.env.APP_URL.startsWith('MY_')
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /dashboard',
        'Disallow: /admin',
        'Disallow: /api/',
        `Sitemap: ${origin}/sitemap.xml`,
      ].join('\n')
    );
  });

  // SEO: XML Sitemap
  app.get('/sitemap.xml', (req, res) => {
    const origin = process.env.APP_URL && !process.env.APP_URL.startsWith('MY_')
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;

    const staticRoutes = [
      { loc: '/', priority: '1.0', changefreq: 'daily' },
      { loc: '/properties', priority: '0.9', changefreq: 'hourly' },
      { loc: '/buy', priority: '0.9', changefreq: 'hourly' },
      { loc: '/rent', priority: '0.9', changefreq: 'hourly' },
      { loc: '/about', priority: '0.7', changefreq: 'monthly' },
      { loc: '/services', priority: '0.7', changefreq: 'monthly' },
      { loc: '/contact', priority: '0.7', changefreq: 'monthly' },
      { loc: '/privacy', priority: '0.3', changefreq: 'yearly' },
      { loc: '/terms', priority: '0.3', changefreq: 'yearly' },
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticRoutes
  .map(
    (route) => `  <url>
    <loc>${origin}${route.loc}</loc>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml').send(xml);
  });

  // Vite dev middleware or static dist serving
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Takwa Realtor Homes Limited server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
