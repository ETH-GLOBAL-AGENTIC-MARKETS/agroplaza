import type { Dict } from "./dict-en";

/** Spanish texts. Must match the shape of `dict-en.ts`. */
export const es: Dict = {
  site: {
    demo: "Red de pruebas de Hedera",
    langSwitch: "Switch to English",
  },

  paginas: {
    hoy: { label: "Hoy", short: "Hoy", detail: "Qué hacer ahora: el siguiente paso, lo que espera tu firma y lo que hizo el agente." },
    creditos: { label: "Créditos", short: "Créditos", detail: "Cada crédito que diste, quién debe qué y cuándo; pide al agente uno nuevo." },
    caja: { label: "Caja", short: "Caja", detail: "Los dólares y el grano que tienes, y cómo convertir créditos y grano en efectivo." },
    agente: { label: "Agente", short: "Agente", detail: "Cada decisión con su motivo, y los límites que no puede pasar." },
  },

  granos: { soya: "Soya", maiz: "Maíz", trigo: "Trigo" },

  hero: {
    eyebrow: "Una mesa de crédito para proveedores agrícolas — Bolivia",
    line1: "Vende a crédito.",
    line2: "Cobra en grano.",
    body: "Un agente decide a quién dar crédito, en qué condiciones y cuándo convertir los créditos en efectivo. Trabaja dentro de límites escritos en un contrato, tú firmas lo grande y cada decisión queda en un registro público.",
    cta: "Probar con mi wallet",
    nota: "Funciona en la red de pruebas de Hedera: conecta una wallet y tendrás tu propia mesa en cerca de un minuto, sin dinero real.",
    how: "Cómo funciona",
    agent: "Ver al agente",
  },

  home: {
    howLabel: "Cómo funciona",
    howTitle: "La vida de un crédito.",
    problema: {
      label: "El problema",
      title: "Vender a crédito hasta la cosecha se maneja a ojo.",
      intro:
        "En el campo boliviano, el proveedor de insumos y repuestos vende hoy y cobra en la cosecha, en grano o en efectivo.",
      cards: [
        {
          titulo: "A quién se da crédito se decide de memoria",
          texto: "Quién recibe crédito y cuánto vive en la cabeza de alguien y en un cuaderno.",
        },
        {
          titulo: "Las condiciones son iguales para todos",
          texto: "Calcular condiciones a mano para cada cliente no es viable, así que se aplican las mismas a todos.",
        },
        {
          titulo: "El dinero queda atado hasta la cosecha",
          texto: "Nadie de afuera puede verificar la cartera, así que no se puede convertir en efectivo antes.",
        },
      ],
    },
    hace: {
      label: "Lo que hace AgroPlaza",
      title: "Un agente que lleva la mesa de crédito del proveedor.",
      intro: "Decide dentro de límites escritos en un contrato. Cuatro decisiones, con un ejemplo de cada una:",
      ejemplo: "Ejemplo",
      cards: [
        {
          titulo: "A quién dar crédito y cuánto",
          texto: "Pidió US$ 25.000; el límite por cliente es 18.000: recortado y enviado a tu firma.",
        },
        {
          titulo: "En qué condiciones",
          texto: "Margen de 7% para un cliente con cinco campañas cumplidas; 11% para uno nuevo.",
        },
        {
          titulo: "Qué pasa si el cliente paga una parte",
          texto: "Pagó 85%, en grano o en efectivo: el faltante pasa a la campaña siguiente con 5% de recargo.",
        },
        {
          titulo: "Cuándo convertir crédito en efectivo",
          texto: "Vender un crédito al fondo de compradores con 2,5% de descuento, o esperar porque el precio está bajo.",
        },
      ],
    },
    confianza: {
      label: "Por qué se puede confiar",
      title: "El agente no puede pasar sus límites, y todo queda a la vista.",
      puntos: [
        {
          titulo: "Los límites están en el contrato",
          texto:
            "Tope por operación con renovación diaria, variación de precio acotada, rangos de margen y recargo. Lo que los pasa espera la firma de tu wallet.",
          enlace: "Ver el contrato registro",
        },
        {
          titulo: "Cada decisión queda en un registro público",
          texto:
            "Cada decisión, y cada vez que un límite la detiene, se escribe con su motivo en un registro que nadie puede editar (HCS).",
          enlace: "Ver el registro de la mesa de ejemplo",
        },
        {
          titulo: "Tu clave nunca pasa por el servidor",
          texto: "Cada proveedor es dueño de su propio contrato, desde su propia wallet.",
          enlace: "Ver el contrato de la mesa de ejemplo",
        },
      ],
    },
    probar: {
      label: "Pruébalo",
      title: "Pruébalo en un minuto.",
      pasos: [
        {
          titulo: "Conecta una wallet",
          texto: "Una billetera EVM como MetaMask o Rabby; la red de pruebas de Hedera se agrega sola.",
        },
        {
          titulo: "Se crea tu mesa",
          texto: "Un contrato tuyo, con clientes y créditos de ejemplo y un poco de HBAR de prueba para el gas.",
        },
        {
          titulo: "Sigue los seis pasos guiados",
          texto:
            "Pide un crédito, firma el grande, registra una entrega, deja que el agente resuelva un vencimiento y vende un crédito.",
        },
      ],
      cta: "Probar con mi wallet",
    },
    real: {
      label: "Qué es real y qué es simulado",
      title: "Qué es real y qué es simulado.",
      realT: "Real",
      simT: "Simulado",
      real: [
        "Los contratos y tokens en la red de pruebas de Hedera.",
        "Las decisiones del agente y su registro.",
        "Los precios del grano: futuros de Chicago menos flete.",
        "Las firmas de tu wallet.",
      ],
      simulado: [
        "Los clientes y las cifras del proveedor.",
        "La respuesta del registro de deudas.",
        "El certificado de entrega del silo.",
        "El fondo de compradores y sus dólares de prueba.",
      ],
    },
    mercadoTexto:
      "El agente usa estos precios para fijar un precio de referencia, que convierte dólares en grano adeudado, y para decidir cuándo vender.",
    mercadoLabel: "El mercado",
    mercadoTitle: "Los precios que lee el agente.",
    techLabel: "Lo técnico",
    techTitle: "Qué hay adentro.",
    techCta: "Ver la documentación",
    claves: [
      { titulo: "Agente", dato: "Decide crédito y condiciones, con su motivo" },
      { titulo: "Hedera", dato: "EVM · HTS · HCS · Agent Kit" },
      { titulo: "Despliegue", dato: "Contrato, tokens y registro" },
      { titulo: "Alcance", dato: "Qué es real y qué sigue" },
    ],
    actorsLabel: "Dentro de la aplicación",
    footerNote: "Hackathon · red de pruebas de Hedera · clientes de ejemplo, precios reales",
    repo: "Repositorio",
    docsCta: "Documentación técnica",
  },

  flow: {
    nodos: {
      productor: { nombre: "Cliente", rol: "Compra a crédito y paga con la cosecha" },
      agente: { nombre: "Agente", rol: "Decide, actúa y registra" },
      insumos: { nombre: "Proveedor", rol: "Vende a crédito y firma lo grande" },
      silo: { nombre: "Silo", rol: "Certifica la entrega" },
      contrato: { nombre: "Contrato de crédito", rol: "Hedera · EVM + HTS" },
      registro: { nombre: "Registro público", rol: "Hedera · HCS" },
      fondo: { nombre: "Fondo de compradores", rol: "Paga en dólares digitales" },
    },
    pasos: [
      "Un cliente pide crédito; el agente decide y registra por qué",
      "El crédito se abre; sobre el límite del agente, firma el proveedor",
      "El agente fija precios y vende créditos si falta efectivo",
      "El cliente paga en grano (el silo lo certifica) o en efectivo (tú lo registras)",
      "Los tokens de grano se cambian por dólares del fondo",
    ],
    chips: {
      cupo: "Pedido",
      motivo: "Motivo",
      venta: "Firma",
      promesa: "Crédito",
      precio: "Precio fijado",
      dolares: "Dólares digitales",
    },
  },

  market: {
    chicago: "Chicago (CBOT)",
    local: "Estimado AgroPlaza · Santa Cruz, Bolivia",
    lock: "El agente fija un tramo",
    comoSeCalcula: "Cómo se calcula",
    cultivo: "Grano",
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
      sponsors: "Herramientas",
      despliegue: "Despliegue",
      alcance: "Alcance",
    },
    cupoTitle: "Qué decide el agente",
    decide: "Cómo responde",
    sponsorsTitle: "Qué usamos y para qué",
    deployTitle: "Contrato, tokens y registro",
    deployNota: "Cada proveedor tiene su propio contrato y su propio tema de decisiones, que se encuentran en el registro por wallet. Los cuatro tokens son un solo juego. El contrato y el tema de esta tabla son los de la mesa de ejemplo.",
    scopeTitle: "Qué es real y qué sigue",
    cols: {
      sponsor: "Proveedor",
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
    estados: { vivo: "En vivo en la red de pruebas" },
    porDesplegar: "Por desplegar",
    decisiones: [
      { nombre: "Crédito", detalle: "Si otorga un pedido, otorga menos o lo rechaza, y las condiciones: margen, recargos, plazo del recargo menor, umbral y vencimiento, dentro de los límites del contrato." },
      { nombre: "Capacidad", detalle: "Cuánto grano puede comprometer un cliente, según sus hectáreas, el rendimiento esperado y su historial." },
      { nombre: "Precio de referencia", detalle: "Lo publica a partir de los cierres reales de Chicago cuando falta, está vencido o se movió." },
      { nombre: "Fijar precio", detalle: "Si vende a futuro ahora una parte de un crédito, según el precio frente a su promedio reciente." },
      { nombre: "Vender un crédito", detalle: "Si vende un crédito al fondo de compradores por dólares hoy, comparando lo que rinde el capital liberado con el descuento." },
      { nombre: "Cambiar grano", detalle: "Si convierte el grano recibido en dólares ahora o lo guarda." },
      { nombre: "Vencimientos", detalle: "Resuelve los créditos vencidos: un faltante pasa a la campaña siguiente con su recargo." },
      { nombre: "Esperar", detalle: "No hacer nada también es una decisión, y queda registrada con su motivo." },
    ],
    veredictos: [
      {
        nombre: "OTORGA",
        cuando: "El registro de deudas sale limpio y el pedido cabe en la capacidad del cliente, en tu capital y en el límite de concentración.",
        hace: "Abre el crédito con condiciones que elige dentro de los límites del contrato.",
      },
      {
        nombre: "OTORGA MENOS",
        cuando: "El pedido es más de lo que permiten la capacidad, el capital que queda o el límite de concentración.",
        hace: "Otorga lo que cabe y explica por qué.",
      },
      {
        nombre: "PIDE FIRMA",
        cuando: "La operación pasa de lo que el agente puede hacer solo (50 t, contadas en un día).",
        hace: "Prepara la transacción y espera la firma del proveedor.",
      },
      {
        nombre: "FIJA O VENDE",
        cuando: "El precio está alto frente a su promedio reciente, o falta capital y hay demanda de crédito nuevo.",
        hace: "Fija el precio de una parte de un crédito, o vende un crédito al fondo.",
      },
      {
        nombre: "ESPERA",
        cuando: "Nada justifica actuar.",
        hace: "Registra que esperó, y por qué.",
      },
      {
        nombre: "RECHAZA",
        cuando: "El registro de deudas muestra una deuda o no responde, o el cliente está bloqueado.",
        hace: "No hay crédito. Solo se escribe el registro.",
      },
    ],
    sponsorsUso: [
      "Contrato de crédito, uno por proveedor: clientes, créditos, fijación de precio, entregas, ventas de créditos y la firma del proveedor.",
      "Tokens de grano, uno por tonelada guardada, y un dólar digital de prueba para el fondo de compradores. Son un solo juego, en manos del registro.",
      "El registro público, un tema por proveedor: cada decisión del agente, con su motivo.",
      "Las herramientas del agente y las políticas que lo mantienen dentro de sus límites.",
    ],
    despliegues: [
      { componente: "Registro de mesas y tesorería de tokens", tipo: "Contrato EVM" },
      { componente: "Token de soya", tipo: "Token HTS" },
      { componente: "Token de maíz", tipo: "Token HTS" },
      { componente: "Token de trigo", tipo: "Token HTS" },
      { componente: "Dólar digital de prueba", tipo: "Token HTS" },
      { componente: "Mesa de ejemplo: contrato de crédito", tipo: "Contrato EVM" },
      { componente: "Mesa de ejemplo: registro de decisiones", tipo: "Tema HCS" },
      { componente: "Cuenta del agente", tipo: "Cuenta" },
    ],
    realYDemo: [
      {
        real: "Cada proveedor que conecta una wallet recibe un contrato propio y un tema de decisiones en la red de pruebas de Hedera. El panel lee la cartera de ahí.",
        demo: "Es una red de pruebas: los tokens y el dólar digital no valen nada. La mesa que se ve sin wallet es un ejemplo de solo lectura.",
      },
      {
        real: "Los precios del grano son cierres diarios de futuros de Chicago, en dólares por tonelada.",
        demo: "El descuento de flete de la soya es un estimado nuestro; maíz y trigo usan Chicago tal cual.",
      },
      {
        real: "El agente es un modelo de lenguaje que razona cada caso. El código solo revisa el resultado contra los límites del contrato.",
        demo: "El directorio de clientes y el capital del proveedor son datos de ejemplo, y la consulta al registro de deudas es simulada.",
      },
      {
        real: "El grano entregado lo certifica el silo y se convierte en tokens.",
        demo: "Nadie pesa grano acá: la pantalla Silo es una demostración que firma por el silo.",
      },
    ],
    limites: [
      {
        hoy: "El proveedor financia el crédito con su propio capital.",
        sigue: "Un fondo que compra créditos, para que el proveedor cobre el día de la venta.",
      },
      {
        hoy: "Un token de grano vale lo que el silo realmente tiene.",
        sigue: "Silos asociados que firman cada entrega con su propia cuenta.",
      },
      {
        hoy: "Una entrega incumplida pasa a la campaña siguiente con un recargo fijado de antemano.",
        sigue: "Seguro de cosecha que cubre el crédito cuando el clima falla.",
      },
      {
        hoy: "Los tokens se cambian por dólares digitales al precio de referencia, contra un fondo de compradores.",
        sigue: "Un mercado abierto en un exchange de Hedera.",
      },
      {
        hoy: "Los pagos son en un dólar digital de prueba.",
        sigue: "Salida a bolivianos por QR.",
      },
    ],
  },

  mesa: {
    eyebrow: "Tu mesa",
    muestra: "Esta es una mesa de ejemplo. Conecta tu wallet para abrir la tuya.",
    falloBusqueda: "No pudimos buscar tu mesa. Mostramos la mesa de ejemplo.",
    invitacion: "Esta es una mesa de ejemplo. Conecta tu wallet para abrir la tuya y firmar.",
    otraMesa: "Estás viendo la mesa de ejemplo. Abre tu propia mesa para firmar.",
    buscandoEn: (cuenta: string) => `Buscando en Hedera la mesa de tu wallet ${cuenta}`,
    lenta: "La red de pruebas está lenta; seguimos buscando.",
    abrirTitulo: "Abrir mi mesa",
    abrirTexto:
      "Desplegamos un contrato propio en la red de pruebas de Hedera con tu wallet como dueña, cargamos una cartera de ejemplo con clientes y créditos, y enviamos a tu wallet un poco de HBAR de prueba para el gas. Toma cerca de un minuto.",
    cancelar: "Cancelar",
    abrirBoton: "Abrir mi mesa",
    firmando: "Esperando a tu wallet…",
    abriendoCorto: "Abriendo tu mesa…",
    abriendo:
      "Abriendo tu mesa en Hedera. Es una sola operación y tarda cerca de un minuto; deja esta página abierta.",
    ocupada: "Se está abriendo otra mesa en este momento. Intenta de nuevo en unos segundos.",
    sinFondos: "Ya no quedan fondos de prueba para abrir mesas nuevas. Puedes ver la mesa de ejemplo.",
    verMuestra: "Ver la mesa de ejemplo",
  },

  espera: {
    lento: "Está tardando más de lo normal; la red de pruebas a veces va lenta. No cierres esta página.",
    firmada: {
      firma: "Firma en tu wallet",
      firmaDetalle: "Confirma en la ventana de tu wallet",
      red: "Confirmando en Hedera",
      redDetalle: "La red de pruebas tarda unos segundos",
    },
    mesa: {
      porque: "Tu mesa son unas 25 transacciones en Hedera, y cada una tarda unos segundos en confirmarse.",
      total: "suele tardar cerca de 1 minuto",
      firma: { titulo: "Firma el mensaje de entrada en tu wallet (gratis)", detalle: "En tu wallet; no cuesta nada" },
      etapas: [
        { titulo: "Desplegando tu contrato, con tu wallet como dueña", detalle: "En Hedera" },
        { titulo: "Creando tu registro público de decisiones", detalle: "En Hedera" },
        { titulo: "Anotando tu mesa en el registro de mesas", detalle: "En Hedera" },
        { titulo: "Cargando precios, fondo de compradores y 8 clientes de ejemplo", detalle: "En Hedera, varias transacciones" },
        { titulo: "Abriendo 4 créditos de ejemplo y una entrega parcial", detalle: "En Hedera, varias transacciones" },
        { titulo: "Entregándote el control y enviando HBAR de prueba para el gas", detalle: "En Hedera" },
      ],
    },
    agente: {
      porque: "El agente lee tu libro en Hedera, razona con el modelo, y cada acción que toma es una transacción que hay que confirmar.",
      total: "suele tardar entre 40 y 60 segundos",
      etapas: [
        { titulo: "Leyendo tu libro en el contrato y los precios de Chicago", detalle: "En Hedera" },
        { titulo: "El agente analiza al cliente y decide monto y condiciones", detalle: "Con el modelo" },
        { titulo: "Comprobando los límites y simulando contra el contrato", detalle: "En Hedera, sin enviar nada todavía" },
        { titulo: "Enviando la operación a Hedera", detalle: "En Hedera" },
        { titulo: "Escribiendo la decisión y su motivo en el registro público", detalle: "En Hedera" },
      ],
    },
    revisar: {
      porque: "El agente lee tu libro en Hedera, razona con el modelo, y cada acción que toma es una transacción que hay que confirmar.",
      total: "suele tardar entre 30 y 60 segundos",
      etapas: [
        { titulo: "Leyendo tu libro y los precios", detalle: "En Hedera y en Chicago" },
        { titulo: "El agente revisa precios, vencimientos y caja", detalle: "Con el modelo" },
        { titulo: "Ejecutando en Hedera lo que decidió", detalle: "En Hedera" },
        { titulo: "Escribiendo cada decisión en el registro público", detalle: "En Hedera" },
      ],
    },
    entrega: {
      porque: "La entrega es una transacción en Hedera que el silo certifica y que debe confirmarse.",
      total: "suele tardar unos 10 segundos",
      etapas: [
        { titulo: "Enviando al contrato como silo", detalle: "En Hedera, firmado por el silo de demostración" },
        { titulo: "Confirmando en Hedera", detalle: "El contrato reparte el grano entre los créditos del cliente" },
      ],
    },
  },

  comun: {
    cargando: "Leyendo la cartera en la red…",
    errorRed: "No pudimos leer la red. Volvemos a intentar en un momento.",
    entrar: "Entrar con tu wallet",
    entrarNota: "El agente solo recibe órdenes del proveedor. Firma un texto corto con la billetera del proveedor; no se envía nada a la red.",
    reintentar: "Reintentar",
    comprobante: "Comprobante",
    mensaje: "Registro",
    fueraDirectorio: "Cliente fuera del directorio",
    estados: {
      vigente: "Abierto",
      vencida: "Vencido",
      saldada: "Saldado",
      arrastrada: "Pasado a la campaña siguiente",
      incumplida: "Incumplido",
    },
    errorAgente: {
      sesion: "Debes entrar antes de darle órdenes al agente.",
      ocupado: "El agente está ocupado. Intenta en un momento.",
      "no-existe": "El agente todavía no está disponible. Intenta más tarde.",
      permiso: "El agente no aceptó el pedido: no está permitido desde acá.",
      servidor: "El agente no pudo terminar. Intenta de nuevo en un momento.",
      red: "No pudimos conectar con la aplicación. Revisa tu conexión.",
      datos: "El agente no aceptó este pedido.",
    },
  },

  billetera: {
    conectar: "Conectar billetera",
    desconectar: "Desconectar",
    conectando: "Conectando…",
    sinBilletera: "No hay una billetera en este navegador. Sirve cualquier billetera EVM que admita redes personalizadas (MetaMask, Rabby, Coinbase Wallet, Brave); la red de pruebas de Hedera se agrega sola.",
    elegir: "Elige una billetera",
    rechazada: "Cancelaste la firma. No se cambió nada.",
    cuentaEquivocada:
      "Esta cuenta de la billetera no es la del proveedor. Cambia a la cuenta del proveedor e intenta de nuevo.",
    red: "La billetera no pudo conectar con la red de pruebas de Hedera. Intenta de nuevo.",
    falla: (detalle?: string) =>
      `La red no lo aceptó${detalle ? `: ${detalle}` : ""}.`,
  },

  decision: {
    por: "Por qué",
    verMas: "ver más",
    verMenos: "ver menos",
    detalle: "Condiciones y números",
    ocultar: "Ocultar",
    cliente: "un cliente",
    hechos: { monto: "Monto", toneladas: "Grano que debe", margen: "Margen", plazo: "Plazo" },
    dias: (d: number) => (d === 1 ? "1 día" : `${d} días`),
    ok: {
      credito: (monto: string, cliente: string) => `Crédito aprobado: ${monto} a ${cliente}`,
      recorta: (monto: string, pedido: string | null) =>
        pedido ? `Recortado a ${monto} de ${pedido} pedidos` : `Recortado a ${monto}`,
      capacidad: (peso: string, cliente: string) => `Capacidad fijada: ${peso} para ${cliente}`,
      precio: (grano: string) => `Precio de referencia publicado: ${grano}`,
      fijar: (peso: string) => `Fijó el precio de ${peso}`,
      ceder: (cliente: string) => `Vendió al fondo el crédito de ${cliente}`,
      canjear: (peso: string, grano: string) => `Cambió ${peso} de ${grano} por dólares`,
      resolver: (cliente: string, peso: string | null) =>
        `Cerró el crédito vencido de ${cliente}${peso ? ` y pasó ${peso} a la campaña siguiente` : ""}`,
      esperar: "Esperó: no hizo falta nada",
    },
    accion: {
      credito: (monto: string | null, cliente: string) =>
        `un crédito${monto ? ` de ${monto}` : ""} para ${cliente}`,
      capacidad: (cliente: string) => `una capacidad para ${cliente}`,
      precio: "un precio de referencia",
      fijar: "una fijación de precio",
      ceder: (cliente: string) => `la venta del crédito de ${cliente}`,
      canjear: "un cambio de grano",
      resolver: (cliente: string) => `el cierre del crédito de ${cliente}`,
      esperar: "esperar",
    },
    rechaza: (accion: string) => `Rechazó ${accion}`,
    firma: (accion: string) => `Espera tu firma: ${accion}`,
    bloqueada: (accion: string) => `El límite lo detuvo: ${accion}`,
    espera: "En espera",
    firmaNota: "Se firma en Hoy.",
    bloqueadaNota: "Un límite escrito en el contrato lo detuvo. No se envió nada.",
    sinRegistro: "Todavía no está en el registro público.",
    condiciones: "Condiciones",
    numeros: "Números que usó",
    margen: (p: string) =>
      `El cliente debe ${p} más de grano de lo que vale la compra, como reserva si baja el precio.`,
    recargoTemprano: (p: string, dias: number) =>
      `Si al vencer falta grano y el cliente paga dentro de ${dias} días, se suma ${p} a lo que falta.`,
    recargoTardio: (p: string) => `Pasado ese plazo, el recargo sobre lo que falta es ${p}.`,
    umbral: (p: string) =>
      `Si al vencer entrega al menos ${p} de lo debido, conserva su línea de crédito. Si no, queda bloqueado.`,
    efectivo: "Pagado en efectivo",
    efectivoUsd: "Pagado en efectivo (US$)",
    efectivoToneladas: "Pagado en efectivo (t)",
    comprobante: "Comprobante",
    registro: "Registro público",
    claves: {
      capital: "Capital",
      concentracion: "Parte del capital",
      precio: "Precio",
      monto: "Monto",
      toneladas: "Toneladas",
      comprometido: "Ya comprometido",
      cumplidas: "Campañas saldadas",
      parciales: "Campañas con faltante",
      plazo: "Plazo en días",
    } as Record<string, string>,
  },

  hoy: {
    titulo: "Hoy",
    sub: "Qué hacer ahora, y lo último que hizo el agente.",
    firmas: "Esperan tu firma",
    aprobar: "Aprobar",
    rechazar: "Rechazar",
    firmando: "Esperando a la billetera…",
    aprobada: "Aprobado.",
    hecho: {
      credito: "Aprobado: el crédito ya está abierto. Sigue: míralo en Créditos y registra una entrega cuando el cliente traiga grano.",
      caja: "Aprobado: la operación se hizo. El resultado está en Caja.",
      rechazada: "Rechazado. No se hizo nada.",
      verCredito: "Ver el crédito",
      verCaja: "Ir a Caja",
    },
    rechazada: "Rechazado. No se hará nada.",
    verCondiciones: "Ver condiciones",
    ocultar: "Ocultar condiciones",
    porque: "Por qué necesita tu firma",
    porqueTexto: (tope: string) => `Pasa de los ${tope} que el agente puede hacer solo.`,
    hechos: {
      monto: "Monto",
      seConvierte: "Se convierte en",
      vence: "Vence",
      credito: "Crédito",
      paga: "El fondo paga hoy",
      grano: "Grano",
      toneladas: "Toneladas",
      precio: "Precio por tonelada",
      dolares: "Dólares hoy",
    },
    frase: {
      abrir: (cliente: string, grano: string) => `Abrir un crédito a ${cliente}, pagadero en ${grano}.`,
      ceder: (cliente: string) =>
        `Vender ahora el crédito de ${cliente} al fondo de compradores, antes de la cosecha.`,
      canjear: (peso: string, grano: string) => `Cambiar ${peso} de ${grano} por dólares del fondo.`,
      fijar: (cliente: string, peso: string) =>
        `Fijar el precio de ${peso} del crédito de ${cliente} al precio de hoy.`,
    },
    det: {
      margen: "Margen",
      recargoTemprano: (dias: number) => `Recargo si se salda dentro de ${dias} días del vencimiento`,
      recargoTardio: "Recargo después de ese plazo",
      umbral: "Mantiene la línea abierta si entrega",
      sinPrecio: "Aún no hay precio en la red para este grano",
      aviso:
        "Las toneladas quedan fijas al precio de la red el día que apruebas. Si el precio cambia antes, las cifras cambian.",
    },
    credito: "En crédito",
    creditoNota: (queda: string) => `Te quedan ${queda} libres`,
    barra: (usado: string, firma: string, libre: string) =>
      `En crédito ${usado}, esperando firma ${firma}, libre ${libre}`,
    leyenda: { usado: "en crédito", firma: "por firmar", libre: "libre" },
    caja: "Caja",
    cajaNota: "Dólares que puedes retirar",
    grano: "Grano guardado",
    granoNota: "Tokens que puedes vender o retirar",
    vencen: "Vencen en 30 días",
    vencenNota: (n: number) => (n === 0 ? "Ninguno vencido" : `${n} ya vencidos`),
    creditos: (n: number) => (n === 1 ? "crédito" : "créditos"),
    agente: "Lo que hizo el agente",
    revisar: "Revisar ahora",
    revisarNota: "El agente revisa precios, vencimientos y caja",
    revisando: "Revisando…",
    revisado: "Esto fue lo que decidió",
    nada: "No encontró nada que hacer por ahora.",
    sinDecisiones:
      "El agente todavía no hizo nada. Pide un crédito en Créditos, o pulsa Revisar ahora, y lo que decida aparecerá acá.",
    esperas: (n: number, hora: string) =>
      n === 1
        ? `Revisó 1 vez y no hizo falta nada · ${hora}`
        : `Revisó ${n} veces y no hizo falta nada · última ${hora}`,
    verTodas: "Ver todo el registro",
  },

  recorrido: {
    paso: (n: number) => `Paso ${n} de 6`,
    sigue: "Sigue",
    verPasos: "Ver los 6 pasos",
    ocultarPasos: "Ocultar los pasos",
    completo: "Los seis pasos están hechos. Tu mesa funciona de punta a punta.",
    muestra: "Mesa de ejemplo: este es el camino que sigues en tu propia mesa.",
    pasos: [
      "Un cliente pide crédito y el agente decide.",
      "Un crédito grande espera tu firma.",
      "El crédito aparece en tus Créditos.",
      "El cliente paga: en grano o en efectivo.",
      "Llega un vencimiento y el agente lo resuelve.",
      "Necesitas efectivo antes de la cosecha: vender un crédito o cambiar grano.",
    ],
    boton: ["Pedir un crédito", "Ver las firmas", "Abrir Créditos", "Registrar un pago", "Revisar ahora", "Abrir Caja"],
    marcas: { hecho: "Hecho", siguiente: "Sigue", pendiente: "Pendiente" },
    pista: "Prueba US$ 25.000 para Cosechas del Norte: es más de lo que el agente puede otorgar solo, así que pide tu firma.",
    vence: (peso: string, hora: string) =>
      `La cartera de ejemplo tiene un crédito de maíz con ${peso} por entregar que vence el ${hora}. Pulsa Revisar ahora después.`,
  },

  evaluar: {
    titulo: "Nuevo crédito",
    sub: "Elige un cliente, di cuánto y por cuánto tiempo, y el agente decide.",
    volver: "Créditos",
    paso: ["¿A quién?", "¿Cuánto y por cuánto tiempo?", "La decisión"],
    cliente: "Cliente",
    tipo: { productor: "Productor", contratista: "Contratista" },
    tipoE: "Tipo",
    zona: "Zona",
    cultivo: "Cultivo principal",
    hectareas: "Hectáreas",
    antiguedadE: "Relación",
    antiguedad: (n: number) => (n === 0 ? "Cliente nuevo" : `${n} años comprándote`),
    historialE: "Historial",
    historial: (c: number, p: number) => `${c} campañas saldadas por completo, ${p} con faltante`,
    registro: "Registro público de deudas",
    registros: { limpio: "Limpio", "con-deuda": "Tiene una deuda", "sin-respuesta": "Sin respuesta" } as Record<string, string>,
    registroNota:
      "Una deuda en el registro, o ninguna respuesta, significa que no hay crédito. Resultado de ejemplo: la demostración no consulta el registro real.",
    cosecha: "Cosecha esperada",
    debe: "Debe hoy",
    debeNada: "No debe nada hoy.",
    debeTexto: (peso: string, n: number) => `${peso} en ${n} ${n === 1 ? "crédito" : "créditos"}`,
    capacidad: "Puede comprometer",
    sinCapacidad: "Aún no fijada",
    bloqueadoE: "Estado",
    bloqueado: "Bloqueado: sin crédito nuevo hasta que salde.",
    noBloqueado: "No bloqueado",
    o: { red: "red", ejemplo: "ejemplo", simulado: "simulado" },
    agenteLee: (precio: string, libre: string) =>
      `Estos son los datos que lee el agente, más el precio del grano (${precio}) y tu capital libre (${libre}).`,
    casos: {
      deuda: "con deuda en el registro",
      sinRespuesta: "registro sin respuesta",
      nuevo: "cliente nuevo",
      parciales: (n: number) => (n === 1 ? "1 pago parcial" : `${n} pagos parciales`),
      contratista: (n: number) => `contratista grande, ${n === 1 ? "1 campaña cumplida" : `${n} campañas cumplidas`}`,
      cumplidor: (n: number) => (n === 1 ? "1 campaña cumplida" : `${n} campañas cumplidas`),
    },
    pagos: {
      titulo: "Cómo ha pagado en esta mesa",
      sinCreditos: "Todavía no tiene créditos en esta mesa.",
      creditos: "Créditos",
      resumen: (saldados: number, abiertos: number, pasados: number, vencidos: number) =>
        `${saldados} saldados · ${abiertos} abiertos · ${pasados} pasados · ${vencidos} vencidos`,
      grano: "Pagado en grano",
      efectivo: "Pagado en efectivo",
      cubierto: "Parte cubierta",
      agentePesa: "El agente pesa este historial cuando decide un crédito nuevo.",
    },
    elegirPrimero: "Elige primero a un cliente.",
    monto: "Monto, en US$",
    plazo: "Plazo, en días",
    dias: (d: number) => `${d} días`,
    pistaDebe: (texto: string) => `Debe hoy: ${texto}.`,
    pistaTope: (usd: string) =>
      `El agente puede otorgar solo hasta unos ${usd}; por encima pedirá tu firma.`,
    pistaPasa: "Este monto lo pasa: el agente pedirá tu firma.",
    enviar: "Preguntar al agente",
    invalido: "Escribe un monto y un plazo en días, los dos mayores que cero.",
    esperando: "La decisión aparecerá acá cuando preguntes.",
    sinDecision: "El agente no devolvió una decisión.",
    ahora: {
      titulo: "¿Y ahora?",
      abierto:
        "El crédito ya está abierto: el agente lo registró en tu contrato y no tienes que firmar nada. Míralo en Créditos; ahí registras lo que el cliente vaya pagando, en grano o en efectivo.",
      firma:
        "Falta tu firma. Es más de lo que el agente puede dar solo, así que quedó como propuesta: revísala en Hoy y apruébala o recházala con tu wallet.",
      nada: "No se abrió ningún crédito. Puedes evaluar otro pedido.",
    },
    irFirmar: "Ir a firmar",
    verCreditos: "Ver en Créditos",
    otro: "Evaluar otro",
  },

  creditos: {
    titulo: "Créditos",
    sub: "Cada crédito que diste: quién debe qué, cuánto se entregó y cuándo vence.",
    nuevo: "Nuevo crédito",
    todos: "Todos",
    sinNinguno: "Todavía no hay créditos. Pulsa Nuevo crédito y el agente evaluará uno; aparecerá acá.",
    sinFiltro: "No hay créditos con este estado.",
    venta: "Venta",
    debe: "Debe",
    progreso: (e: string, d: string) => `${e} de ${d} entregados`,
    vence: (dias: number) =>
      dias === 0 ? "vence hoy" : dias === 1 ? "vence mañana" : `vence en ${dias} días`,
    vencido: (dias: number) => (dias === 1 ? "venció hace 1 día" : `venció hace ${dias} días`),
    el: (fecha: string) => `el ${fecha}`,
    terminos: (margen: string, temprano: string, dias: number, tardio: string, umbral: string) =>
      `Margen ${margen}. Si al vencer falta grano: recargo de ${temprano} si se salda dentro de ${dias} días, ${tardio} después. Mantiene la línea si entrega ${umbral}.`,
    saldoPasado: "Saldo pasado",
    viene: (monto: string, vence: string) =>
      `Viene de un crédito de ${monto} que vencía el ${vence}.`,
    recargo: (temprano: string, limite: string, tardio: string) =>
      `Recargo de ${temprano} si se salda hasta el ${limite}, ${tardio} después.`,
    cedida: "Vendido al fondo",
    fijado: (peso: string) => `${peso} con precio fijado`,
    registrarPago: "Registrar pago",
    cifras: { efectivo: "En efectivo", grano: "En grano", pendiente: "Pendiente", nada: "Aún no pagó nada" },
    info: "La deuda está fijada en grano: su valor en dólares sube o baja con el precio.",
    enToneladas: (peso: string, grano: string) => `son ${peso} de ${grano}`,
    chips: {
      margen: (p: string) => `Margen ${p}`,
      recargo: (a: string, b: string) => `Recargo ${a} → ${b}`,
      umbral: (p: string) => `Umbral ${p}`,
      saldoDe: (m: string) => `Saldo pasado de un crédito de ${m}`,
    },
    pago: {
      marco: "El cliente te paga a ti. Anótalo acá y baja su deuda.",
      pregunta: "¿Cómo te pagó el cliente?",
      efectivo: { titulo: "En efectivo", texto: "Te dio dinero. Lo anotas tú y lo firmas con tu wallet." },
      grano: {
        titulo: "En grano",
        texto: "Entregó grano en el silo. El silo certifica las toneladas; en esta demo el servidor hace de silo.",
      },
      antigua: "Esta mesa es anterior a los pagos en efectivo; abre una mesa con otra wallet para probarlos.",
      montoUsd: "Monto recibido, en US$",
      toneladas: "Toneladas recibidas",
      todo: (x: string) => `Todo lo pendiente (${x})`,
      cuentaUsd: (usd: string, peso: string, grano: string, queda: string) =>
        `${usd} = ${peso} de ${grano} al precio de hoy · quedarían ${queda}`,
      cuentaT: (peso: string, usd: string, queda: string) =>
        `${peso} = ${usd} al precio de hoy · quedarían ${queda}`,
      cuentaTSinPrecio: (peso: string, queda: string) => `${peso} · quedarían ${queda}`,
      invalido: "Escribe una cantidad mayor que cero.",
      boton: "Registrar pago",
      enviar: "Enviar la entrega",
      registrando: "Enviando…",
      cancelar: "Cancelar",
      confirmarUsd: (usd: string, peso: string, queda: string) =>
        `Registras ${usd} recibidos en efectivo: cuentan como ${peso} y la deuda baja a ${queda}. Se escribe en el contrato con tu firma.`,
      exitoUsd: (usd: string, peso: string, quedaUsd: string) =>
        `Registrado: ${usd} en efectivo, que cuentan como ${peso}. Ahora debe ${quedaUsd}.`,
      exitoGrano: (peso: string, quedaUsd: string) =>
        `Registrado: el silo certificó ${peso} de grano. Ahora debe ${quedaUsd}.`,
      razones: {
        fijado: "Lo que falta tiene el precio fijado: no se puede cubrir con efectivo.",
        sinPrecio: "No hay un precio de la red vigente para este grano, así que no se puede valorar el pago en efectivo.",
      },
    },
    debeHoy: "Debe hoy",
    registroCliente: (n: number, saldados: number, usd: string | null) =>
      `${n} ${n === 1 ? "crédito" : "créditos"} · ${saldados} ${saldados === 1 ? "saldado" : "saldados"}${usd ? ` · ${usd} en efectivo` : ""}`,
    clientes: "Clientes y su capacidad",
    sinClientes: "Ningún cliente tiene una línea de crédito todavía.",
    capacidad: "Puede comprometer",
    comprometido: "Comprometido",
    cumplidas: (n: number) => `${n} ${n === 1 ? "campaña saldada" : "campañas saldadas"}`,
    bloqueadoCliente: "Bloqueado",
    alDia: "Abierto",
    concentracion: (limite: string, capital: string) =>
      `Qué parte de tus ${capital} de capital tiene cada cliente. El límite es ${limite}.`,
    pasaLimite: "Pasa del límite",
    entregaForm: {
      nota: "Esto hace de silo: en la realidad el silo firma la entrega desde su propio sistema.",
      toneladas: "Toneladas entregadas",
      todo: (peso: string) => `Todo lo pendiente (${peso})`,
      boton: "Certificar entrega",
      registrando: "Certificando…",
      hecha: "Entrega certificada.",
      invalido: "Escribe toneladas mayores que cero.",
      cancelar: "Cancelar",
    },
  },

  caja: {
    titulo: "Caja",
    sub: "Lo que tienes en el contrato, y cómo convertir créditos y grano en efectivo.",
    dolares: "Dólares",
    dolaresNota: "En tu contrato, listos para retirar",
    grano: "Grano",
    sinGrano: "No hay grano guardado",
    cantidadUsd: "Monto, US$",
    cantidadT: "Toneladas",
    retirar: "Retirar",
    retirarTokens: "Retirar tokens",
    venderGrano: "Vender grano",
    confirmar: "Confirmar y firmar",
    cancelar: "Cancelar",
    firmando: "Esperando a la billetera…",
    hecho: "Listo.",
    invalido: "Escribe un monto mayor que cero y que no pase de lo que tienes.",
    confirmRetiro: (usd: string) => `Sacas ${usd} del contrato a tu wallet.`,
    confirmTokens: (peso: string, grano: string) =>
      `Pasas ${peso} de ${grano} del contrato a tu wallet, como tokens.`,
    confirmGrano: (peso: string, grano: string, usd: string) =>
      `Cambias ${peso} de ${grano} por unos ${usd} del fondo, al precio de referencia. No se puede deshacer.`,
    confirmCredito: (usd: string) =>
      `Recibes ${usd} en la caja de tu contrato y el crédito pasa al fondo, que cobrará el grano. No se puede deshacer.`,
    asociar:
      "Si sigue fallando, quizá la cuenta de la billetera deba aceptar primero el token del grano: agrega el token en tu billetera, o asóciala en Hedera, e intenta de nuevo.",
    convertir: "Convertir en efectivo",
    convertirNota:
      "Vender un crédito antes de la cosecha te da los dólares hoy, menos un descuento por los días que faltan. Un crédito con precio fijado, o vencido, no se puede vender.",
    paga: "El fondo paga",
    descuento: (p: string) => `${p} de descuento`,
    vender: "Vender al fondo",
    sinCesion:
      "Ningún crédito se puede vender por ahora: no se venden los vencidos, los de precio fijado, ni con un precio de la red de más de 7 días.",
    fondo: "El fondo de compradores",
    fondoNota: "Los compradores dejan dólares acá para comprar grano al precio de referencia.",
    libre: "Dólares libres",
    reservado: "Dólares reservados",
    sinFondo: "El fondo todavía no tiene compradores.",
    fondoCorto: "El fondo no tiene dólares libres suficientes para este.",
    sinPrecio: "Aún no hay precio en la red para este grano, así que no se puede vender.",
  },

  agente: {
    titulo: "Agente",
    sub: "Cada decisión, con su motivo. La firma su cuenta y queda registrada en Hedera.",
    objetivo: "Qué busca",
    limites: "Lo que no puede pasar",
    limitesNota: "Está escrito en el contrato.",
    lim: {
      tope: (t: string) => `Solo, hasta ${t} por operación; más que eso pide tu firma.`,
      margen: (a: string, b: string) => `Grano extra en cada crédito: de ${a} a ${b}.`,
      recargo: (p: string) => `Recargo sobre un faltante que pasa a la campaña siguiente: ${p} como máximo.`,
      plazo: (d: number) => `Plazo más largo: ${d} días.`,
      capital: (c: string, p: string) => `Tus reglas: como máximo ${c} en crédito, y ningún cliente con más de ${p}.`,
    },
    cuenta: "Su cuenta y su registro",
    cuentaNota: "La cuenta firma cada acción y cada registro.",
    cuentaEtiqueta: "Cuenta del agente",
    contrato: "Contrato de esta mesa",
    registro: "Registro público de decisiones",
    decisiones: "Decisiones",
    filtros: {
      todo: "Todo",
      creditos: "Créditos",
      cajaPrecios: "Caja y precios",
      vencimientos: "Vencimientos",
      frenadas: "Frenadas por un límite",
    },
    sinDecisiones: "El agente todavía no registró ninguna decisión. Cuando lo haga, aparecerán acá, la más nueva primero.",
    sinFiltro: "Todavía no hay decisiones de este tipo.",
    mercado: "El mercado",
  },

  silo: {
    titulo: "Registrar entrega",
    sub: "Un cliente trae grano; el grano paga sus créditos, el más antiguo primero.",
    cliente: "Cliente",
    elegir: "Elige un cliente",
    volver: "Créditos",
  },
};
