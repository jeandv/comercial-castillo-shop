"use client";

import { useState } from "react";
import clsx from "clsx";
import {
  IoCheckmarkDoneOutline,
  IoCloseOutline,
  IoMailOpenOutline,
  IoMailUnreadOutline,
} from "react-icons/io5";
import type { ContactMessage } from "@prisma/client";

import { markContactMessageRead } from "@/actions";

export const AdminMessagesClient = ({ messages }: { messages: ContactMessage[] }) => {
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);

  const unreadCount = messages.filter((message) => !message.isRead).length;

  const markAsRead = async (message: ContactMessage) => {
    await markContactMessageRead(message.id);
    setSelectedMessage({ ...message, isRead: true });
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <span className="rounded-md bg-primary-50 px-3 py-2 text-sm font-bold text-primary-700">
          {unreadCount} sin leer
        </span>
        <span className="rounded-md bg-slate-100 px-3 py-2 text-sm font-bold text-slate-600">
          {messages.length} mensajes
        </span>
      </div>

      <div className="overflow-hidden rounded-md border border-slate-100 bg-white shadow-premium">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-100">
            <thead className="bg-slate-50/70">
              <tr>
                {["Estado", "Cliente", "Contacto", "Correo", "Fecha", "Acciones"].map((heading) => (
                  <th
                    key={heading}
                    className="px-6 py-4 text-left text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {messages.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-sm font-bold text-slate-400">
                    No hay mensajes de contacto todavía
                  </td>
                </tr>
              ) : (
                messages.map((message) => (
                  <tr key={message.id} className={clsx("transition-colors hover:bg-slate-50", !message.isRead && "bg-primary-50/20")}>
                    <td className="px-6 py-4">
                      <span
                        className={clsx(
                          "inline-flex items-center gap-2 rounded-md px-2.5 py-1 text-xs font-bold",
                          message.isRead
                            ? "bg-slate-100 text-slate-500"
                            : "bg-primary-100 text-primary-700",
                        )}
                      >
                        {message.isRead ? <IoMailOpenOutline /> : <IoMailUnreadOutline />}
                        {message.isRead ? "Leido" : "Nuevo"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-900">{message.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{message.phone}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm text-slate-700">{message.email}</span>
                        <span
                          className={clsx(
                            "mt-1 text-[10px] font-bold uppercase tracking-wider",
                            message.emailSent ? "text-green-600" : "text-orange-500",
                          )}
                        >
                          {message.emailSent ? "Correo enviado" : "Correo pendiente/fallido"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(message.createdAt).toLocaleString("es-ES")}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedMessage(message)}
                        className="rounded-md border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                      >
                        Ver mensaje
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedMessage(null)} />
          <div className="relative w-full max-w-2xl rounded-md bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{selectedMessage.name}</h2>
                <p className="text-sm text-slate-500">{selectedMessage.email} | {selectedMessage.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="rounded-md p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <IoCloseOutline size={24} />
              </button>
            </div>
            <div className="space-y-4 px-6 py-6">
              <p className="whitespace-pre-line rounded-md bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                {selectedMessage.message}
              </p>
              {selectedMessage.emailError && (
                <p className="rounded-md border border-orange-100 bg-orange-50 p-3 text-xs font-bold text-orange-700">
                  Error de correo: {selectedMessage.emailError}
                </p>
              )}
              <div className="flex flex-wrap gap-3">
                {!selectedMessage.isRead && (
                  <button
                    type="button"
                    onClick={() => markAsRead(selectedMessage)}
                    className="btn-primary inline-flex items-center"
                  >
                    <IoCheckmarkDoneOutline className="mr-2 h-5 w-5" />
                    Marcar como leido
                  </button>
                )}
                <a
                  href={`mailto:${selectedMessage.email}`}
                  className="rounded-md border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Responder por correo
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
