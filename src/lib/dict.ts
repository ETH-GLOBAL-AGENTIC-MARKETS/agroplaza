/**
 * Every text shown in the app, in English (default) and Spanish.
 * Add a key to `en` first; TypeScript then requires it in `es`.
 */

const en = {
  site: {
    tagline: "Buy now, pay at harvest",
    home: "home",
    demo: "Demo",
    langSwitch: "Cambiar a español",
  },

  roles: {
    productor: {
      label: "Producer",
      short: "Producer",
      detail: "Orders by chat and pays with the harvest.",
    },
    insumos: {
      label: "Input supplier",
      short: "Supplier",
      detail: "Approves agreements and receives the reserved grain.",
    },
    silo: {
      label: "Silo",
      short: "Silo",
      detail: "Records deliveries and mints the tokens.",
    },
    agente: {
      label: "Agent",
      short: "Agent",
      detail: "Every decision, with its reason.",
    },
  },

  granos: { soya: "Soy", maiz: "Corn", trigo: "Wheat" },

  hero: {
    eyebrow: "Farm parts and inputs, paid in grain — Bolivia",
    line1: "Buy now.",
    line2: "Pay at harvest.",
    body: "Take the part when you need it. An agent works out how much grain backs it, and payment settles itself on delivery day.",
    cta: "Talk to the agent",
    how: "How it works",
    agent: "Meet the agent",
  },

  home: {
    howLabel: "How it works",
    howTitle: "Four steps, one agreement.",
    techLabel: "Under the hood",
    techTitle: "What's inside.",
    techCta: "Read the docs",
    claves: [
      { titulo: "Agent", dato: "Open formula · 5 decisions" },
      { titulo: "Hedera + ENS", dato: "EVM · HTS · HCS · Agent Kit" },
      { titulo: "Deployment", dato: "Contracts, tokens and topics" },
      { titulo: "Scope", dato: "What's real and what's next" },
    ],
    actorsLabel: "One plaza, four seats",
    footerNote: "Hackathon · Hedera testnet · sample data",
    repo: "Repository",
    docsCta: "Technical docs",
  },

  flow: {
    nodos: {
      productor: { nombre: "Producer", rol: "Orders and delivers grain" },
      agente: { nombre: "Agent", rol: "Quotes, locks and records" },
      insumos: { nombre: "Input supplier", rol: "Approves, receives grain" },
      silo: { nombre: "Silo", rol: "Records the delivery" },
      contrato: { nombre: "Barter contract", rol: "Hedera · EVM + HTS" },
      registro: { nombre: "Public record", rol: "Hedera · HCS" },
    },
    pasos: [
      "The producer orders",
      "The agent builds the agreement",
      "The agent locks the price",
      "The silo records, grain is split",
    ],
    chips: {
      pedido: "Order",
      acuerdo: "Agreement · 9 t",
      firma: "Signature",
      precio: "Price locked",
      motivo: "Reason",
    },
  },

  docs: {
    label: "Technical docs",
    title: "What's inside",
    back: "Home",
    index: {
      agente: "Agent",
      sponsors: "Sponsors",
      despliegue: "Deployment",
      alcance: "Scope",
    },
    cotiza: "How it quotes",
    decide: "How it decides",
    sponsorsTitle: "What we use, and why",
    deployTitle: "Contracts, tokens and topics",
    scopeTitle: "What's real and what's next",
    cols: {
      sponsor: "Sponsor",
      producto: "Product",
      uso: "Used for",
      estado: "Status",
      componente: "Component",
      tipo: "Type",
      red: "Network",
      id: "Identifier",
      real: "Real",
      demo: "Demo",
      hoy: "Today",
      sigue: "Next step",
    },
    estados: { construccion: "In progress", planificado: "Planned" },
    porDesplegar: "Not deployed yet",
    calc: {
      compra: "Purchase",
      pagaCon: "Pays with",
      precio: "Reference price",
      precioDet: "Published by the agent. Source:",
      cubre: "Grain that covers the purchase",
      cubreDet: "Purchase value divided by the price.",
      margen: "Margin",
      margenDet: "In case the price drops before delivery.",
      reservado: "Reserved grain",
      reservadoDet: "Whatever isn't needed goes back to the producer.",
    },
    veredictos: [
      {
        nombre: "PROPOSES",
        cuando: "The estimated grain covers the purchase with margin.",
        hace: "Creates the agreement, ready for approval.",
      },
      {
        nombre: "LOCKS",
        cuando: "The price is above its recent average.",
        hace: "Locks the price for a tranche of the reserved grain.",
      },
      {
        nombre: "WAITS",
        cuando: "The price fell and the trend is still upward.",
        hace: "Does not lock. Records the reason.",
      },
      {
        nombre: "ASKS TO SIGN",
        cuando: "The agreement exceeds the cap set in the contract.",
        hace: "Prepares the transaction and waits for the supplier.",
      },
      {
        nombre: "REJECTS",
        cuando: "The grain needed exceeds the estimated harvest.",
        hace: "Creates nothing and suggests splitting the purchase.",
      },
    ],
    sponsorsUso: [
      "Barter contract: agreements, price locks, delivery and split.",
      "Grain token: one unit per tonne stored in the silo.",
      "Reference price and agent decisions, each with its reason.",
      "The agent acts within caps; large moves go back for a human signature.",
      "Selling the reference price per query to other agents.",
      "One name per participant and per agent, under the project name.",
      "Agent identity, how to reach it, its accounts and how it gets paid.",
    ],
    despliegues: [
      { componente: "Barter contract", tipo: "EVM contract" },
      { componente: "Soy token", tipo: "HTS token" },
      { componente: "Price record", tipo: "HCS topic" },
      { componente: "Decision record", tipo: "HCS topic" },
      { componente: "Agent account", tipo: "Account" },
      { componente: "Agent name", tipo: "ENS" },
    ],
    realYDemo: [
      {
        real: "Reference price taken from public sources (EMAPA, ANAPO).",
        demo: "The price is moved by hand in the demo to show the agent reacting.",
      },
      {
        real: "Barter contract, grain token and records on Hedera.",
        demo: "The grain: nobody weighs soy, the silo confirms with a button.",
      },
      {
        real: "Agent decisions executed and recorded on the network.",
        demo: "The producer and the silo are demo accounts.",
      },
      {
        real: "A parts supplier with nearly 40 years in Santa Cruz as the first test site.",
        demo: "The digital dollar the silo pays with is a test token.",
      },
    ],
    limites: [
      {
        hoy: "The token is worth what the silo actually holds.",
        sigue: "Partner silos signing each delivery with their own account.",
      },
      {
        hoy: "Payments use a test digital dollar.",
        sigue: "Cash-out to bolivianos by QR.",
      },
      {
        hoy: "The soy price is derived from the international quote.",
        sigue: "Direct quotes from Santa Cruz grain elevators.",
      },
      {
        hoy: "Covers producers with their own grain.",
        sigue: "Harvest contractors, backed by what they are owed.",
      },
    ],
  },

  estado: {
    "por-aprobar": "Awaiting approval",
    activo: "Active",
    "precio-fijado": "Price locked",
    entregado: "Delivered",
    "saldo-pendiente": "Balance due",
    fijado: "Price locked",
  },

  productor: {
    eyebrow: "Producer",
    title: "Order today, pay with your harvest",
    intro:
      "Message the agent the way you'd text. It proposes the agreement and shows where every number comes from.",
    acuerdos: "My agreements",
    reservadas: (monto: string, vence: string) =>
      `reserved for a ${monto} purchase · due ${vence}`,
    grano: "My grain",
    granoNota:
      "Your grain shows up here once the silo records the delivery. The reserved part goes to the supplier and the rest stays with you.",
  },

  chat: {
    label: "Chat with the agent",
    name: "AgroPlaza agent",
    sub: "Answers and explains every number",
    greeting:
      "Hi. Tell me which part or input you need and which grain you'll pay with. I'll build the agreement and explain each number.",
    thinking: "Working out the agreement…",
    placeholder: "Type your order…",
    inputLabel: "Message for the agent",
    send: "Send",
    sugerencias: [
      "I need a cutter bar for my Case, paying with soy",
      "Knives for 1200 dollars, paying with corn",
    ],
    propuesta: "Proposed agreement",
    reservadas: (grano: string) => `of ${grano} reserved`,
    compra: "Purchase",
    valor: "Value",
    precio: "Reference price",
    margen: "Safety margin",
    aceptar: "Accept agreement",
    aceptado: "Agreement accepted. It now goes to the supplier for approval.",
    pocoTexto:
      "Tell me which part or input you need and which grain you want to pay with.",
    respuesta: (toneladas: string, grano: string) =>
      `It's yours today. I'm reserving ${toneladas} tonnes of your ${grano} harvest.`,
    motivo: (grano: string, precio: string, fuente: string, margen: number) =>
      `${grano} is at ${precio} per tonne according to ${fuente}. I add a ${margen}% margin in case the price drops before delivery. Whatever isn't needed goes back to you.`,
    productos: {
      barra: "Cutter bar · Case",
      cuchilla: "Cutting knives",
      otro: "Requested part",
    },
  },

  insumos: {
    eyebrow: "Input supplier",
    title: "Deliver today, get paid automatically",
    intro:
      "Approve the agreements the agent builds. On delivery day the reserved grain lands in your account without chasing anyone.",
    reservado: "Grain reserved for you",
    ventas: "Sales through barter",
    recibido: "Grain received",
    porAprobar: "Awaiting your approval",
    vacio: "No agreements to approve.",
    aFavor: (silo: string) => `reserved for you · delivered at ${silo}`,
    compra: "Purchase",
    aprobar: "Approve",
    rechazar: "Reject",
    aprobado: "Approved",
    rechazado: "Rejected",
    enCurso: "Agreements in progress",
    por: (monto: string, vence: string) => `for ${monto} · due ${vence}`,
  },

  silo: {
    eyebrow: "Silo",
    title: "Every tonne that comes in is written down",
    intro:
      "Record the delivery and the grain is split automatically between the supplier and the producer. You get guaranteed volume.",
    registrar: "Record a delivery",
    acuerdo: "Agreement",
    toneladas: "Tonnes received",
    ejemplo: "e.g. 14.5",
    boton: "Record delivery",
    registrada: "Delivery recorded. The grain has been split.",
    reparto: "How the grain is split",
    reservado: "Grain reserved for the purchase",
    resto: "Rest of the delivery",
    falta: (t: string) =>
      `${t} short of the reserved amount. The agent proposes to the producer how to cover the balance.`,
    vacio: "No agreements awaiting delivery.",
    precioHoy: "Today's buying price",
    precioNota: "Anyone holding recorded grain can sell it to you at the reference price.",
    fuente: "Source",
  },

  agente: {
    eyebrow: "Agent",
    title: "Everything it decides, with the reason",
    intro:
      "The agent publishes the reference price, builds the agreements and locks the price in tranches. Every decision is recorded on Hedera.",
    precios: "Reference price",
    fuente: "Source",
    decisiones: "Decisions",
    esperaFirma: "Awaiting signature",
    verRegistro: "View record",
    tipos: {
      cotizacion: "Proposal",
      fijacion: "Lock",
      espera: "Wait",
      rechazo: "Rejection",
      precio: "Price",
    },
    comparacion: "With and without the agent",
    comparacionNota: (c: string) => `Average price per tonne · ${c} season`,
    sinAgente: "Selling everything at harvest",
    conAgente: "Locking in tranches with the agent",
    porTonelada: "per tonne",
    libro: "Income and costs",
    ingresos: "Income",
    costos: "Costs",
    resultado: "Net",
  },

  data: {
    publicado: "Today, 08:30",
    acuerdos: [
      { producto: "Cutter bar · Case", vence: "Apr 30" },
      { producto: "Cutting knives · John Deere", vence: "May 15" },
      { producto: "Guard set · New Holland", vence: "Mar 12" },
      { producto: "Knife drive box · Massey Ferguson", vence: "May 20" },
    ],
    decisiones: [
      {
        cuando: "Today, 09:12",
        titulo: "Locked the price for 3.6 t of soy on agreement A-001",
        motivo:
          "The price rose 1.4% and sits above its four-week average. This tranche covers 40% of the debt.",
      },
      {
        cuando: "Today, 08:31",
        titulo: "Published today's reference price",
        motivo: "Soy US$ 371 (ANAPO), corn US$ 214 and wheat US$ 398 (EMAPA).",
      },
      {
        cuando: "Yesterday, 17:40",
        titulo: "Proposed agreement A-004 for 16.3 t of soy",
        motivo:
          "The purchase is above the cap I can approve alone. It is waiting for the supplier's signature.",
      },
      {
        cuando: "Yesterday, 11:05",
        titulo: "Did not lock the price on agreement A-001",
        motivo:
          "The price fell 2.1% on the day while the weekly trend is still up. Locking now would leave the producer with less free grain.",
      },
      {
        cuando: "Mon, 15:22",
        titulo: "Rejected a US$ 9,800 order",
        motivo:
          "The grain needed exceeds the producer's estimated harvest. I suggested splitting the purchase into two agreements.",
      },
    ],
    libro: [
      { cuando: "Today, 09:12", concepto: "Fee for barter A-001", contraparte: "rima" },
      {
        cuando: "Today, 08:55",
        concepto: "Reference price query",
        contraparte: "external agent",
      },
      { cuando: "Today, 08:30", concepto: "Market data", contraparte: "data provider" },
      { cuando: "Today, 08:30", concepto: "AI model", contraparte: "model provider" },
      {
        cuando: "Yesterday, 17:40",
        concepto: "Fee for barter A-003",
        contraparte: "productor-007",
      },
    ],
  },
};

export type Dict = typeof en;

const es: Dict = {
  site: {
    tagline: "Compra hoy, paga con la cosecha",
    home: "inicio",
    demo: "Demo",
    langSwitch: "Switch to English",
  },

  roles: {
    productor: {
      label: "Productor",
      short: "Productor",
      detail: "Pide por chat y paga con su cosecha.",
    },
    insumos: {
      label: "Casa de insumos",
      short: "Insumos",
      detail: "Aprueba acuerdos y recibe el grano reservado.",
    },
    silo: {
      label: "Silo",
      short: "Silo",
      detail: "Registra entregas y emite los tokens.",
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
    body: "Te llevas el repuesto cuando lo necesitas. Un agente calcula cuánto grano lo respalda y el pago se hace solo el día de la entrega.",
    cta: "Hablar con el agente",
    how: "Cómo funciona",
    agent: "Ver al agente",
  },

  home: {
    howLabel: "Cómo funciona",
    howTitle: "Cuatro pasos, un solo acuerdo.",
    techLabel: "Lo técnico",
    techTitle: "Qué hay adentro.",
    techCta: "Ver la documentación",
    claves: [
      { titulo: "Agente", dato: "Fórmula visible · 5 decisiones" },
      { titulo: "Hedera + ENS", dato: "EVM · HTS · HCS · Agent Kit" },
      { titulo: "Despliegue", dato: "Contratos, tokens y registros" },
      { titulo: "Alcance", dato: "Qué es real y qué sigue" },
    ],
    actorsLabel: "Una plaza, cuatro lugares",
    footerNote: "Hackathon · red de pruebas de Hedera · datos de ejemplo",
    repo: "Repositorio",
    docsCta: "Documentación técnica",
  },

  flow: {
    nodos: {
      productor: { nombre: "Productor", rol: "Pide y entrega grano" },
      agente: { nombre: "Agente", rol: "Cotiza, fija y registra" },
      insumos: { nombre: "Casa de insumos", rol: "Aprueba y recibe grano" },
      silo: { nombre: "Silo", rol: "Registra la entrega" },
      contrato: { nombre: "Contrato de canje", rol: "Hedera · EVM + HTS" },
      registro: { nombre: "Registro público", rol: "Hedera · HCS" },
    },
    pasos: [
      "El productor pide",
      "El agente arma el acuerdo",
      "El agente fija el precio",
      "El silo registra y se reparte",
    ],
    chips: {
      pedido: "Pedido",
      acuerdo: "Acuerdo · 9 t",
      firma: "Firma",
      precio: "Precio fijado",
      motivo: "Motivo",
    },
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
    cotiza: "Cómo cotiza",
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
      compra: "Compra",
      pagaCon: "Paga con",
      precio: "Precio de referencia",
      precioDet: "Publicado por el agente. Fuente:",
      cubre: "Grano que cubre la compra",
      cubreDet: "Valor de la compra dividido por el precio.",
      margen: "Margen",
      margenDet: "Por si el precio baja antes de la entrega.",
      reservado: "Grano reservado",
      reservadoDet: "Lo que no haga falta vuelve al productor.",
    },
    veredictos: [
      {
        nombre: "PROPONE",
        cuando: "El grano estimado cubre la compra con margen.",
        hace: "Crea el acuerdo y lo deja listo para aprobar.",
      },
      {
        nombre: "FIJA",
        cuando: "El precio supera el promedio reciente.",
        hace: "Cierra el precio de un tramo del grano reservado.",
      },
      {
        nombre: "ESPERA",
        cuando: "El precio cayó y la tendencia sigue al alza.",
        hace: "No fija. Deja el motivo registrado.",
      },
      {
        nombre: "PIDE FIRMA",
        cuando: "El acuerdo supera el tope fijado en el contrato.",
        hace: "Prepara la transacción y espera a la casa de insumos.",
      },
      {
        nombre: "RECHAZA",
        cuando: "El grano necesario supera la cosecha estimada.",
        hace: "No crea el acuerdo y propone dividir la compra.",
      },
    ],
    sponsorsUso: [
      "Contrato de canje: acuerdos, fijación de precio, entrega y reparto.",
      "Token de grano: una unidad por tonelada guardada en el silo.",
      "Precio de referencia y decisiones del agente, con su motivo.",
      "El agente ejecuta dentro de topes; lo grande vuelve para firma humana.",
      "Venta del precio de referencia por consulta a otros agentes.",
      "Un nombre por participante y por agente, bajo el nombre del proyecto.",
      "Identidad del agente, cómo contactarlo, sus cuentas y cómo cobra.",
    ],
    despliegues: [
      { componente: "Contrato de canje", tipo: "Contrato EVM" },
      { componente: "Token de soya", tipo: "Token HTS" },
      { componente: "Registro de precios", tipo: "Tema HCS" },
      { componente: "Registro de decisiones", tipo: "Tema HCS" },
      { componente: "Cuenta del agente", tipo: "Cuenta" },
      { componente: "Nombre del agente", tipo: "ENS" },
    ],
    realYDemo: [
      {
        real: "Precio de referencia tomado de fuentes públicas (EMAPA, ANAPO).",
        demo: "El precio se mueve a mano en la demostración para ver reaccionar al agente.",
      },
      {
        real: "Contrato de canje, token de grano y registros en Hedera.",
        demo: "El grano: nadie pesa soya, el silo confirma la entrega con un botón.",
      },
      {
        real: "Decisiones del agente ejecutadas y registradas en la red.",
        demo: "El productor y el silo son cuentas de demostración.",
      },
      {
        real: "Una casa de repuestos con casi 40 años en Santa Cruz como primer lugar de prueba.",
        demo: "El dólar digital con el que el silo compra tokens es de prueba.",
      },
    ],
    limites: [
      {
        hoy: "El token vale si el grano está en el silo.",
        sigue: "Silos asociados que firman cada entrega con su propia cuenta.",
      },
      {
        hoy: "Los pagos son en un dólar digital de prueba.",
        sigue: "Salida a bolivianos por QR.",
      },
      {
        hoy: "El precio de la soya se deriva de la cotización internacional.",
        sigue: "Cotización directa de acopios de Santa Cruz.",
      },
      {
        hoy: "Cubre productores con grano propio.",
        sigue: "Contratistas de cosecha, respaldados por lo que les deben.",
      },
    ],
  },

  estado: {
    "por-aprobar": "Por aprobar",
    activo: "Activo",
    "precio-fijado": "Precio fijado",
    entregado: "Entregado",
    "saldo-pendiente": "Saldo pendiente",
    fijado: "Precio fijado",
  },

  productor: {
    eyebrow: "Productor",
    title: "Pide hoy, paga con tu cosecha",
    intro:
      "Escríbele al agente como lo harías por mensaje. Te propone el acuerdo y te muestra de dónde sale cada número.",
    acuerdos: "Mis acuerdos",
    reservadas: (monto: string, vence: string) =>
      `reservadas por una compra de ${monto} · vence el ${vence}`,
    grano: "Mi grano",
    granoNota:
      "Tu grano aparece acá cuando el silo registra la entrega. Lo reservado pasa a la casa de insumos y el resto queda para ti.",
  },

  chat: {
    label: "Chat con el agente",
    name: "Agente de AgroPlaza",
    sub: "Responde y explica cada cálculo",
    greeting:
      "Hola. Dime qué repuesto o insumo necesitas y con qué grano quieres pagarlo. Te armo el acuerdo y te explico cada número.",
    thinking: "Calculando el acuerdo…",
    placeholder: "Escribe tu pedido…",
    inputLabel: "Mensaje para el agente",
    send: "Enviar",
    sugerencias: [
      "Necesito una barra de corte para mi Case, pago con soya",
      "Cuchillas por 1200 dólares, pago con maíz",
    ],
    propuesta: "Propuesta de acuerdo",
    reservadas: (grano: string) => `de ${grano} reservadas`,
    compra: "Compra",
    valor: "Valor",
    precio: "Precio de referencia",
    margen: "Margen de seguridad",
    aceptar: "Aceptar acuerdo",
    aceptado: "Acuerdo aceptado. Pasa a la casa de insumos para su aprobación.",
    pocoTexto:
      "Cuéntame qué repuesto o insumo necesitas y con qué grano quieres pagarlo.",
    respuesta: (toneladas: string, grano: string) =>
      `Te lo llevas hoy. Reservo ${toneladas} toneladas de tu cosecha de ${grano}.`,
    motivo: (grano: string, precio: string, fuente: string, margen: number) =>
      `La ${grano} está a ${precio} la tonelada según ${fuente}. Sumo un ${margen}% de margen por si el precio baja antes de la entrega. Lo que no haga falta vuelve a ti.`,
    productos: {
      barra: "Barra de corte · Case",
      cuchilla: "Cuchillas de corte",
      otro: "Repuesto solicitado",
    },
  },

  insumos: {
    eyebrow: "Casa de insumos",
    title: "Entregas hoy, cobras solo",
    intro:
      "Aprueba los acuerdos que arma el agente. El día de la entrega, el grano reservado pasa a tu cuenta sin que tengas que cobrarle a nadie.",
    reservado: "Grano reservado a tu favor",
    ventas: "Ventas con canje",
    recibido: "Grano recibido",
    porAprobar: "Esperan tu aprobación",
    vacio: "No hay acuerdos por aprobar.",
    aFavor: (silo: string) => `reservadas a tu favor · entrega en ${silo}`,
    compra: "Compra",
    aprobar: "Aprobar",
    rechazar: "Rechazar",
    aprobado: "Aprobado",
    rechazado: "Rechazado",
    enCurso: "Acuerdos en curso",
    por: (monto: string, vence: string) => `por ${monto} · vence el ${vence}`,
  },

  silo: {
    eyebrow: "Silo",
    title: "Cada tonelada que entra, queda escrita",
    intro:
      "Registra la entrega y el grano se reparte solo entre la casa de insumos y el productor. Tú recibes volumen asegurado.",
    registrar: "Registrar una entrega",
    acuerdo: "Acuerdo",
    toneladas: "Toneladas recibidas",
    ejemplo: "Ej.: 14,5",
    boton: "Registrar entrega",
    registrada: "Entrega registrada. El grano ya está repartido.",
    reparto: "Así se reparte el grano",
    reservado: "Grano reservado por la compra",
    resto: "Resto de la entrega",
    falta: (t: string) =>
      `Faltan ${t} para cubrir lo reservado. El agente le propone al productor cómo completar el saldo.`,
    vacio: "No hay acuerdos esperando entrega.",
    precioHoy: "Precio de compra de hoy",
    precioNota:
      "Quien tiene grano registrado puede vendértelo al precio de referencia.",
    fuente: "Fuente",
  },

  agente: {
    eyebrow: "Agente",
    title: "Todo lo que decide, con su motivo",
    intro:
      "El agente publica el precio de referencia, arma los acuerdos y fija el precio por tramos. Cada decisión queda registrada en Hedera.",
    precios: "Precio de referencia",
    fuente: "Fuente",
    decisiones: "Decisiones",
    esperaFirma: "Espera firma",
    verRegistro: "Ver registro",
    tipos: {
      cotizacion: "Propuesta",
      fijacion: "Fijación",
      espera: "Espera",
      rechazo: "Rechazo",
      precio: "Precio",
    },
    comparacion: "Con y sin el agente",
    comparacionNota: (c: string) =>
      `Precio promedio por tonelada · campaña ${c}`,
    sinAgente: "Vendiendo todo en cosecha",
    conAgente: "Fijando por tramos con el agente",
    porTonelada: "por tonelada",
    libro: "Ingresos y costos",
    ingresos: "Ingresos",
    costos: "Costos",
    resultado: "Resultado",
  },

  data: {
    publicado: "Hoy, 08:30",
    acuerdos: [
      { producto: "Barra de corte · Case", vence: "30 abr" },
      { producto: "Cuchillas de corte · John Deere", vence: "15 may" },
      { producto: "Juego de dedos · New Holland", vence: "12 mar" },
      { producto: "Caja de cuchilla · Massey Ferguson", vence: "20 may" },
    ],
    decisiones: [
      {
        cuando: "Hoy, 09:12",
        titulo: "Fijé el precio de 3,6 t de soya del acuerdo A-001",
        motivo:
          "El precio subió 1,4% y quedó por encima del promedio de las últimas cuatro semanas. Con este tramo queda cubierto el 40% de la deuda.",
      },
      {
        cuando: "Hoy, 08:31",
        titulo: "Publiqué el precio de referencia del día",
        motivo: "Soya US$ 371 (ANAPO), maíz US$ 214 y trigo US$ 398 (EMAPA).",
      },
      {
        cuando: "Ayer, 17:40",
        titulo: "Propuse el acuerdo A-004 por 16,3 t de soya",
        motivo:
          "La compra supera el tope que puedo aprobar solo. Queda esperando la firma de la casa de insumos.",
      },
      {
        cuando: "Ayer, 11:05",
        titulo: "No fijé precio en el acuerdo A-001",
        motivo:
          "El precio cayó 2,1% en el día y la tendencia de la semana sigue al alza. Fijar ahora dejaría al productor con menos grano libre.",
      },
      {
        cuando: "Lun, 15:22",
        titulo: "Rechacé un pedido de US$ 9.800",
        motivo:
          "El grano necesario supera la cosecha estimada del productor. Le propuse dividir la compra en dos acuerdos.",
      },
    ],
    libro: [
      {
        cuando: "Hoy, 09:12",
        concepto: "Comisión por el canje A-001",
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
        concepto: "Comisión por el canje A-003",
        contraparte: "productor-007",
      },
    ],
  },
};

export const dicts = { en, es } as const;
export type Lang = keyof typeof dicts;
