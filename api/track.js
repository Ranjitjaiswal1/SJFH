const { get } = require('@vercel/blob');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'method_not_allowed' }); return; }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const orderId = String(body.orderId || '').trim().toUpperCase();
  const mobile = String(body.mobile || '').replace(/\D/g, '').slice(-10);
  if (!/^SJFH-\d{8}-[A-Z0-9]{4}$/.test(orderId) || mobile.length < 10) {
    res.status(400).json({ ok: false, error: 'invalid_details' }); return;
  }
  try {
    const result = await get('orders/' + orderId + '.json', { access: 'private' });
    if (!result || !result.stream) { res.status(404).json({ ok: false, error: 'order_not_found' }); return; }
    const text = await new Response(result.stream).text();
    const order = JSON.parse(text);
    if (String(order.mobile).replace(/\D/g, '').slice(-10) !== mobile) {
      res.status(404).json({ ok: false, error: 'order_not_found' }); return;
    }
    res.status(200).json({ ok: true, order: {
      orderId: order.orderId, item: order.item, quantity: order.quantity,
      status: order.status, createdAt: order.createdAt, updatedAt: order.updatedAt,
      history: order.history || []
    }});
  } catch (e) {
    console.log('track failed', e && e.message);
    res.status(502).json({ ok: false, error: 'track_failed' });
  }
};
