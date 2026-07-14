"use client";

import { changeUserRole } from "@/actions";
import type { User } from "@/interfaces";
import { useUIStore } from "@/store";

interface Props {
  users: User[];
}

export const UsersTable = ({ users }: Props) => {
  const showNotification = useUIStore((state) => state.showNotification);

  return (
    <div className="bg-white rounded-md shadow-premium border border-slate-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-100">
          <thead className="bg-slate-50/50">
            <tr>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Email
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Nombre completo
              </th>
              <th
                scope="col"
                className="px-6 py-4 text-left text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]"
              >
                Rol
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-100">
            {users.map((user) => (
              <tr
                key={user.id}
                className="group hover:bg-slate-50/50 transition-colors duration-200"
              >
                <td className="px-6 py-5 whitespace-nowrap text-sm font-medium text-slate-900">
                  {user.email}
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm text-slate-600">
                  {user.name}
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <select
                    value={user.role}
                    onChange={async (e) => {
                      const resp = await changeUserRole(
                        user.id,
                        e.target.value,
                      );
                      if (!resp.ok) {
                        showNotification(
                          resp.message ?? "No se pudo actualizar el rol",
                          "error",
                        );
                        return;
                      }
                      showNotification(
                        "Rol actualizado correctamente",
                        "success",
                      );
                    }}
                    className="text-sm w-32 p-2 bg-slate-50 border border-slate-200 rounded-md focus:ring-4 focus:ring-primary-50 focus:border-primary-300 outline-none transition-all cursor-pointer"
                  >
                    <option value="admin">Administrador</option>
                    <option value="employee">Empleado</option>
                    <option value="user">Usuario</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
