import { createClientFromRequest } from 'npm:@base44/sdk@0.8.53';

// Admins only: an English rendering of one message so staff can read and reply
// to notes written in another language. Bounded input, translation only.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Admins only' }, { status: 403 });

    const payload = await req.json().catch(() => ({}));
    const text = String(payload.text || '').trim();
    if (!text) return Response.json({ error: 'Nothing to translate' }, { status: 400 });
    if (text.length > 4000) return Response.json({ error: 'That message is too long to translate' }, { status: 400 });

    const prompt =
      'Translate the message below into clear, natural English. Keep the writer\'s meaning, tone and every name exactly as written. If it is already in English, return it unchanged. Reply with the translation only: no notes, no quotation marks, no preamble.\n\nMESSAGE:\n' +
      text;

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const translation = typeof result === 'string' ? result : (result?.response || result?.text || '');
    if (!translation) return Response.json({ error: 'No translation came back. Please try again.' }, { status: 502 });

    return Response.json({ translation: String(translation).trim() });
  } catch (error: any) {
    console.log('translateInboxMessage error: ' + error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}