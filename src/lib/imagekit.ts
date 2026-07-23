import ImageKit from 'imagekit';
import sharp from 'sharp';

/**
 * Cliente ImageKit — reemplaza a Cloudinary como storage + CDN de imágenes.
 *
 * Las 3 credenciales salen del dashboard:
 * https://imagekit.io/dashboard/developer/api-keys
 *
 * Se leen desde process.env (validadas en src/env.ts al arrancar).
 */
const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY ?? '',
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY ?? '',
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT ?? '',
});

/** Modo de ajuste al redimensionar. Equivale al `crop` de Cloudinary. */
export type ImageFit = 'cover' | 'contain' | 'inside';

interface UploadImageOptions {
  /** Carpeta destino en ImageKit, ej: 'products'. */
  folder: string;
  /** Ancho máximo/objetivo en px. */
  width?: number;
  /** Alto máximo/objetivo en px. */
  height?: number;
  /**
   * cover  → llena el recuadro exacto y recorta el sobrante (Cloudinary crop:'fill').
   * inside → entra dentro del recuadro sin recortar, mantiene aspecto (Cloudinary crop:'fit').
   */
  fit?: ImageFit;
  /** Calidad WebP 1-100. Default 80 — el punto dulce peso/calidad. */
  quality?: number;
  /** Nombre base del archivo (sin extensión). Default: la carpeta. */
  fileName?: string;
}

export interface UploadedImage {
  url: string;
  fileId: string;
}

/**
 * Optimiza (sharp → WebP) y sube una imagen a ImageKit.
 *
 * El WebP es la CLAVE del ahorro de espacio: una foto de producto de 4MB
 * queda en ~80-150KB. Por eso el free tier rinde decenas de miles de imágenes.
 *
 * Los SVG se suben tal cual — son vectoriales, ya pesan poco y no conviene
 * rasterizarlos.
 */
export async function uploadImage(
  file: File,
  options: UploadImageOptions,
): Promise<UploadedImage> {
  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const isSvg = file.type === 'image/svg+xml';

  let data: Buffer;
  let ext: string;

  if (isSvg) {
    data = inputBuffer;
    ext = 'svg';
  } else {
    let pipeline = sharp(inputBuffer);

    if (options.width || options.height) {
      pipeline = pipeline.resize({
        width: options.width,
        height: options.height,
        fit: options.fit ?? 'inside',
        // Nunca agrandar imágenes chicas — evita pixelado y peso inútil.
        withoutEnlargement: true,
      });
    }

    data = await pipeline.webp({ quality: options.quality ?? 80 }).toBuffer();
    ext = 'webp';
  }

  const baseName = options.fileName ?? options.folder.replace(/\W+/g, '-');

  const result = await imagekit.upload({
    file: data.toString('base64'),
    fileName: `${baseName}.${ext}`,
    folder: `/${options.folder}`,
    // ImageKit agrega un sufijo aleatorio → nombres únicos → borrado por
    // nombre confiable (sin colisiones).
    useUniqueFileName: true,
  });

  return { url: result.url, fileId: result.fileId };
}

/**
 * Borra una imagen por su fileId (guardado en DB).
 * Vía preferida: directa y confiable. La usan HomeBanner y FooterSocialLink,
 * que persisten el fileId en sus columnas.
 */
export async function deleteImageByFileId(fileId: string): Promise<void> {
  try {
    await imagekit.deleteFile(fileId);
  } catch {
    // Limpieza best-effort — no bloquea la operación de negocio.
    console.warn('⚠️ No se pudo eliminar la imagen de ImageKit (fileId):', fileId);
  }
}

/**
 * Borra una imagen a partir de su URL — para modelos que NO guardan el fileId
 * (Category, Brand, ProductImage). Busca el archivo por nombre y lo elimina.
 */
export async function deleteImageByUrl(url: string): Promise<void> {
  try {
    const fileName = url.split('/').pop()?.split('?')[0];
    if (!fileName) return;

    const files = await imagekit.listFiles({
      searchQuery: `name = "${fileName}"`,
      limit: 1,
    });

    const first = files[0] as { fileId?: string } | undefined;
    if (first?.fileId) {
      await imagekit.deleteFile(first.fileId);
    }
  } catch {
    console.warn('⚠️ No se pudo eliminar la imagen de ImageKit (url):', url);
  }
}
