import fs from 'node:fs';
import path from 'node:path';
import express from 'express';

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = process.cwd();

const ALLOWED_ROOT_FILES = new Set([
  'index.html',
  'styles.css',
  'app.js',
  'firebase-applet-config.json',
]);

const app = express();

// Serve allowed static root assets explicitly (never expose server.ts, .env, or rules)
app.get('/:filename', (req, res, next) => {
  const name = req.params.filename;
  if (!ALLOWED_ROOT_FILES.has(name)) {
    next();
    return;
  }
  const filePath = path.join(ROOT_DIR, name);
  if (!fs.existsSync(filePath)) {
    res.status(404).send('Not found');
    return;
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(filePath);
});

// Serve static studio garment images
app.use(
  '/images',
  express.static(path.join(ROOT_DIR, 'images'), {
    fallthrough: false,
    maxAge: '1d',
  })
);

// Serve index.html for root and SPA fallback
app.get('/', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(ROOT_DIR, 'index.html'));
});

app.use((_req, res) => {
  res.status(404).send('Not found');
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`HIRA TRADING INC pure HTML/CSS/JS portal listening on http://0.0.0.0:${PORT}`);
});
