"use server";

import nodemailer from "nodemailer";

import prisma from "@/lib/prisma";
import { contactFormSchema, type ContactFormData } from "@/lib/schemas/legal.schema";
import { getContactSettings } from "./get-contact-settings";

const getTransporter = () => {
  const user = process.env.MAIL_USER;
  const pass = process.env.MAIL_PASS;
  const host = process.env.MAIL_HOST || "smtp.gmail.com";
  const port = Number(process.env.MAIL_PORT) || 465;

  if (host.includes("gmail.com")) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

export const submitContactForm = async (payload: ContactFormData) => {
  const parsed = contactFormSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.errors[0]?.message ?? "Datos inválidos" };
  }

  if (parsed.data.website) {
    return { ok: false, message: "No pudimos procesar el mensaje" };
  }

  const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000);
  const recentMessages = await prisma.contactMessage.count({
    where: {
      createdAt: { gte: fifteenMinutesAgo },
      OR: [{ email: parsed.data.email }, { phone: parsed.data.phone }],
    },
  });

  if (recentMessages >= 3) {
    return {
      ok: false,
      message: "Recibimos varios mensajes recientes. Intenta nuevamente en unos minutos.",
    };
  }

  const contactMessage = await prisma.contactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone,
      message: parsed.data.message,
    },
  });

  try {
    const settings = await getContactSettings();
    const transporter = getTransporter();

    await transporter.sendMail({
      from: `"JeandvShop Contacto" <${process.env.MAIL_USER}>`,
      to: settings.contactEmail,
      replyTo: parsed.data.email,
      subject: `Nuevo mensaje de contacto: ${parsed.data.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.5; color: #0f172a;">
          <h2>Nuevo mensaje de contacto</h2>
          <p><strong>Nombre:</strong> ${escapeHtml(parsed.data.name)}</p>
          <p><strong>Correo:</strong> ${escapeHtml(parsed.data.email)}</p>
          <p><strong>Teléfono:</strong> ${escapeHtml(parsed.data.phone)}</p>
          <p><strong>Mensaje:</strong></p>
          <p>${escapeHtml(parsed.data.message).replace(/\n/g, "<br />")}</p>
        </div>
      `,
    });

    await prisma.contactMessage.update({
      where: { id: contactMessage.id },
      data: { emailSent: true, emailError: null },
    });
  } catch (error) {
    await prisma.contactMessage.update({
      where: { id: contactMessage.id },
      data: {
        emailSent: false,
        emailError: error instanceof Error ? error.message.slice(0, 500) : "Error desconocido",
      },
    });
  }

  return {
    ok: true,
    message: "Mensaje recibido. Te responderemos pronto.",
  };
};
