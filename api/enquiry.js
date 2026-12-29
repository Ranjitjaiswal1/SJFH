const { sendShopEmail } = require('./_email');

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.status(405).json({ ok: false, error: 'method_not_allowed' }); return; }
  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const name = String(body.name || '').trim().slice(0, 100);
  const mobile = String(body.mobile || '').trim().slice(0, 20);
  const item = String(body.item || '').trim().slice(0, 120);
  const message = String(body.message || '').trim().slice(0, 2000);
  if (!name || !mobile || !item) { res.status(400).json({ ok: false, error: 'missing_fields' }); return; }
  const sent = await sendShopEmail('SJFH Website Enquiry: ' + item + ' - ' + name, {
    name, mobile, furniture: item, message: message || '-'
  });
  if (sent) { res.status(200).json({ ok: true }); }
  else { res.status(503).json({ ok: false, error: 'email_send_failed' }); }
};
