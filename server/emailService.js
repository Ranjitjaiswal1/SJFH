const nodemailer = require('nodemailer')
const fs = require('fs')
const path = require('path')

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'shreejaiswalfurniturehouse@gmail.com'
const OWNER_WHATSAPP = process.env.OWNER_WHATSAPP || '919102163272'

/**
 * Format structured WhatsApp message for the store owner
 */
const formatOwnerWhatsAppMessage = (order) => {
  const orderId = String(order._id || Date.now()).slice(-6).toUpperCase()
  const dateStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' })
  const customerName = order.shippingAddress?.name || order.user?.name || 'Customer'
  const customerPhone = order.shippingAddress?.phone || order.user?.phone || 'N/A'
  const address = `${order.shippingAddress?.address || ''}, ${order.shippingAddress?.city || ''}${order.shippingAddress?.pincode ? ` - ${order.shippingAddress.pincode}` : ''}, ${order.shippingAddress?.state || 'Bihar'}`

  const itemsLines = (order.items || []).map((item, index) => {
    const qty = item.qty || 1
    const itemTotal = Number(item.price * qty).toLocaleString('en-IN')
    return `${index + 1}. *${item.name}* (Qty: ${qty}) - ₹${itemTotal}`
  }).join('\n')

  const total = Number(order.totalAmount || 0).toLocaleString('en-IN')
  const payment = order.paymentMethod || 'Cash on Delivery'

  return `🛒 *NEW ORDER RECEIVED!*
*Shree Jaiswal Furniture House*
━━━━━━━━━━━━━━━━━━━━
📦 *Order ID*: #${orderId}
📅 *Date*: ${dateStr}

👤 *Customer Details*:
• *Name*: ${customerName}
• *Phone*: ${customerPhone}
• *Address*: ${address}

🛋️ *Ordered Items*:
${itemsLines}

━━━━━━━━━━━━━━━━━━━━
💰 *Total Amount*: ₹${total}
💳 *Payment Mode*: ${payment}
🚚 *Delivery*: Free Delivery within 50 KM (All Over India Delivery)
━━━━━━━━━━━━━━━━━━━━
👉 *Action*: Please call customer to confirm and start dispatch!
📧 *Email Alert*: Sent to ${ADMIN_EMAIL}`
}

/**
 * Build direct WhatsApp click-to-chat URL for store owner
 */
const getOwnerWhatsAppUrl = (order) => {
  const text = formatOwnerWhatsAppMessage(order)
  return `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(text)}`
}

// Configure transporter
const getTransporter = () => {
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: Number(process.env.EMAIL_PORT) === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    })
  }
  return null
}

// Log to file as persistent backup
const logEmailToFile = (type, subject, content) => {
  try {
    const logPath = path.join(__dirname, 'emails_sent.log')
    const entry = `\n========================================\n[${new Date().toISOString()}] TYPE: ${type}\nTO: ${ADMIN_EMAIL}\nSUBJECT: ${subject}\n----------------------------------------\n${content}\n========================================\n`
    fs.appendFileSync(logPath, entry, 'utf8')
  } catch (err) {
    console.error('Failed to write email to log file:', err)
  }
}

/**
 * Send customer enquiry notification to shareejaiswalfurniturehouse@gmail.com
 */
const sendEnquiryNotification = async (enquiry) => {
  const subject = `💬 New Furniture Enquiry: ${enquiry.name} (${enquiry.phone})`
  
  const textContent = `
New Customer Enquiry Received!
----------------------------------------
Name: ${enquiry.name}
Phone: ${enquiry.phone}
Date: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}

Message / Requirements:
"${enquiry.message}"

----------------------------------------
Quick WhatsApp Reply: https://wa.me/91${enquiry.phone.replace(/[^0-9]/g, '')}
`

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #d97706; padding: 20px; text-align: center; color: #ffffff;">
        <h2 style="margin: 0; font-size: 20px;">Shree Jaiswal Furniture House</h2>
        <p style="margin: 5px 0 0; font-size: 14px; opacity: 0.9;">New Customer Custom Enquiry</p>
      </div>

      <div style="padding: 24px; color: #334155;">
        <p style="font-size: 16px; margin-top: 0;">A customer has submitted a furniture enquiry on your website:</p>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <tr>
            <td style="padding: 8px 0; color: #64748b; font-weight: bold; width: 120px;">Customer Name:</td>
            <td style="padding: 8px 0; font-size: 16px; font-weight: bold; color: #0f172a;">${enquiry.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Phone Number:</td>
            <td style="padding: 8px 0; font-size: 16px; color: #0f172a;">
              <a href="tel:${enquiry.phone}" style="color: #d97706; text-decoration: none; font-weight: bold;">${enquiry.phone}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; color: #64748b; font-weight: bold;">Date & Time:</td>
            <td style="padding: 8px 0; font-size: 14px; color: #64748b;">${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
          </tr>
        </table>

        <div style="background: #f8fafc; border-left: 4px solid #d97706; padding: 16px; border-radius: 4px; margin-bottom: 24px;">
          <h4 style="margin: 0 0 8px; color: #0f172a;">Customer Requirements:</h4>
          <p style="margin: 0; line-height: 1.6; color: #334155; font-size: 15px;">"${enquiry.message}"</p>
        </div>

        <div style="text-align: center; margin: 28px 0 10px;">
          <a href="https://wa.me/91${enquiry.phone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(enquiry.name)},%20thank%20you%20for%20contacting%20Shree%20Jaiswal%20Furniture%20House!"
             style="background: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">
            💬 Reply to Customer on WhatsApp
          </a>
        </div>
      </div>

      <div style="background: #f1f5f9; padding: 14px; text-align: center; font-size: 12px; color: #64748b;">
        Shree Jaiswal Furniture House • Ghorasahan, East Champaran, Bihar<br />
        This email was automatically sent to <strong>${ADMIN_EMAIL}</strong>
      </div>
    </div>
  `

  logEmailToFile('ENQUIRY', subject, textContent)

  const transporter = getTransporter()
  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: `"Shree Jaiswal Furniture House" <${process.env.EMAIL_USER}>`,
        to: ADMIN_EMAIL,
        subject: subject,
        text: textContent,
        html: htmlContent
      })
      console.log('✅ Enquiry email sent successfully to:', ADMIN_EMAIL, 'Message ID:', info.messageId)
      return { success: true, messageId: info.messageId }
    } catch (err) {
      console.error('⚠️ SMTP send error (saved to emails_sent.log):', err.message)
      return { success: false, error: err.message }
    }
  } else {
    console.log(`ℹ️ [Email Simulation] Enquiry notification recorded for ${ADMIN_EMAIL} in server/emails_sent.log`)
    return { success: true, simulated: true }
  }
}

/**
 * Send new order notification to shareejaiswalfurniturehouse@gmail.com
 */
const sendOrderNotification = async (order) => {
  const itemsListText = (order.items || []).map(i => `- ${i.name} (x${i.qty || 1}) - ₹${(i.price * (i.qty || 1)).toLocaleString('en-IN')}`).join('\n')
  const subject = `🛒 New Order Placed: #${String(order._id || Date.now()).slice(-6).toUpperCase()} - ₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}`

  const textContent = `
New Furniture Order Received!
----------------------------------------
Order ID: #${order._id || 'ORD-' + Date.now()}
Date: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
Total Amount: ₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}
Payment Method: ${order.paymentMethod || 'Cash on Delivery'}

Customer Details:
Name: ${order.shippingAddress?.name || order.user?.name || 'Customer'}
Phone: ${order.shippingAddress?.phone || order.user?.phone || 'N/A'}
Address: ${order.shippingAddress?.address || ''}, ${order.shippingAddress?.city || ''} - ${order.shippingAddress?.pincode || ''}

Items Ordered:
${itemsListText}
`

  const itemsRowsHtml = (order.items || []).map(item => `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">
        <strong>${item.name}</strong>
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: center;">${item.qty || 1}</td>
      <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: bold;">
        ₹${Number(item.price * (item.qty || 1)).toLocaleString('en-IN')}
      </td>
    </tr>
  `).join('')

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
      <div style="background: #1e293b; padding: 22px; text-align: center; color: #ffffff;">
        <h2 style="margin: 0; font-size: 22px; color: #f59e0b;">Shree Jaiswal Furniture House</h2>
        <p style="margin: 6px 0 0; font-size: 15px; color: #cbd5e1;">New Customer Order Notification</p>
      </div>

      <div style="padding: 24px; color: #1e293b;">
        <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 14px 18px; margin-bottom: 20px;">
          <h3 style="margin: 0 0 6px; color: #92400e; font-size: 18px;">
            🎉 Order #${String(order._id || Date.now()).slice(-6).toUpperCase()}
          </h3>
          <p style="margin: 0; font-size: 14px; color: #78350f;">
            Total Value: <strong>₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}</strong> | Payment: <strong>${order.paymentMethod || 'Cash on Delivery'}</strong>
          </p>
        </div>

        <h4 style="margin: 18px 0 8px; color: #0f172a;">Shipping Details:</h4>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px;">
          <p style="margin: 0 0 4px;"><strong>Customer:</strong> ${order.shippingAddress?.name || order.user?.name || 'Customer'}</p>
          <p style="margin: 0 0 4px;"><strong>Phone:</strong> <a href="tel:${order.shippingAddress?.phone}" style="color: #d97706; text-decoration: none; font-weight: bold;">${order.shippingAddress?.phone || 'N/A'}</a></p>
          <p style="margin: 0;"><strong>Address:</strong> ${order.shippingAddress?.address || ''}, ${order.shippingAddress?.city || ''} (${order.shippingAddress?.pincode || ''})</p>
        </div>

        <h4 style="margin: 22px 0 10px; color: #0f172a;">Ordered Furniture Items:</h4>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background: #f1f5f9; color: #475569; font-size: 13px;">
              <th style="padding: 8px 10px; text-align: left;">Product</th>
              <th style="padding: 8px 10px; text-align: center;">Qty</th>
              <th style="padding: 8px 10px; text-align: right;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRowsHtml}
            <tr>
              <td colspan="2" style="padding: 12px 10px; text-align: right; font-weight: bold; font-size: 16px;">Final Total:</td>
              <td style="padding: 12px 10px; text-align: right; font-weight: 800; font-size: 18px; color: #d97706;">
                ₹${Number(order.totalAmount || 0).toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>

        ${order.shippingAddress?.phone ? `
          <div style="text-align: center; margin: 24px 0 10px;">
            <a href="https://wa.me/91${String(order.shippingAddress.phone).replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(order.shippingAddress.name || 'Customer')},%20we%20have%20received%20your%20furniture%20order%20at%20Shree%20Jaiswal%20Furniture%20House!"
               style="background: #25d366; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">
              💬 Contact Customer on WhatsApp
            </a>
          </div>
        ` : ''}
      </div>

      <div style="background: #f1f5f9; padding: 14px; text-align: center; font-size: 12px; color: #64748b;">
        Shree Jaiswal Furniture House • Ghorasahan, East Champaran, Bihar<br />
        This email was automatically sent to <strong>${ADMIN_EMAIL}</strong>
      </div>
    </div>
  `

  logEmailToFile('ORDER', subject, textContent)

  const transporter = getTransporter()
  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: `"Shree Jaiswal Furniture House" <${process.env.EMAIL_USER}>`,
        to: ADMIN_EMAIL,
        subject: subject,
        text: textContent,
        html: htmlContent
      })
      console.log('✅ Order email sent successfully to:', ADMIN_EMAIL, 'Message ID:', info.messageId)
      return { success: true, messageId: info.messageId }
    } catch (err) {
      console.error('⚠️ SMTP send error (saved to emails_sent.log):', err.message)
      return { success: false, error: err.message }
    }
  } else {
    console.log(`ℹ️ [Email Simulation] Order notification recorded for ${ADMIN_EMAIL} in server/emails_sent.log`)
    return { success: true, simulated: true }
  }
}

module.exports = {
  ADMIN_EMAIL,
  OWNER_WHATSAPP,
  formatOwnerWhatsAppMessage,
  getOwnerWhatsAppUrl,
  sendEnquiryNotification,
  sendOrderNotification
}

