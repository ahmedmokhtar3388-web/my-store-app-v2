import express, { Request, Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';

interface BookSourceEntry {
  identifier: string;
  pdfName: string;
  pdfSize: number;
  pdfUrl: string;
  embedUrl: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sourcesPath = path.resolve(__dirname, 'src', 'data', 'bookSources.json');
const BOOK_SOURCES: Record<string, BookSourceEntry> = JSON.parse(
  fs.readFileSync(sourcesPath, 'utf-8')
);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_BOOK_HOST = 'archive.org';

function isAllowedArchiveUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === ALLOWED_BOOK_HOST ||
        parsed.hostname.endsWith(`.${ALLOWED_BOOK_HOST}`))
    );
  } catch {
    return false;
  }
}

async function streamBookPdf(req: Request, res: Response, asAttachment: boolean) {
  const rawId = req.params.id;
  const bookId = typeof rawId === 'string' ? rawId : '';
  const source = Object.prototype.hasOwnProperty.call(BOOK_SOURCES, bookId)
    ? BOOK_SOURCES[bookId]
    : null;

  if (!source || !isAllowedArchiveUrl(source.pdfUrl)) {
    res.status(404).json({ error: 'الكتاب غير متاح حاليًا للتحميل المباشر.' });
    return;
  }

  const controller = new AbortController();
  req.on('close', () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });

  try {
    const upstreamHeaders: Record<string, string> = {
      'User-Agent': 'MishkatLibrary/1.0 (+https://mishkat.app)',
    };
    const rangeHeader = req.headers.range;
    if (typeof rangeHeader === 'string' && !asAttachment) {
      upstreamHeaders['Range'] = rangeHeader;
    }

    const upstream = await fetch(source.pdfUrl, {
      headers: upstreamHeaders,
      redirect: 'follow',
      signal: controller.signal,
    });

    if (!upstream.ok && upstream.status !== 206) {
      res.status(502).json({ error: 'تعذر جلب ملف الكتاب من المصدر حاليًا، يرجى المحاولة بعد قليل.' });
      return;
    }

    const contentType = upstream.headers.get('content-type') || 'application/pdf';
    if (!contentType.toLowerCase().includes('pdf') && !contentType.toLowerCase().includes('octet-stream')) {
      res.status(502).json({ error: 'تعذر التحقق من صيغة ملف الكتاب حاليًا.' });
      return;
    }

    const rawTitle = typeof req.query.title === 'string' ? req.query.title : bookId;
    const safeTitle = rawTitle.replace(/[\\/:*?"<>|\r\n]+/g, ' ').trim().slice(0, 80) || bookId;
    const encodedName = encodeURIComponent(`${safeTitle}.pdf`);
    const fallbackAscii = `${bookId.replace(/[^a-zA-Z0-9_-]/g, '') || 'mishkat-book'}.pdf`;

    res.status(upstream.status === 206 ? 206 : 200);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${asAttachment ? 'attachment' : 'inline'}; filename="${fallbackAscii}"; filename*=UTF-8''${encodedName}`
    );
    res.setHeader('X-Content-Type-Options', 'nosniff');

    const contentLength = upstream.headers.get('content-length');
    if (contentLength) res.setHeader('Content-Length', contentLength);
    const acceptRanges = upstream.headers.get('accept-ranges');
    if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);
    const contentRange = upstream.headers.get('content-range');
    if (contentRange) res.setHeader('Content-Range', contentRange);

    if (!upstream.body) {
      res.end();
      return;
    }

    const nodeStream = Readable.fromWeb(upstream.body as unknown as import('node:stream/web').ReadableStream);
    nodeStream.on('error', () => {
      if (!res.headersSent) {
        res.status(502).end();
      } else {
        res.end();
      }
    });
    nodeStream.pipe(res);
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return;
    if (!res.headersSent) {
      res.status(502).json({ error: 'حدث خطأ أثناء تحميل ملف الكتاب، يرجى المحاولة لاحقًا.' });
    }
  }
}

async function startServer() {
  const app = express();

  app.get('/api/books/:id/download', (req, res) => {
    void streamBookPdf(req, res, true);
  });

  app.get('/api/books/:id/pdf', (req, res) => {
    void streamBookPdf(req, res, false);
  });

  app.get('/api/books/:id/info', (req, res) => {
    const rawId = req.params.id;
    const bookId = typeof rawId === 'string' ? rawId : '';
    const source = Object.prototype.hasOwnProperty.call(BOOK_SOURCES, bookId)
      ? BOOK_SOURCES[bookId]
      : null;
    if (!source) {
      res.status(404).json({ error: 'not_found' });
      return;
    }
    res.json({
      id: bookId,
      pdfSize: source.pdfSize,
      embedUrl: source.embedUrl,
      downloadUrl: `/api/books/${encodeURIComponent(bookId)}/download`,
      streamUrl: `/api/books/${encodeURIComponent(bookId)}/pdf`,
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mishkat server running on http://localhost:${PORT}`);
  });
}

void startServer();
