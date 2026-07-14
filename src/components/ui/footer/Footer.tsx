import { titleFont } from "@/config/fonts";
import { getFooterData } from "@/actions";
import Link from "next/link";
import Image from "next/image";
import {
  IoLogoFacebook,
  IoLogoInstagram,
  IoLogoLinkedin,
  IoLogoTiktok,
  IoLogoWhatsapp,
  IoMailOutline,
  IoPaperPlaneOutline,
  IoShareSocialOutline,
} from "react-icons/io5";
import type { FooterSocialPlatform } from "@prisma/client";

export const Footer = async () => {
  const { settings, sections, socialLinks, contactEmail, contactWhatsappPhone } =
    await getFooterData();
  const visibleSections = sections.filter(
    (section) => section.links.length > 0 || section.key === "CONTACT",
  );
  const year = new Date().getFullYear();

  return (
    <footer className="mt-12 w-full border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-[1200px] px-4 py-12 sm:px-10">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_2fr]">
          <div>
            <Link href="/" className="group inline-flex items-center gap-2">
            <span
                className={`${titleFont.className} text-xl font-black text-white antialiased transition-colors group-hover:text-primary-300`}
            >
                {settings.brandName}
            </span>
          </Link>

            {settings.brandDescription && (
              <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
                {settings.brandDescription}
              </p>
            )}

            {socialLinks.length > 0 && (
              <nav className="mt-6 flex flex-wrap gap-2" aria-label="Redes sociales">
                {socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.href}
                    target={social.opensInNewTab ? "_blank" : undefined}
                    rel={social.opensInNewTab ? "noreferrer" : undefined}
                    aria-label={social.label}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-white/5 text-lg text-slate-200 transition-colors hover:border-primary-400/40 hover:bg-primary-500/15 hover:text-white"
                  >
                    {social.iconUrl ? (
                      <Image
                        src={social.iconUrl}
                        alt=""
                        width={22}
                        height={22}
                        className="h-5 w-5 object-contain"
                      />
                    ) : (
                      <SocialIcon platform={social.platform} />
                    )}
                  </a>
                ))}
              </nav>
            )}
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {visibleSections.map((section) => (
              <div key={section.id}>
                <h3 className="text-xs font-black uppercase tracking-widest text-slate-500">
                  {section.title}
                </h3>

                {section.key === "CONTACT" ? (
                  <div className="mt-4 space-y-3 text-sm">
                    {settings.contactHeading && (
                      <p className="font-bold text-slate-200">
                        {settings.contactHeading}
                      </p>
                    )}
                    {contactEmail && (
                      <a
                        href={`mailto:${contactEmail}`}
                        className="block transition-colors hover:text-primary-300"
                      >
                        {contactEmail}
                      </a>
                    )}
                    {contactWhatsappPhone && (
                      <a
                        href={`https://wa.me/${contactWhatsappPhone.replace(/[^\d]/g, "")}`}
                        target="_blank"
                        rel="noreferrer"
                        className="block transition-colors hover:text-primary-300"
                      >
                        WhatsApp: {contactWhatsappPhone}
                      </a>
                    )}
                    {settings.contactAddress && (
                      <p className="text-slate-400">{settings.contactAddress}</p>
                    )}
                    {settings.contactSchedule && (
                      <p className="text-slate-400">{settings.contactSchedule}</p>
                    )}
                    {section.links.map((link) => (
                      <FooterNavLink key={link.id} link={link} />
                    ))}
                  </div>
                ) : (
                  <nav className="mt-4 space-y-3">
                    {section.links.map((link) => (
                      <FooterNavLink key={link.id} link={link} />
                    ))}
                  </nav>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs font-medium text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>
            (c) {year} {settings.brandName}. {settings.copyrightText}
          </p>
          {settings.developerCredit && (
            <p className="font-bold uppercase tracking-[0.18em]">
              {settings.developerCredit}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
};

const FooterNavLink = ({
  link,
}: {
  link: {
    id: string;
    label: string;
    href: string;
    opensInNewTab: boolean;
  };
}) => {
  const className =
    "block text-sm text-slate-400 transition-colors hover:text-primary-300";

  if (link.href.startsWith("/")) {
    return (
      <Link href={link.href} className={className}>
        {link.label}
      </Link>
    );
  }

  return (
    <a
      href={link.href}
      target={link.opensInNewTab ? "_blank" : undefined}
      rel={link.opensInNewTab ? "noreferrer" : undefined}
      className={className}
    >
      {link.label}
    </a>
  );
};

const SocialIcon = ({ platform }: { platform: FooterSocialPlatform }) => {
  if (platform === "INSTAGRAM") return <IoLogoInstagram />;
  if (platform === "FACEBOOK") return <IoLogoFacebook />;
  if (platform === "TIKTOK") return <IoLogoTiktok />;
  if (platform === "WHATSAPP") return <IoLogoWhatsapp />;
  if (platform === "TELEGRAM") return <IoPaperPlaneOutline />;
  if (platform === "EMAIL") return <IoMailOutline />;
  if (platform === "LINKEDIN") return <IoLogoLinkedin />;
  return <IoShareSocialOutline />;
};
