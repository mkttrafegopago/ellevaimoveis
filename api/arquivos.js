/* Lista e apaga os arquivos salvos pelo gerador (pasta envios/ da Vercel Blob). */
import { list, del } from '@vercel/blob';

const semArmazem = (msg) => /BLOB_READ_WRITE_TOKEN|No token found|token/i.test(msg);

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const arquivos = [];
      let cursor;
      do {
        const r = await list({ prefix: 'envios/', cursor, limit: 1000 });
        for (const b of r.blobs) arquivos.push({ url: b.url, downloadUrl: b.downloadUrl, pathname: b.pathname, size: b.size, uploadedAt: b.uploadedAt });
        cursor = r.hasMore ? r.cursor : undefined;
      } while (cursor);
      return res.status(200).json({ arquivos });
    }
    if (req.method === 'DELETE') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      let u;
      try { u = new URL(String(body.url || '')); } catch (_) { return res.status(400).json({ error: 'Arquivo inválido' }); }
      if (!u.hostname.endsWith('.blob.vercel-storage.com') || !u.pathname.startsWith('/envios/')) return res.status(400).json({ error: 'Arquivo inválido' });
      await del(u.toString());
      return res.status(200).json({ ok: true });
    }
    return res.status(405).json({ error: 'Método não permitido' });
  } catch (e) {
    const msg = String((e && e.message) || e);
    return res.status(semArmazem(msg) ? 503 : 500).json({ error: msg, semArmazem: semArmazem(msg) });
  }
}
