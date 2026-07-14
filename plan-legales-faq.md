# Plan de Implementación: Arquitectura Legales, FAQ y Contacto

Este documento detalla paso a paso la arquitectura e implementación del sistema de páginas legales administrables, FAQ dinámico y formulario de contacto.

## 1. Modelado de Datos (Prisma)

Se requiere extender el esquema actual de Prisma (`schema.prisma`) para soportar la configuración del sistema, contenido dinámico, FAQ y bandeja de entrada de contacto.

### Nuevos Modelos:

*   **`LegalPage`**: Para almacenar el contenido enriquecido de las políticas.
    *   Campos: `id`, `slug` (Unique: 'politicas-envio', etc.), `title`, `content` (HTML de Quill), `updatedAt`.
*   **`FaqCategory`**: Agrupador de preguntas (Ej: "Tu compra paso a paso").
    *   Campos: `id`, `title`, `order`, `createdAt`, `updatedAt`.
*   **`FaqItem`**: Preguntas y respuestas individuales asociadas a una categoría.
    *   Campos: `id`, `categoryId` (Relación), `question`, `answer`, `order`.
*   **`SystemSetting`**: Tabla clave-valor genérica para variables del sistema.
    *   Campos: `key` (id: 'contact_email', 'contact_whatsapp'), `value` (String o JSON).
*   **`ContactMessage`**: Bandeja de entrada nativa para evitar pérdida de datos si falla el proveedor de correo.
    *   Campos: `id`, `name`, `email`, `phone`, `message` (Text), `isRead` (Boolean), `createdAt`.

---

## 2. Panel de Administración (CMS)

### 2.1 Nueva ruta: `/admin/legales`
Se construirá una vista con pestañas (Tabs) para separar responsabilidades sin recargar la página:
*   **Tab Políticas:** Un selector (Select) para elegir qué política editar. Al seleccionar, se renderiza el componente `RichTextEditor` (`react-quill`) existente en el proyecto para modificar el HTML.
*   **Tab FAQ:** Interfaz usando `useFieldArray` de React Hook Form que permita crear categorías y agregar/modificar sus preguntas con sus respuestas correspondientes.
*   **Tab Contacto:** Formulario simple para actualizar `contact_email` y `contact_whatsapp` en la tabla `SystemSetting`.

### 2.2 Nueva ruta: `/admin/mensajes`
*   Tabla de datos (DataTable) que lista todos los registros de `ContactMessage`.
*   Botones de acción para "Ver mensaje" (abre un Modal o Drawer) y marcar como "Leído".

### 2.3 Navegación Admin
*   Agregar "Legales y FAQ" y "Mensajes de Clientes" al sidebar o layout del panel de administración.

---

## 3. Frontend Público y Client-Side

### 3.1 Páginas Estáticas Legales (`/politicas-envio`, `/terminos-condiciones`, etc.)
*   Componentes de servidor que hacen fetch directo del `LegalPage` por su `slug`.
*   Renderizan el HTML utilizando `dangerouslySetInnerHTML` o un parser HTML seguro.
*   No llevan links en el header/sidebar, se accede desde links en el Footer o Home (a definir).

### 3.2 Página de FAQ (`/faq`)
*   Se obtienen las `FaqCategory` incluyendo sus `FaqItem` asociados ordenados.
*   Se renderizan usando componentes interactivos (Acordeones/Accordions).

### 3.3 Página de Contacto (`/contact`)
*   Accessible desde el Header y Sidebar principal.
*   Formulario con los campos obligatorios: **Nombre Completo, Número de teléfono, Correo y Mensaje**.
*   Validación en cliente y servidor usando **Zod**.
*   **Flujo del Server Action (`submitContactForm`)**:
    1. Validar payload con Zod.
    2. Guardar el registro en la tabla `ContactMessage`.
    3. Leer la configuración de `contact_email` desde `SystemSetting`.
    4. Enviar el correo electrónico mediante `nodemailer` al email destino.
*   Botón flotante o tarjeta de "Contactar vía WhatsApp", leyendo el link directamente desde `SystemSetting`.

---

## 4. Secuencia de Ejecución (Roadmap)

1.  **Fase 1: Base de Datos:** Actualizar `schema.prisma` y ejecutar push/migrate. Crear script inicial (Seed) para registrar las páginas legales vacías y el correo/WA por defecto.
2.  **Fase 2: Acciones del Servidor:** Crear las Server Actions necesarias para el CMS (actualizar política, guardar faq, leer configs) y el envío de correos (Nodemailer + Guardado de Mensajes).
3.  **Fase 3: CMS (Admin):** Armar las pantallas de `/admin/legales` y `/admin/mensajes`.
4.  **Fase 4: Frontend Público:** Crear `/contact`, `/faq` y las rutas de las políticas. Agregar los links a la navegación global.
