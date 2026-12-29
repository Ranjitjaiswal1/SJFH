// Sends an email to the shop Gmail via Web3Forms (primary) with FormSubmit fallback.
async function sendShopEmail(subject, fields) {
  const accessKey = process.env.WEB3FORMS_ACCESS_KEY;
  if (accessKey) {
    try {
      const r = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.assign({
          access_key: accessKey,
          subject: subject,
          from_name: 'SJFH Website'
        }, fields))
      });
      const data = await r.json().catch(() => ({}));
      console.log('web3forms email', r.status, JSON.stringify(data).slice(0, 200));
      if (data.success) return true;
    } catch (e) { console.log('web3forms email failed', e && e.message); }
  }
  try {
    const r = await fetch('https://formsubmit.co/ajax/shreejaiswalfurniturehouse@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', 'Accept': 'application/json',
        'Referer': 'https://shree-jaiswal-furniture-house.vercel.app/',
        'Origin': 'https://shree-jaiswal-furniture-house.vercel.app'
      },
      body: JSON.stringify(Object.assign({}, fields, {
        _subject: subject, _template: 'table', _captcha: 'false',
        _url: 'https://shree-jaiswal-furniture-house.vercel.app/'
      }))
    });
    const text = await r.text();
    let data = {}; try { data = JSON.parse(text); } catch (e) {}
    console.log('formsubmit email', r.status, text.slice(0, 200));
    return data.success === true || data.success === 'true';
  } catch (e) {
    console.log('formsubmit email failed', e && e.message);
    return false;
  }
}
module.exports = { sendShopEmail };
