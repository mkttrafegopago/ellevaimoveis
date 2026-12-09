/* Libera o envio de um arquivo do gerador direto para a Vercel Blob (o arquivo não passa por aqui).
   Usa URL pré-assinada, que funciona com o acesso OIDC dos armazenamentos novos da Vercel. */
import { handleUploadPresigned } from '@vercel/blob/client';
import { issueSignedToken } from '@vercel/blob';

const CAMINHO = /^envios\/(imoveis|inspira)\/\d{1,12}\/(feed|stories|video)\/[0-9]{8}-[0-9]{6}-[a-z0-9]{4}__[\w.-]{1,120}\.(zip|mp4)$/;
const TIPOS = ['application/zip', 'video/mp4'];
const MAXIMO = 500 * 1024 * 1024;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
    const json = await handleUploadPresigned({
      body,
      request: req,
      /* a chave só serve para avisos de envio concluído, que este gerador não usa */
      webhookPublicKey: process.env.BLOB_WEBHOOK_PUBLIC_KEY || 'sem-aviso-de-envio',
      getSignedToken: async (pathname) => {
        if (!CAMINHO.test(pathname)) throw new Error('Caminho de arquivo inválido');
        const token = await issueSignedToken({ pathname, operations: ['put'], allowedContentTypes: TIPOS, maximumSizeInBytes: MAXIMO });
        return { token, urlOptions: { allowedContentTypes: TIPOS, maximumSizeInBytes: MAXIMO } };
      },
    });
    return res.status(200).json(json);
  } catch (e) {
    return res.status(400).json({ error: String((e && e.message) || e) });
  }
}
