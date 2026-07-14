import Link from "next/link";
import { adminRouteSections } from "@/config/admin.routes";
import { Title } from "@/components";

export default function AdminPage() {
  return (
    <>
      <Title
        title="Panel de Administración"
        subtitle="Gestiona todos los aspectos de tu tienda desde aquí"
      />

      <div className="mt-8 mb-14 space-y-10">
        {adminRouteSections.map((section) => (
          <section key={section.title}>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-slate-900">
                {section.title}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {section.subTitle}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {section.routes.map((route) => (
                <Link
                  key={route.path}
                  href={route.path}
                  className="group relative overflow-hidden rounded-2xl bg-white p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:border-primary-100 transition-all duration-300 hover:-translate-y-1 block"
                >
                  {/* Background gradient effect on hover */}
                  <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-primary-50/50 blur-3xl group-hover:bg-primary-100/50 transition-colors duration-500" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex-shrink-0 w-14 h-14 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
                        <route.icon size={28} />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800 group-hover:text-primary-700 transition-colors">
                          {route.title}
                        </h3>
                      </div>
                    </div>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      {route.subTitle}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
