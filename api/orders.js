const { put } = require('@vercel/blob');
const { sendShopEmail } = require('./_email');

function clean(v, max) { return String(v || '').trim().slice(0, max); }

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'method_not_allowed' }); return; }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const name = clean(body.name, 100);
  const mobile = clean(body.mobile, 20).replace(/[^0-9+]/g, '');
  const address = clean(body.address, 500);
  const item = clean(body.item, 120);
  const quantity = Math.max(1, Math.min(20, parseInt(body.quantity, 10) || 1));
  const note = clean(body.note, 1000);
  if (!name || mobile.replace(/\D/g, '').length < 10 || !address || !item) {
    res.status(400).json({ ok: false, error: 'missing_fields' }); return;
  }
  const now = new Date();
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const orderId = 'SJFH-' + datePart + '-' + rand;
  const order = {
    orderId, name, mobile, address, item, quantity, note,
    status: 'received',
    createdAt: now.toISOString(), updatedAt: now.toISOString(),
    history: [{ status: 'received', at: now.toISOString() }]
  };
  try {
    await put('orders/' + orderId + '.json', JSON.stringify(order), {
      access: 'private', contentType: 'application/json',
      addRandomSuffix: false, allowOverwrite: false
    });
  } catch (e) {
    console.log('order save failed', e && e.message);
    res.status(502).json({ ok: false, error: 'order_save_failed' }); return;
  }
  // Email notification to shop Gmail (best effort; order is already saved)
  const emailSent = await sendShopEmail('New SJFH Order ' + orderId + ': ' + item, {
    order_id: orderId, name, mobile, address, furniture: item,
    quantity: String(quantity), note: note || '-'
  });
  const waText = 'New Order ' + orderId + '\nName: ' + name + '\nMobile: ' + mobile +
    '\nItem: ' + item + ' x' + quantity + '\nAddress: ' + address + (note ? '\nNote: ' + note : '');
  res.status(200).json({
    ok: true, orderId, emailSent,
    whatsappUrl: 'https://wa.me/919102163272?text=' + encodeURIComponent(waText)
  });
};
