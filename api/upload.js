/* Libera o envio de um arquivo do gerador direto para a Vercel Blob (o arquivo não passa por aqui). */
import { handleUpload } from '@vercel/blob/client';

const CAMINHO = /^envios\/(imoveis|inspira)\/\d{1,12}\/(feed|stories|video)\/[0-9]{8}-[0-9]{4}__[\w.-]{1,120}\.(zip|mp4)$/;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
    const json = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!CAMINHO.test(pathname)) throw new Error('Caminho de arquivo inválido');
        return {
          allowedContentTypes: ['application/zip', 'video/mp4'],
          maximumSizeInBytes: 500 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: String((e && e.message) || e) });
  }
}
