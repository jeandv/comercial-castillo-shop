import {
  IoShirtOutline,
  IoGridOutline,
  IoPricetagOutline,
  IoTicketOutline,
  IoSwapHorizontalOutline,
  IoStatsChartOutline,
  IoDocumentTextOutline,
  IoChatboxEllipsesOutline,
  IoPeopleOutline,
  IoImagesOutline,
  IoLinkOutline,
} from "react-icons/io5";

export interface AdminRoute {
  title: string;
  subTitle: string;
  path: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  adminOnly?: boolean;
}

export interface AdminRouteSection {
  title: string;
  subTitle: string;
  routes: AdminRoute[];
}

export const adminRouteSections: AdminRouteSection[] = [
  {
    title: "Catálogo",
    subTitle:
      "Inventario, descuentos y cupones, categorías y marcas comerciales",
    routes: [
      {
        title: "Productos",
        subTitle: "Gestión de inventario y stock, crear descuentos y cupones",
        path: "/admin/products",
        icon: IoShirtOutline,
      },
      {
        title: "Categorías",
        subTitle: "Organización de productos",
        path: "/admin/categories",
        icon: IoGridOutline,
      },
      {
        title: "Marcas",
        subTitle: "Gestión de marcas comerciales",
        path: "/admin/brands",
        icon: IoPricetagOutline,
      },
    ],
  },
  {
    title: "Operación diaria",
    subTitle: "Pedidos, pagos y conversaciones con clientes",
    routes: [
      {
        title: "Ordenes",
        subTitle: "Pedidos y facturacion",
        path: "/admin/orders",
        icon: IoTicketOutline,
      },
      {
        title: "Mensajes",
        subTitle: "Bandeja de contacto e interacciones",
        path: "/admin/mensajes",
        icon: IoChatboxEllipsesOutline,
      },
    ],
  },
  {
    title: "Contenido del sitio",
    subTitle: "Home, pie de página, políticas y preguntas frecuentes",
    routes: [
      // {
      //   title: "Banners Home",
      //   subTitle: "Carrusel principal de inicio",
      //   path: "/admin/home-banners",
      //   icon: IoImagesOutline,
      // },
      {
        title: "Footer",
        subTitle: "Pie de página, enlaces y redes",
        path: "/admin/footer",
        icon: IoLinkOutline,
      },
      {
        title: "Legales y FAQ",
        subTitle: "Políticas, términos y preguntas",
        path: "/admin/legales",
        icon: IoDocumentTextOutline,
      },
    ],
  },
  {
    title: "Configuración y reportes",
    subTitle: "Tipo de cambio, ganancias y métricas",
    routes: [
      {
        title: "Tasa Bolívares",
        subTitle: "Configuración de tipo de cambio",
        path: "/admin/exchange-rate",
        icon: IoSwapHorizontalOutline,
        adminOnly: true,
      },
      {
        title: "Earnings",
        subTitle: "Reportes de ganancias y métricas",
        path: "/admin/earnings",
        icon: IoStatsChartOutline,
        adminOnly: true,
      },
    ],
  },
  {
    title: "Accesos",
    subTitle: "Usuarios registrados y permisos de administración",
    routes: [
      {
        title: "Usuarios",
        subTitle: "Gestión de cuentas de usuario",
        path: "/admin/users",
        icon: IoPeopleOutline,
        adminOnly: true,
      },
    ],
  },
];

export const adminRoutes: AdminRoute[] = adminRouteSections.flatMap(
  (section) => section.routes,
);
