import type { Dict } from "./dict-en";

/** Spanish texts. Must match the shape of `dict-en.ts`. */
export const es: Dict = {
  site: {
    tagline: "Compra hoy, paga con la cosecha",
    demo: "Demo",
    langSwitch: "Switch to English",
  },

  roles: {
    productor: {
      label: "Productor",
      short: "Productor",
      detail: "Recibe un cupo de crédito respaldado en su cosecha.",
    },
    insumos: {
      label: "Casa de insumos",
      short: "Insumos",
      detail: "Vende a crédito y cobra en grano.",
    },
    silo: {
      label: "Silo",
      short: "Silo",
      detail: "Guarda el grano y certifica cada entrega.",
    },
    comprador: {
      label: "Comprador",
      short: "Comprador",
      detail: "Ofrece dólares digitales por tokens de grano.",
    },
    agente: {
      label: "Agente",
      short: "Agente",
      detail: "Cada decisión, con su motivo.",
    },
  },

  granos: { soya: "Soya", maiz: "Maíz", trigo: "Trigo" },

  hero: {
    eyebrow: "Repuestos e insumos, pagados en grano — Bolivia",
    line1: "Compra hoy.",
    line2: "Paga con la cosecha.",
    body: "Un agente aprueba un cupo de crédito respaldado en tu cosecha. Compras hoy lo que necesitas; el grano paga el día de la entrega.",
    cta: "Pedir un cupo",
    how: "Cómo funciona",
    agent: "Ver al agente",
  },

  home: {
    howLabel: "Cómo funciona",
    howTitle: "Cinco pasos, una sola promesa.",
    marketLabel: "El mercado",
    marketTitle: "Precios reales, todos los días.",
    techLabel: "Lo técnico",
    techTitle: "Qué hay adentro.",
    techCta: "Ver la documentación",
    claves: [
      { titulo: "Agente", dato: "Cupo de crédito · fórmula visible" },
      { titulo: "Hedera + ENS", dato: "EVM · HTS · HCS · Agent Kit" },
      { titulo: "Despliegue", dato: "Contratos, tokens y registros" },
      { titulo: "Alcance", dato: "Qué es real y qué sigue" },
    ],
    actorsLabel: "Una plaza, cinco lugares",
    footerNote: "Hackathon · red de pruebas de Hedera · cuentas de ejemplo, precios reales",
    repo: "Repositorio",
    docsCta: "Documentación técnica",
  },

  flow: {
    nodos: {
      productor: { nombre: "Productor", rol: "Toma crédito contra su cosecha" },
      agente: { nombre: "Agente", rol: "Aprueba, fija y registra" },
      insumos: { nombre: "Casa de insumos", rol: "Vende a crédito" },
      silo: { nombre: "Silo", rol: "Registra la entrega" },
      contrato: { nombre: "Contrato de canje", rol: "Hedera · EVM + HTS" },
      registro: { nombre: "Registro público", rol: "Hedera · HCS" },
      fondo: { nombre: "Fondo de compradores", rol: "Paga en dólares digitales" },
    },
    pasos: [
      "El agente aprueba un cupo",
      "El productor compra a crédito",
      "El agente fija el precio",
      "El silo registra y se reparte",
      "Los tokens se cambian por dólares",
    ],
    chips: {
      cupo: "Cupo",
      motivo: "Motivo",
      venta: "Venta",
      promesa: "Promesa",
      precio: "Precio fijado",
      dolares: "Dólares digitales",
    },
  },

  market: {
    chicago: "Chicago (CBOT)",
    local: "Estimado AgroPlaza · Santa Cruz, Bolivia",
    lock: "El agente fija un tramo",
    unidad: "US$ por tonelada",
    vivo: "En vivo",
    cierre: (fecha: string) => `Cierres hasta el ${fecha}`,
    fuente:
      "Cierres diarios del contrato de futuros más cercano de Chicago (CBOT), que cotiza en centavos de dólar por bushel, convertidos a dólares por tonelada.",
    flete: (n: number) =>
      `La línea local es un estimado nuestro, no una cotización oficial: el cierre de Chicago menos US$ ${n}. Un analista boliviano ubica el precio local en Chicago menos un descuento logístico de US$ 80 a 100; usamos el punto medio.`,
    fuentes: "Fuentes",
    fuenteChicago: (simbolo: string) => `Futuros CBOT ${simbolo}, vía Yahoo Finance`,
    fuenteFlete: "Descuento logístico: El Post, 12-ene-2026",
    sinFlete:
      "Para este grano no hay un descuento de flete documentado: se usa el cierre de Chicago tal cual.",
    tabla: "Ver como tabla",
    grafico: "Ver como gráfico",
    fecha: "Fecha",
    aria: (grano: string) => `Precio de ${grano} en los últimos doce meses`,
  },

  docs: {
    label: "Documentación técnica",
    title: "Qué hay adentro",
    back: "Inicio",
    index: {
      agente: "Agente",
      sponsors: "Sponsors",
      despliegue: "Despliegue",
      alcance: "Alcance",
    },
    cupoTitle: "Cómo calcula un cupo",
    decide: "Cómo decide",
    sponsorsTitle: "Qué usamos y para qué",
    deployTitle: "Contratos, tokens y registros",
    scopeTitle: "Qué es real y qué sigue",
    cols: {
      sponsor: "Sponsor",
      producto: "Producto",
      uso: "Para qué",
      estado: "Estado",
      componente: "Componente",
      tipo: "Tipo",
      red: "Red",
      id: "Identificador",
      real: "Real",
      demo: "De demostración",
      hoy: "Hoy",
      sigue: "Siguiente paso",
    },
    estados: { construccion: "En construcción", planificado: "Planificado" },
    porDesplegar: "Por desplegar",
    calc: {
      hectareas: "Hectáreas",
      cultivo: "Cultivo",
      historial: "Campañas cumplidas",
      cosecha: "Cosecha estimada",
      cosechaDet: (r: string) =>
        `Hectáreas × ${r} t por hectárea (rendimiento de ejemplo).`,
      comprometible: "Parte que se puede comprometer",
      comprometibleDet: "30% para empezar, 5 puntos más por campaña cumplida, hasta 50%.",
      vigentes: "Ya comprometido",
      vigentesDet: "Promesas abiertas con cualquier casa de la red.",
      cupo: "Cupo",
      cupoDet: (usd: string, precio: string) =>
        `Unos ${usd} en compras, a ${precio} la tonelada hoy.`,
      firma: "Supera el tope: espera la firma de una persona.",
    },
    veredictos: [
      {
        nombre: "APRUEBA",
        cuando: "La consulta de crédito sale limpia y la cosecha esperada cubre el cupo, dentro del tope.",
        hace: "Abre el cupo. El productor puede comprar en cualquier casa asociada.",
      },
      {
        nombre: "FIJA",
        cuando: "El cierre está 3% o más por encima de su promedio de 20 días.",
        hace: "Fija el precio de un cuarto del grano prometido.",
      },
      {
        nombre: "ESPERA",
        cuando: "El cierre no llega a esa marca, o fijó hace menos de 30 días.",
        hace: "No fija. Deja el motivo registrado.",
      },
      {
        nombre: "PIDE FIRMA",
        cuando: "El cupo supera el tope escrito en el contrato.",
        hace: "Prepara la transacción y espera a una persona.",
      },
      {
        nombre: "RECARGA",
        cuando: "Una promesa venció, o la entrega no alcanzó.",
        hace: "Pasa las toneladas que faltan a la campaña siguiente, con el recargo acordado en la promesa.",
      },
      {
        nombre: "RECHAZA",
        cuando: "La consulta de crédito encuentra una deuda, hay una promesa vencida, o la cosecha ya está toda comprometida.",
        hace: "No abre crédito nuevo, en ninguna casa, hasta que se salde.",
      },
    ],
    sponsorsUso: [
      "Contrato de canje: cupos, promesas, fijación de precio, entrega y reparto.",
      "Token de grano: una unidad por tonelada guardada en el silo. Dólares digitales para el fondo de compradores.",
      "Precio de referencia y decisiones del agente, con su motivo.",
      "El agente ejecuta dentro de topes; lo grande vuelve para firma humana.",
      "Venta del precio de referencia por consulta a otros agentes.",
      "Un nombre por participante y por agente, bajo el nombre del proyecto.",
      "Identidad del agente, cómo contactarlo, sus cuentas y cómo cobra.",
    ],
    despliegues: [
      { componente: "Contrato de canje", tipo: "Contrato EVM" },
      { componente: "Token de soya", tipo: "Token HTS" },
      { componente: "Fondo de compradores", tipo: "Contrato EVM" },
      { componente: "Dólar digital de prueba", tipo: "Token HTS" },
      { componente: "Registro de precios", tipo: "Tema HCS" },
      { componente: "Registro de decisiones", tipo: "Tema HCS" },
      { componente: "Cuenta del agente", tipo: "Cuenta" },
      { componente: "Nombre del agente", tipo: "ENS" },
    ],
    realYDemo: [
      {
        real: "Precios de los granos: cierres diarios de futuros de Chicago, en dólares por tonelada.",
        demo: "El descuento de flete de la soya es un estimado; maíz y trigo usan Chicago tal cual.",
      },
      {
        real: "La regla de fijación corre sobre esos cierres reales; cada fijación del gráfico la cumple.",
        demo: "Los rendimientos por hectárea son valores de ejemplo, a reemplazar por promedios de zona.",
      },
      {
        real: "Contrato de canje, token de grano y registros en Hedera.",
        demo: "El grano: nadie pesa soya, el silo confirma la entrega con un botón.",
      },
      {
        real: "Una casa de repuestos con casi 40 años en Santa Cruz como primer lugar de prueba.",
        demo: "Productores, compradores, promesas y el libro del agente son cuentas de ejemplo.",
      },
    ],
    limites: [
      {
        hoy: "La casa de insumos financia el crédito, como hace hoy.",
        sigue: "Un fondo que compra promesas, para que la casa cobre el día de la venta.",
      },
      {
        hoy: "Un token de grano vale lo que el silo realmente tiene.",
        sigue: "Silos asociados que firman cada entrega con su propia cuenta.",
      },
      {
        hoy: "Una entrega incumplida pasa a la campaña siguiente con un recargo fijado de antemano.",
        sigue: "Seguro de cosecha que cubre la promesa cuando el clima falla.",
      },
      {
        hoy: "Los tokens se cambian por dólares digitales al precio de referencia, contra un fondo de compradores.",
        sigue: "Un mercado abierto en un exchange de Hedera, con el agente manteniendo su precio cerca del de referencia.",
      },
      {
        hoy: "Los pagos son en un dólar digital de prueba.",
        sigue: "Salida a bolivianos por QR.",
      },
    ],
  },

  estado: {
    vigente: "Abierta",
    "precio-fijado": "Precio fijado",
    saldada: "Saldada",
    vencida: "Vencida",
    fijado: "Precio fijado",
  },

  productor: {
    eyebrow: "Productor",
    title: "Tu cosecha es tu crédito",
    intro:
      "Dile al agente cuánto siembras. Te fija un cupo para gastar en cualquier casa asociada, y te muestra de dónde sale cada número.",
    cupo: "Mi cupo",
    disponible: "disponibles",
    usado: (t: string) => `${t} ya comprometidas`,
    promesas: "Mis promesas",
    promesa: (monto: string, casa: string) => `Compra de ${monto} en ${casa}`,
    grano: "Mi grano",
    granoNota:
      "Tu grano aparece acá cuando un silo registra la entrega. Lo prometido pasa a la casa de insumos y el resto queda para ti: cámbialo por dólares digitales o guárdalo.",
  },

  chat: {
    label: "Chat con el agente",
    name: "Agente de AgroPlaza",
    sub: "Responde y explica cada cálculo",
    greeting:
      "Hola. Dime cuántas hectáreas siembras y de qué cultivo, y te calculo tu cupo.",
    thinking: "Calculando tu cupo…",
    placeholder: "Ej.: 60 hectáreas de soya",
    inputLabel: "Mensaje para el agente",
    send: "Enviar",
    sugerencias: ["Siembro 60 hectáreas de soya", "120 hectáreas de maíz"],
    faltan: "Necesito dos datos: cuántas hectáreas, y qué cultivo (soya, maíz o trigo).",
    pideDocumento:
      "Listo. Una cosa más: tu número de carnet o NIT. Lo consulto una sola vez en el registro público de deudas en ejecución de la ASFI, y no lo guardo.",
    documentoInvalido: "Eso no parece un carnet ni un NIT. Solo números, por favor.",
    verificando: "Consultando el registro público de deudas…",
    placeholderDoc: "Carnet o NIT",
    sinRespuesta:
      "El registro no respondió. Sin respuesta no apruebo: envíame tu número otra vez.",
    rechazoDeuda:
      "No aprobado. El registro público muestra una deuda en ejecución o castigada con ese número, así que no puedo abrir un cupo.",
    asfiDeuda: "Consulta de crédito no aprobada",
    asfiDeudaNota:
      "La regla no tiene excepciones: una deuda en el registro público de la ASFI significa que no hay cupo. Cuando el registro la muestre saldada, vuelve a pedirlo. Resultado de ejemplo: el número no se guarda y nunca va al registro público.",
    asfiOk: "Consulta de crédito aprobada",
    asfiNota:
      "Sin deudas en ejecución ni castigadas en el registro público de la ASFI. Resultado de ejemplo: el número no se guarda y nunca va al registro público.",
    respuesta: (t: string, grano: string) =>
      `Aprobado. Puedes comprometer hasta ${t} toneladas de ${grano}.`,
    sinCupo: "Tu cosecha ya está toda comprometida. Salda una promesa para liberar cupo.",
    bloqueado: "Tienes una promesa vencida. No hay cupo nuevo hasta saldarla.",
    titulo: "Cupo",
    aceptar: "Abrir cupo",
    aceptado: "Cupo abierto. Compra en cualquier casa asociada.",
    firma: "Supera el tope. Se envió para firma.",
  },

  insumos: {
    eyebrow: "Casa de insumos",
    title: "Vendes hoy, cobras en grano",
    intro:
      "El productor llega con su cupo ya aprobado. Cargas el monto de la venta; la promesa se crea y se salda sola en la entrega.",
    prometido: "Grano prometido a tu favor",
    ventas: "Ventas a crédito",
    recibido: "Tokens de grano en tu poder",
    vender: "Cargar una venta",
    productor: "Productor",
    monto: "Monto de la venta, en US$",
    disponible: (t: string, usd: string) => `Cupo disponible: ${t} · unos ${usd}`,
    reserva: "Esta venta compromete",
    boton: "Crear promesa",
    hecha: "Promesa creada. Se salda en la entrega.",
    sinCupo: "El cupo no alcanza para este monto.",
    bloqueado: "Este productor tiene una promesa vencida. No hay cupo nuevo hasta que salde.",
    promesas: "Promesas a tu favor",
    por: (monto: string) => `por una venta de ${monto}`,
  },

  silo: {
    eyebrow: "Silo",
    title: "Cada tonelada que entra, queda escrita",
    intro:
      "Registra la entrega. Ves todas las promesas abiertas de ese productor, de cualquier casa, y el grano se reparte solo.",
    registrar: "Registrar una entrega",
    productor: "Productor",
    toneladas: "Toneladas recibidas",
    ejemplo: "Ej.: 14,5",
    boton: "Registrar entrega",
    registrada: "Entrega registrada. El grano ya está repartido.",
    reparto: "Así se reparte el grano",
    promesa: (id: string) => `Promesa ${id}`,
    resto: "Resto de la entrega",
    falta: (t: string) =>
      `Faltan ${t} para cubrir lo prometido. Las toneladas que faltan pasan a la campaña siguiente con el recargo acordado en la promesa, y no hay crédito nuevo hasta saldarlas.`,
    sinPromesas: "No hay promesas abiertas: toda la entrega va al productor.",
    custodia: "Grano en custodia",
    custodiaNota:
      "Un token en circulación por cada tonelada que guardas. Quien devuelve tokens retira el grano. Un silo que además compra grano ofrece en el fondo de compradores, como cualquier otro comprador.",
    enCirculacion: (n: string) => `${n} tokens en circulación`,
  },

  vencida: {
    aplicado: (de: string, a: string, pct: number) =>
      `Vencida. ${de} pasaron a la campaña siguiente como ${a}: el recargo de ${pct}% acordado en la promesa.`,
    sinCredito: "Sin crédito nuevo para este productor, en ninguna casa, hasta que salde.",
  },

  tokens: {
    cambiar: "Cambiar grano por dólares digitales",
    cambiarNota:
      "Los compradores de grano dejan dólares depositados en un fondo y ofrecen el precio de referencia. Cambia tus tokens ahí cuando quieras, o guárdalos y espera.",
    grano: "Grano",
    toneladas: "Toneladas",
    tienes: (t: string) => `Tienes ${t}`,
    recibes: "Recibes",
    alPrecio: (precio: string) => `Al precio de referencia, ${precio} por tonelada.`,
    botonCambiar: "Cambiar por dólares digitales",
    hechoCambiar: "Cambio hecho. Los dólares están en tu cuenta.",
    sinFondo: "El fondo no tiene dólares suficientes para este monto.",
    excede: "Es más de lo que tienes.",
    liberas: "El silo entrega",
    retirarNota: "Los tokens se queman y el grano sale del silo.",
    botonRetirar: "Retirar grano",
    hechoRetirar: "Tokens quemados. El silo entrega el grano.",
    sinSaldo: "Todavía no tienes tokens de grano. Aparecen cuando un silo registra una entrega.",
  },

  comprador: {
    eyebrow: "Comprador de grano",
    title: "Compra grano que ya está en un silo",
    intro:
      "Una aceitera, un exportador o un silo que compra. Deposita dólares digitales, ofrece el precio de referencia, y cada token que recibes es una tonelada que puedes retirar.",
    depositado: "Tu depósito",
    oferta: "Tu oferta por la soya",
    porTonelada: "/ t",
    tenencia: "Tokens de grano en tu poder",
    fondo: "El fondo de compradores",
    fondoNota:
      "Quien tiene tokens de grano los cambia acá por dólares digitales, al precio de referencia. Los dólares los ponen los compradores, que se quedan con el grano.",
    total: "Total en el fondo",
    alcanza: (t: string) => `alcanza para ${t} de soya hoy`,
    retirar: "Retirar grano",
  },

  agente: {
    eyebrow: "Agente",
    title: "Todo lo que decide, con su motivo",
    intro:
      "El agente publica el precio de referencia, fija los cupos y fija el precio por tramos. Cada decisión queda registrada en Hedera.",
    mercado: "El mercado",
    decisiones: "Decisiones",
    reales: "Calculadas sobre la serie real de precios",
    muestra: "Registros de ejemplo",
    tipos: {
      cupo: "Cupo",
      fijacion: "Fijación",
      espera: "Espera",
      recargo: "Recargo",
      precio: "Precio",
    },
    esperaFirma: "Espera firma",
    hoy: "Hoy",
    precioTitulo: "Publiqué el precio de referencia del día",
    precioMotivo: (soya: string, maiz: string, trigo: string) =>
      `Soya ${soya}, maíz ${maiz} y trigo ${trigo} la tonelada, a partir del cierre de Chicago.`,
    fijaTitulo: "Fijé un tramo de soya",
    esperaTitulo: "Hoy no fijé soya",
    lectura: (cierre: string, pct: string, promedio: string) =>
      `Chicago cerró en ${cierre}, ${pct} respecto de su promedio de 20 días de ${promedio}. La marca para fijar es +3%.`,
    cupoTitulo: "Preparé un cupo de 75 t para productor-033",
    cupoMotivo:
      "El cupo supera el tope que puedo aprobar solo. Queda esperando una firma.",
    recargoTitulo: (id: string) => `Pasé la promesa ${id} a la campaña siguiente`,
    recargoMotivo: (de: string, a: string, pct: number) =>
      `Venció sin entrega. ${de} pasan a ser ${a}: el recargo de ${pct}% acordado en la promesa. No hay cupo nuevo hasta saldarla.`,
    comparacion: "La regla de fijación, medida",
    comparacionNota:
      "Soya, últimos doce meses de cierres de Chicago. Promedio de los cierres en que la regla fijó, contra el promedio de marzo a mayo. La regla no está para ganarle al mercado: asegura el cobro de la casa de insumos. La deuda queda fija en toneladas el día de la venta, así que cada fijación asegura cuántos dólares va a valer un cuarto de ese grano, con una regla que cualquiera puede leer.",
    sinAgente: "Vendiendo todo en cosecha",
    conAgente: (n: number) => `Fijando en ${n} tramos`,
    porTonelada: "por tonelada",
    sinDatos: "No hay historia suficiente en la serie para comparar.",
    libro: "Ingresos y costos",
    ingresos: "Ingresos",
    costos: "Costos",
    resultado: "Resultado",
  },

  data: {
    libro: [
      {
        cuando: "Hoy, 09:12",
        concepto: "Comisión por la promesa P-001",
        contraparte: "rima",
      },
      {
        cuando: "Hoy, 08:55",
        concepto: "Consulta del precio de referencia",
        contraparte: "agente externo",
      },
      {
        cuando: "Hoy, 08:30",
        concepto: "Datos de mercado",
        contraparte: "proveedor de datos",
      },
      {
        cuando: "Hoy, 08:30",
        concepto: "Modelo de IA",
        contraparte: "proveedor del modelo",
      },
      {
        cuando: "Ayer, 17:40",
        concepto: "Comisión por la promesa P-003",
        contraparte: "productor-007",
      },
    ],
  },
};
