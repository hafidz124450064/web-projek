const nodemailer = require('nodemailer');

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const name = String(body.name || '').trim();
    const company = String(body.company || '').trim() || '-';
    const email = String(body.email || '').trim();
    const service = String(body.service || '').trim() || 'Konsultasi Umum';
    const msg = String(body.msg || '').trim();

    if (!name || !email || !msg) {
      return res.status(400).json({ ok: false, error: 'Nama, email, dan pesan wajib diisi.' });
    }

    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
      return res.status(400).json({ ok: false, error: 'Format email tidak valid.' });
    }

    const gmailUser = process.env.GMAIL_USER || 'hafidzwahdiansyah12@gmail.com';
    const gmailPass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, '');

    if (!gmailPass) {
      return res.status(500).json({
        ok: false,
        error: 'GMAIL_APP_PASSWORD belum dikonfigurasi di Environment Variables Vercel.'
      });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass
      }
    });

    await transporter.sendMail({
      from: `"Website PT Adi Jasa Kreasi" <${gmailUser}>`,
      to: 'hafidzwahdiansyah12@gmail.com',
      replyTo: email,
      subject: `[Konsultasi Website] ${service} - ${name}`,
      text:
        `Permintaan Konsultasi Baru\n\n` +
        `Nama Lengkap : ${name}\n` +
        `Perusahaan   : ${company}\n` +
        `Email Klien  : ${email}\n` +
        `Layanan      : ${service}\n\n` +
        `Detail Kebutuhan:\n${msg}\n`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
          <div style="background:linear-gradient(135deg,#15803d,#ca8a04);padding:18px 24px;color:#ffffff;">
            <h2 style="margin:0;font-size:18px;">Permintaan Konsultasi Baru</h2>
            <p style="margin:4px 0 0;font-size:13px;opacity:0.9;">PT Adi Jasa Kreasi • Form Website</p>
          </div>
          <div style="padding:20px 24px;background:#ffffff;color:#0f172a;font-size:14px;line-height:1.6;">
            <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
              <tr><td style="padding:6px 0;color:#64748b;width:150px;"><strong>Nama Lengkap</strong></td><td style="padding:6px 0;">${escHtml(name)}</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;"><strong>Perusahaan</strong></td><td style="padding:6px 0;">${escHtml(company)}</td></tr>
              <tr><td style="padding:6px 0;color:#64748b;"><strong>Email Klien</strong></td><td style="padding:6px 0;"><a href="mailto:${escHtml(email)}">${escHtml(email)}</a></td></tr>
              <tr><td style="padding:6px 0;color:#64748b;"><strong>Layanan</strong></td><td style="padding:6px 0;">${escHtml(service)}</td></tr>
            </table>
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;">
              <div style="color:#64748b;font-size:12px;margin-bottom:6px;"><strong>Detail Kebutuhan:</strong></div>
              <div style="white-space:pre-wrap;">${escHtml(msg)}</div>
            </div>
            <p style="margin:16px 0 0;font-size:12px;color:#64748b;">Klik <strong>Reply / Balas</strong> pada email ini untuk langsung membalas ke <strong>${escHtml(email)}</strong>.</p>
          </div>
        </div>
      `
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Send email error:', err);
    return res.status(500).json({ ok: false, error: 'Gagal mengirim email.' });
  }
};
