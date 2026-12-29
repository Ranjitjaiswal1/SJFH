const { get, put } = require('@vercel/blob');
const STATUSES = ['received', 'confirmed', 'making', 'out_for_delivery', 'delivered', 'cancelled'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'method_not_allowed' }); return; }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  if (!process.env.ADMIN_PIN || String(body.pin || '') !== process.env.ADMIN_PIN) {
    res.status(401).json({ ok: false, error: 'wrong_pin' }); return;
  }
  const orderId = String(body.orderId || '').trim().toUpperCase();
  const status = String(body.status || '').trim();
  if (!/^SJFH-\d{8}-[A-Z0-9]{4}$/.test(orderId) || !STATUSES.includes(status)) {
    res.status(400).json({ ok: false, error: 'invalid_details' }); return;
  }
  try {
    const result = await get('orders/' + orderId + '.json', { access: 'private' });
    if (!result || !result.stream) { res.status(404).json({ ok: false, error: 'order_not_found' }); return; }
    const order = JSON.parse(await new Response(result.stream).text());
    order.status = status;
    order.updatedAt = new Date().toISOString();
    order.history = order.history || [];
    order.history.push({ status, at: order.updatedAt });
    await put('orders/' + orderId + '.json', JSON.stringify(order), {
      access: 'private', contentType: 'application/json',
      addRandomSuffix: false, allowOverwrite: true
    });
    res.status(200).json({ ok: true, orderId, status });
  } catch (e) {
    console.log('status update failed', e && e.message);
    res.status(502).json({ ok: false, error: 'update_failed' });
  }
};
