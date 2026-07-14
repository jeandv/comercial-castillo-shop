import nodemailer from 'nodemailer';

let transporterCache: nodemailer.Transporter | null = null;

export const getEmailTransporter = () => {
  if (transporterCache) return transporterCache;

  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  const host = process.env.MAIL_HOST || 'smtp.gmail.com';
  const port = Number(process.env.MAIL_PORT) || 465;

  if (!user || !pass) {
    console.warn('MAIL_USER o MAIL_PASS no estan configurados en .env');
  }

  if (host.includes('gmail.com')) {
    transporterCache = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  } else {
    transporterCache = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return transporterCache;
};

export const getEmailFromAddress = (label = 'My Shop') => {
  const user = process.env.MAIL_USER;
  return `"${label}" <${user}>`;
};
