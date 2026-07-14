"use client";

import { useState } from "react";
import Link from "next/link";
import {
  IoPersonOutline,
  IoLocationOutline,
  IoLockClosedOutline,
  IoBagCheckOutline,
  IoChevronForwardOutline,
} from "react-icons/io5";

import type { Address } from "@/interfaces";
import { PersonalInfoForm } from "./PersonalInfoForm";
import { SecurityForm } from "./SecurityForm";
import { ProfileAddressForm } from "./ProfileAddressForm";

type Tab = "personal" | "address" | "security";

interface Props {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  userAddress?: Partial<Address>;
}

export function ProfileClient({ user, userAddress }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("personal");

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: "personal",
      label: "Datos Personales",
      icon: <IoPersonOutline size={18} />,
    },
    {
      id: "address",
      label: "Dirección de Envío",
      icon: <IoLocationOutline size={18} />,
    },
    {
      id: "security",
      label: "Seguridad",
      icon: <IoLockClosedOutline size={18} />,
    },
  ];

  return (
    <div className="flex flex-col md:flex-row gap-6 lg:gap-8 animate-fade-in">
      {/* ── Sidebar ───────────────────────────────────────── */}
      <aside className="w-full md:w-56 lg:w-64 flex-shrink-0">
        <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
          {/* Tab links */}
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-md text-sm font-semibold
                  transition-all duration-200 whitespace-nowrap w-full text-left
                  ${
                    isActive
                      ? "bg-white shadow-sm border border-slate-200 text-primary-600"
                      : "text-slate-500 hover:bg-white/70 hover:text-slate-800 hover:shadow-sm"
                  }
                `}
              >
                <span
                  className={isActive ? "text-primary-500" : "text-slate-400"}
                >
                  {tab.icon}
                </span>
                <span className="flex-1">{tab.label}</span>
                {isActive && (
                  <IoChevronForwardOutline
                    size={14}
                    className="text-primary-400 hidden md:block"
                  />
                )}
              </button>
            );
          })}

          {/* Divider */}
          <div className="hidden md:block h-px bg-slate-200 my-2 mx-2" />

          {/* External link: Mis Ordenes */}
          <Link
            href="/orders"
            className="flex items-center gap-3 px-4 py-3 rounded-md text-sm font-semibold
              text-slate-500 hover:bg-white/70 hover:text-slate-800 hover:shadow-sm
              transition-all duration-200 whitespace-nowrap w-full"
          >
            <span className="text-slate-400">
              <IoBagCheckOutline size={18} />
            </span>
            <span className="flex-1">Mis Ordenes</span>
            <IoChevronForwardOutline
              size={14}
              className="text-slate-300 hidden md:block"
            />
          </Link>
        </nav>
      </aside>

      {/* ── Main content ──────────────────────────────────── */}
      <main className="flex-1 min-w-0">
        {activeTab === "personal" && <PersonalInfoForm user={user} />}
        {activeTab === "address" && (
          <ProfileAddressForm userAddress={userAddress} />
        )}
        {activeTab === "security" && <SecurityForm user={user} />}
      </main>
    </div>
  );
}
