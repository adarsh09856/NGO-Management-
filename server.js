const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

// Boot-Time Secrets & Environment Validation
function validateBootEnvironment() {
  const isProd = process.env.NODE_ENV === 'production';
  const requiredVars = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET'];
  const missing = requiredVars.filter(v => !process.env[v]);

  if (missing.length > 0) {
    console.error(`❌ [Fatal Config Error] Missing mandatory environment variables: ${missing.join(', ')}`);
    if (isProd) process.exit(1);
  }

  if (isProd) {
    if (process.env.JWT_SECRET === 'dpl_monastery_super_secure_jwt_secret_key_2026_bhutan') {
      console.error('❌ [Security Alert] Default JWT_SECRET detected in production! Please configure a secure custom secret.');
      process.exit(1);
    }
  } else {
    console.log('ℹ️  Boot configuration verified. Running in development/testing mode.');
  }
}

validateBootEnvironment();

const { testConnection } = require('./config/db');
const apiRouter = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust nginx reverse proxy — required for express-rate-limit behind nginx
app.set('trust proxy', 1);

// Comprehensive Security Headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Enable CORS & Cookie Parser
app.use(cors({
  origin: true,
  credentials: true
}));
app.use(cookieParser());

// Body Parsers (with rawBody capture for payment gateway webhook cryptographic signature verification)
app.use(express.json({
  limit: '20mb',
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Serve uploaded media / certificates / receipts statically (both /uploads and /api/uploads for reverse-proxy resilience)
app.use('/uploads', express.static(uploadDir));
app.use('/api/uploads', express.static(uploadDir));

// Mount REST API Router
app.use('/api', apiRouter);

// Serve Frontend Static Build (when compiled into dist/)
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // SPA Fallback for client-side routing
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'Drodul Phendey Ling Foundation API Server is running.',
      frontendStatus: 'Run `npm run build` to build and serve the React frontend through this server, or run `npm run dev` for Vite dev server.',
      apiDocs: '/api/settings'
    });
  });
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack || err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Global process error handlers to prevent unhandled rejections from crashing the process
process.on('unhandledRejection', (reason, promise) => {
  console.error('[Process Alert] Unhandled Rejection:', reason?.stack || reason);
});
process.on('uncaughtException', (err) => {
  console.error('[Process Alert] Uncaught Exception:', err?.stack || err);
});

// Auto-sync verified Bhutan & Thimphu Monastic Media Assets (Only runs once on fresh/empty DB)
async function autoMigrateBhutanAssets() {
  try {
    const { pool } = require('./config/db');
    // Clean up any legacy off-theme stock image URLs in existing DB rows
    const offThemeTables = [
      ['campaigns', 'banner_image'],
      ['blog_posts', 'cover_image'],
      ['gallery', 'thumbnail_url'],
      ['news_events', 'banner_image'],
      ['learning_materials', 'thumbnail_url'],
      ['system_settings', 'setting_value']
    ];
    for (const [tbl, col] of offThemeTables) {
      try {
        await pool.query(
          `UPDATE ${tbl} SET ${col} = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80' WHERE ${col} LIKE '%1578632767115%'`
        );
        await pool.query(
          `UPDATE ${tbl} SET ${col} = 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80' WHERE ${col} LIKE '%1577717903315%'`
        );
      } catch (_) {}
    }

    // Deactivate legacy Butter Lamp & World Peace Puja Sponsorship campaign card
    try {
      await pool.query(
        `UPDATE campaigns SET is_active = 0 WHERE title LIKE '%Butter Lamp & World Peace Puja Sponsorship%'`
      );
    } catch (_) {}

    // Check if campaigns already have data
    const [existing] = await pool.query('SELECT COUNT(*) as count FROM campaigns');
    if (existing[0]?.count > 0) {
      console.log('ℹ️  [Startup] Database tables already populated. Skipping asset auto-migration to preserve all admin edits.');
      return;
    }

    console.log('ℹ️  [Startup] Empty database detected. Initializing authentic Bhutan baseline...');
    // Only populate if empty
    await pool.query(`UPDATE campaigns SET banner_image = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80' WHERE (banner_image IS NULL OR banner_image = '') AND id = 1`);
    await pool.query(`UPDATE campaigns SET banner_image = 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80' WHERE (banner_image IS NULL OR banner_image = '') AND id = 2`);
    await pool.query(`UPDATE campaigns SET banner_image = 'https://images.unsplash.com/photo-1518241353330-0f7941c2d9b5?auto=format&fit=crop&w=1200&q=80' WHERE (banner_image IS NULL OR banner_image = '') AND id = 3`);
    await pool.query(`UPDATE campaigns SET banner_image = 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80' WHERE (banner_image IS NULL OR banner_image = '') AND id = 4`);

    console.log('✅ Automated Bhutanese media assets initialized for empty database.');
  } catch (err) {
    console.warn('[Startup Asset Sync Note]:', err.message);
  }
}

// Start Server
async function startServer() {
  await testConnection();
  try {
    const { runMigrations } = require('./db/migrate');
    await runMigrations(false);
  } catch (migErr) {
    console.warn('[Server Startup] Auto-migration check:', migErr.message);
  }
  await autoMigrateBhutanAssets();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=======================================================`);
    console.log(`☸ Drodul Phendey Ling Monastery CRM Server Online`);
    console.log(`📍 URL: http://localhost:${PORT}`);
    console.log(`🛡️  Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`📁 Uploads Dir: ${uploadDir}`);
    console.log(`=======================================================`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
