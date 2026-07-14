export interface C2PBank {
  code: string;
  name: string;
  shortName: string;
  help: string;
  sourceLabel?: string;
  sourceUrl?: string;
}

export const C2P_BANKS = [
  {
    code: "0138",
    name: "BANCO PLAZA",
    shortName: "Banco Plaza",
    help:
      "Solicita la clave C2P desde la app o banca digital de tu banco. Si no aparece la opción, consulta soporte de Banco Plaza antes de pagar.",
  },
  {
    code: "0105",
    name: "BANCO MERCANTIL C.A.",
    shortName: "Mercantil",
    help:
      "Envía un SMS al 24024 con la palabra SCP desde tu número afiliado a Tpago, o genera la clave desde Mercantil Móvil Personas en Tpago.",
    sourceLabel: "Mercantil Tpago",
    sourceUrl: "https://www.mercantilbanco.com/personas/servicios-digitales/pagos/tpago",
  },
  {
    code: "0191",
    name: "BANCO NACIONAL DE CREDITO",
    shortName: "BNC",
    help:
      "Genera la clave de compra C2P desde la app/banca móvil del banco o consulta el canal de soporte BNC si no la ves disponible.",
  },
  {
    code: "0134",
    name: "BANESCO BANCO UNIVERSAL",
    shortName: "Banesco",
    help:
      "Genera la Clave Dinámica en Mis Solicitudes Banesco, o envía SMS al 2846 con: clave dinámica V 12345678.",
    sourceLabel: "Banesco PagoMóvil",
    sourceUrl: "https://www.banesco.com/personas/banca-digital-personas/pagomovil/",
  },
  {
    code: "0172",
    name: "BANCAMIGA BANCO MICROFINANCIERO, C.A.",
    shortName: "Bancamiga",
    help:
      "Ingresa a Bancamiga Suite y busca la opción de clave OTP o Pago Móvil para generar tu clave de compra C2P.",
    sourceLabel: "Bancamiga Suite",
    sourceUrl: "https://www.bancamiga.com/bancamiga-suite-y-sus-diversas-maneras-para-hacer-pago-movil/",
  },
  {
    code: "0114",
    name: "BANCO DEL CARIBE C.A.",
    shortName: "Bancaribe",
    help:
      "Solicita la clave dinámica desde tu banco. Bancaribe indica que puede generarse desde banca móvil, banca por Internet o SMS según el banco de origen.",
    sourceLabel: "Bancaribe C2P",
    sourceUrl: "https://www.bancaribe.com.ve/pago-movil-a-comercio",
  },
  {
    code: "0169",
    name: "MIBANCO BANCO DE DESARROLLO, C.A.",
    shortName: "MiBanco",
    help:
      "Solicita la clave C2P desde los canales digitales de MiBanco o valida con soporte si tu usuario aún no tiene la opción activa.",
  },
  {
    code: "0115",
    name: "BANCO EXTERIOR C.A.",
    shortName: "Banco Exterior",
    help:
      "Genera la clave de compra C2P desde la app o banca digital del banco. Si no ubicas la opción, confirma con Banco Exterior antes de intentar el pago.",
  },
  {
    code: "0104",
    name: "BANCO VENEZOLANO DE CREDITO S.A.",
    shortName: "Venezolano de Crédito",
    help:
      "Solicita la clave C2P en los canales digitales del banco o consulta soporte para conocer el canal disponible para tu cuenta.",
  },
  {
    code: "0108",
    name: "BANCO PROVINCIAL BBVA",
    shortName: "Provincial BBVA",
    help:
      "Ingresa a la app Dinero Rápido y usa la opción Generar Clave de Compra para obtener la clave C2P.",
  },
  {
    code: "0163",
    name: "BANCO DEL TESORO",
    shortName: "Banco del Tesoro",
    help:
      "Genera la clave desde Tesoro Pago Móvil o por SMS al 2383 con el formato indicado por el banco para pago a comercio.",
  },
  {
    code: "0102",
    name: "BANCO DE VENEZUELA S.A.I.C.A.",
    shortName: "Banco de Venezuela",
    help:
      "Envía un SMS al 2662 con el texto CLAVE DE PAGO desde tu número afiliado a Pago Móvil.",
  },
  {
    code: "0168",
    name: "BANCRECER S.A. BANCO DE DESARROLLO",
    shortName: "Bancrecer",
    help:
      "Solicita la clave C2P desde los canales digitales de Bancrecer o confirma con soporte el procedimiento disponible para tu cuenta.",
  },
] satisfies C2PBank[];

export const C2P_BANK_MAP = new Map(C2P_BANKS.map((bank) => [bank.code, bank]));

export const getC2PBankByCode = (code: string) => C2P_BANK_MAP.get(code);
