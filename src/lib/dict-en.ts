/** English texts. This file defines the shape every language must follow. */
export const en = {
  site: {
    tagline: "Buy now, pay at harvest",
    demo: "Demo",
    langSwitch: "Cambiar a español",
  },

  roles: {
    productor: {
      label: "Producer",
      short: "Producer",
      detail: "Gets a credit line backed by the harvest.",
    },
    insumos: {
      label: "Input supplier",
      short: "Supplier",
      detail: "Sells on credit and is paid in grain.",
    },
    silo: {
      label: "Silo",
      short: "Silo",
      detail: "Holds the grain and certifies every delivery.",
    },
    comprador: {
      label: "Buyer",
      short: "Buyer",
      detail: "Bids for grain tokens in digital dollars.",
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
    body: "An agent approves a credit line backed by your harvest. Buy what you need today; the grain pays on delivery day.",
    cta: "Ask for a credit line",
    how: "How it works",
    agent: "Meet the agent",
  },

  home: {
    howLabel: "How it works",
    howTitle: "Five steps, one promise.",
    marketLabel: "The market",
    marketTitle: "Real prices, every day.",
    techLabel: "Under the hood",
    techTitle: "What's inside.",
    techCta: "Read the docs",
    claves: [
      { titulo: "Agent", dato: "Credit line · open formula" },
      { titulo: "Hedera + ENS", dato: "EVM · HTS · HCS · Agent Kit" },
      { titulo: "Deployment", dato: "Contracts, tokens and topics" },
      { titulo: "Scope", dato: "What's real and what's next" },
    ],
    actorsLabel: "One plaza, five seats",
    footerNote: "Hackathon · Hedera testnet · sample accounts, real prices",
    repo: "Repository",
    docsCta: "Technical docs",
  },

  flow: {
    nodos: {
      productor: { nombre: "Producer", rol: "Borrows against the harvest" },
      agente: { nombre: "Agent", rol: "Approves, locks and records" },
      insumos: { nombre: "Input supplier", rol: "Sells on credit" },
      silo: { nombre: "Silo", rol: "Records the delivery" },
      contrato: { nombre: "Barter contract", rol: "Hedera · EVM + HTS" },
      registro: { nombre: "Public record", rol: "Hedera · HCS" },
      fondo: { nombre: "Buyers' fund", rol: "Pays in digital dollars" },
    },
    pasos: [
      "The agent approves a credit line",
      "The producer buys on credit",
      "The agent locks the price",
      "The silo records, grain is split",
      "Tokens swap for digital dollars",
    ],
    chips: {
      cupo: "Credit line",
      motivo: "Reason",
      venta: "Sale",
      promesa: "Promise",
      precio: "Price locked",
      dolares: "Digital dollars",
    },
  },

  market: {
    chicago: "Chicago (CBOT)",
    local: "AgroPlaza estimate · Santa Cruz, Bolivia",
    lock: "Agent locks a tranche",
    unidad: "US$ per tonne",
    vivo: "Live",
    cierre: (fecha: string) => `Closes to ${fecha}`,
    fuente:
      "Daily closes of the front-month Chicago futures contract (CBOT), quoted in US cents per bushel and converted to US dollars per tonne.",
    flete: (n: number) =>
      `The local line is our own estimate, not an official quote: the Chicago close minus US$ ${n}. A Bolivian analyst puts the local price at Chicago minus a logistics discount of US$ 80 to 100; we use the midpoint.`,
    fuentes: "Sources",
    fuenteChicago: (simbolo: string) => `CBOT futures ${simbolo}, via Yahoo Finance`,
    fuenteFlete: "Logistics discount: El Post, Jan 12, 2026",
    sinFlete:
      "No freight discount is documented for this grain, so the Chicago close is used as is.",
    tabla: "View as table",
    grafico: "View as chart",
    fecha: "Date",
    aria: (grano: string) => `${grano} price over the last twelve months`,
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
    cupoTitle: "How it sets a credit line",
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
      hectareas: "Hectares",
      cultivo: "Crop",
      historial: "Seasons delivered",
      cosecha: "Expected harvest",
      cosechaDet: (r: string) => `Hectares × ${r} t per hectare (sample yield).`,
      comprometible: "Share that can be pledged",
      comprometibleDet: "30% to start, 5 points more per season delivered, up to 50%.",
      vigentes: "Already pledged",
      vigentesDet: "Open promises to any supplier in the network.",
      cupo: "Credit line",
      cupoDet: (usd: string, precio: string) =>
        `About ${usd} in purchases, at ${precio} per tonne today.`,
      firma: "Above the cap: it waits for a human signature.",
    },
    veredictos: [
      {
        nombre: "APPROVES",
        cuando: "The credit check is clean and the expected harvest covers the line, within the cap.",
        hace: "Opens the credit line. The producer can buy at any partner supplier.",
      },
      {
        nombre: "LOCKS",
        cuando: "The close is 3% or more above its 20-day average.",
        hace: "Locks the price for a quarter of the promised grain.",
      },
      {
        nombre: "WAITS",
        cuando: "The close is under that mark, or it locked less than 30 days ago.",
        hace: "Does not lock. Records the reason.",
      },
      {
        nombre: "ASKS TO SIGN",
        cuando: "The line is above the cap written in the contract.",
        hace: "Prepares the transaction and waits for a person.",
      },
      {
        nombre: "SURCHARGES",
        cuando: "A promise is past due, or the delivery fell short.",
        hace: "Rolls the missing tonnes to the next campaign with the surcharge agreed in the promise.",
      },
      {
        nombre: "REJECTS",
        cuando: "The credit check finds a debt, a promise is past due, or the harvest is already fully pledged.",
        hace: "Opens no new credit, at any supplier, until it is settled.",
      },
    ],
    sponsorsUso: [
      "Barter contract: credit lines, promises, price locks, delivery and split.",
      "Grain token: one unit per tonne stored in the silo. Digital dollars for the buyers' fund.",
      "Reference price and agent decisions, each with its reason.",
      "The agent acts within caps; large moves go back for a human signature.",
      "Selling the reference price per query to other agents.",
      "One name per participant and per agent, under the project name.",
      "Agent identity, how to reach it, its accounts and how it gets paid.",
    ],
    despliegues: [
      { componente: "Barter contract", tipo: "EVM contract" },
      { componente: "Soy token", tipo: "HTS token" },
      { componente: "Buyers' fund", tipo: "EVM contract" },
      { componente: "Test digital dollar", tipo: "HTS token" },
      { componente: "Price record", tipo: "HCS topic" },
      { componente: "Decision record", tipo: "HCS topic" },
      { componente: "Agent account", tipo: "Account" },
      { componente: "Agent name", tipo: "ENS" },
    ],
    realYDemo: [
      {
        real: "Grain prices: daily Chicago futures closes, in US dollars per tonne.",
        demo: "The freight discount for soy is an estimate; corn and wheat use Chicago as is.",
      },
      {
        real: "The lock rule runs on those real closes; every lock on the chart follows it.",
        demo: "Yields per hectare are sample values, pending zone averages.",
      },
      {
        real: "Barter contract, grain token and records on Hedera.",
        demo: "The grain: nobody weighs soy, the silo confirms with a button.",
      },
      {
        real: "A parts supplier with nearly 40 years in Santa Cruz as the first test site.",
        demo: "Producers, buyers, promises and the agent's ledger are sample accounts.",
      },
    ],
    limites: [
      {
        hoy: "The supplier funds the credit, as it does today.",
        sigue: "A pool that buys promises, so suppliers are paid on the day of the sale.",
      },
      {
        hoy: "A grain token is worth what the silo actually holds.",
        sigue: "Partner silos signing each delivery with their own account.",
      },
      {
        hoy: "A missed delivery rolls to the next campaign with a surcharge fixed in advance.",
        sigue: "Harvest insurance that covers the promise when the weather fails.",
      },
      {
        hoy: "Tokens swap for digital dollars at the reference price, against a buyers' fund.",
        sigue: "An open market on a Hedera exchange, with the agent keeping its price near the reference.",
      },
      {
        hoy: "Payments use a test digital dollar.",
        sigue: "Cash-out to bolivianos by QR.",
      },
    ],
  },

  estado: {
    vigente: "Open",
    "precio-fijado": "Price locked",
    saldada: "Settled",
    vencida: "Past due",
    fijado: "Price locked",
  },

  productor: {
    eyebrow: "Producer",
    title: "Your harvest is your credit",
    intro:
      "Tell the agent how much you farm. It sets a credit line you can spend at any partner supplier, and shows where every number comes from.",
    cupo: "My credit line",
    disponible: "available",
    usado: (t: string) => `${t} already pledged`,
    promesas: "My promises",
    promesa: (monto: string, casa: string) => `${monto} purchase at ${casa}`,
    grano: "My grain",
    granoNota:
      "Your grain shows up here once a silo records the delivery. The promised part goes to the supplier and the rest stays with you: swap it for digital dollars or keep it.",
  },

  chat: {
    label: "Chat with the agent",
    name: "AgroPlaza agent",
    sub: "Answers and explains every number",
    greeting:
      "Hi. Tell me how many hectares you farm and which crop, and I'll work out your credit line.",
    thinking: "Working out your credit line…",
    placeholder: "e.g. 60 hectares of soy",
    inputLabel: "Message for the agent",
    send: "Send",
    sugerencias: ["I farm 60 hectares of soy", "120 hectares of corn"],
    faltan: "I need two things: how many hectares, and which crop (soy, corn or wheat).",
    pideDocumento:
      "Got it. One more thing: your ID or tax number. I check it once against the financial regulator's public registry of debts in execution, and I don't keep it.",
    documentoInvalido: "That doesn't look like an ID or tax number. Digits only, please.",
    verificando: "Checking the public debt registry…",
    placeholderDoc: "ID or tax number",
    sinRespuesta:
      "The registry did not answer. I don't approve without an answer: send me your number again.",
    rechazoDeuda:
      "Not approved. The public registry shows a debt in execution or written off under that number, so I can't open a credit line.",
    asfiDeuda: "Credit check not passed",
    asfiDeudaNota:
      "The rule has no exceptions: a debt in the ASFI public registry means no line. Once the registry shows it settled, ask again. Sample result: the number is not stored and never goes on the public record.",
    asfiOk: "Credit check passed",
    asfiNota:
      "No debts in execution or written off in ASFI's public registry. Sample result: the number is not stored and never goes on the public record.",
    respuesta: (t: string, grano: string) =>
      `Approved. You can pledge up to ${t} tonnes of ${grano}.`,
    sinCupo: "Your harvest is already fully pledged. Settle a promise to free up credit.",
    bloqueado: "You have a promise past due. No new credit until it is settled.",
    titulo: "Credit line",
    aceptar: "Open credit line",
    aceptado: "Line open. Buy at any partner supplier.",
    firma: "Above the cap. Sent for a signature.",
  },

  insumos: {
    eyebrow: "Input supplier",
    title: "Sell today, get paid in grain",
    intro:
      "The producer arrives with a credit line already approved. Enter the amount of the sale; the promise is created and settles itself on delivery.",
    prometido: "Grain promised to you",
    ventas: "Sales on credit",
    recibido: "Grain tokens held",
    vender: "Record a sale",
    productor: "Producer",
    monto: "Sale amount, in US$",
    disponible: (t: string, usd: string) => `Line available: ${t} · about ${usd}`,
    reserva: "This sale pledges",
    boton: "Create promise",
    hecha: "Promise created. It settles on delivery.",
    sinCupo: "Not enough credit line for this amount.",
    bloqueado: "This producer has a promise past due. No new credit until it is settled.",
    promesas: "Promises in your favour",
    por: (monto: string) => `for a ${monto} sale`,
  },

  silo: {
    eyebrow: "Silo",
    title: "Every tonne that comes in is written down",
    intro:
      "Record the delivery. You see every open promise for that producer, from any supplier, and the grain is split automatically.",
    registrar: "Record a delivery",
    productor: "Producer",
    toneladas: "Tonnes received",
    ejemplo: "e.g. 14.5",
    boton: "Record delivery",
    registrada: "Delivery recorded. The grain has been split.",
    reparto: "How the grain is split",
    promesa: (id: string) => `Promise ${id}`,
    resto: "Rest of the delivery",
    falta: (t: string) =>
      `${t} short of what is promised. The missing tonnes roll to the next campaign with the surcharge agreed in the promise, and there is no new credit until they are settled.`,
    sinPromesas: "No open promises: the whole delivery goes to the producer.",
    custodia: "Grain in custody",
    custodiaNota:
      "One token in circulation for every tonne you hold. Whoever returns tokens withdraws the grain. A silo that also buys grain bids in the buyers' fund like any other buyer.",
    enCirculacion: (n: string) => `${n} tokens in circulation`,
  },

  vencida: {
    aplicado: (de: string, a: string, pct: number) =>
      `Past due. ${de} rolled to the next campaign as ${a}: the ${pct}% surcharge agreed in the promise.`,
    sinCredito: "No new credit for this producer, at any supplier, until it is settled.",
  },

  tokens: {
    cambiar: "Swap grain for digital dollars",
    cambiarNota:
      "Grain buyers keep dollars deposited in a fund and bid the reference price. Swap your tokens there at any time, or keep them and wait.",
    grano: "Grain",
    toneladas: "Tonnes",
    tienes: (t: string) => `You hold ${t}`,
    recibes: "You receive",
    alPrecio: (precio: string) => `At the reference price, ${precio} per tonne.`,
    botonCambiar: "Swap for digital dollars",
    hechoCambiar: "Swapped. The dollars are in your account.",
    sinFondo: "The fund does not hold enough dollars for this amount.",
    excede: "That is more than you hold.",
    liberas: "The silo releases",
    retirarNota: "The tokens are burned and the grain leaves the silo.",
    botonRetirar: "Withdraw grain",
    hechoRetirar: "Tokens burned. The silo releases the grain.",
    sinSaldo: "No grain tokens yet. They show up once a silo records a delivery.",
  },

  comprador: {
    eyebrow: "Grain buyer",
    title: "Buy grain that is already in a silo",
    intro:
      "A crusher, an exporter or a silo that buys. Deposit digital dollars, bid the reference price, and every token you receive is a tonne you can withdraw.",
    depositado: "Your deposit",
    oferta: "Your bid for soy",
    porTonelada: "/ t",
    tenencia: "Grain tokens held",
    fondo: "The buyers' fund",
    fondoNota:
      "Whoever holds grain tokens swaps them here for digital dollars, at the reference price. The dollars come from the buyers, who end up with the grain.",
    total: "Total in the fund",
    alcanza: (t: string) => `enough for ${t} of soy today`,
    retirar: "Withdraw grain",
  },

  agente: {
    eyebrow: "Agent",
    title: "Everything it decides, with the reason",
    intro:
      "The agent publishes the reference price, sets credit lines and locks the price in tranches. Every decision is recorded on Hedera.",
    mercado: "The market",
    decisiones: "Decisions",
    reales: "Computed from the real price series",
    muestra: "Sample entries",
    tipos: {
      cupo: "Credit line",
      fijacion: "Lock",
      espera: "Wait",
      recargo: "Surcharge",
      precio: "Price",
    },
    esperaFirma: "Awaiting signature",
    hoy: "Today",
    precioTitulo: "Published today's reference price",
    precioMotivo: (soya: string, maiz: string, trigo: string) =>
      `Soy ${soya}, corn ${maiz} and wheat ${trigo} per tonne, from the Chicago close.`,
    fijaTitulo: "Locked a tranche of soy",
    esperaTitulo: "Did not lock soy today",
    lectura: (cierre: string, pct: string, promedio: string) =>
      `Chicago closed at ${cierre}, ${pct} against its 20-day average of ${promedio}. The mark to lock is +3%.`,
    cupoTitulo: "Prepared a 75 t credit line for productor-033",
    cupoMotivo:
      "The line is above the cap I can approve alone. It is waiting for a signature.",
    recargoTitulo: (id: string) => `Rolled promise ${id} to the next campaign`,
    recargoMotivo: (de: string, a: string, pct: number) =>
      `The due date passed with no delivery. ${de} become ${a}: the ${pct}% surcharge agreed in the promise. No new credit until it is settled.`,
    comparacion: "The lock rule, measured",
    comparacionNota:
      "Soy, last twelve months of Chicago closes. Average of the closes the rule locked, against the average close from March to May. The rule is not there to beat the market: it secures what the supplier collects. The debt is fixed in tonnes on the day of the sale, so each lock fixes what a quarter of that grain will be worth in dollars, with a rule anyone can read.",
    sinAgente: "Selling everything at harvest",
    conAgente: (n: number) => `Locking in ${n} tranches`,
    porTonelada: "per tonne",
    sinDatos: "Not enough history in the series to compare.",
    libro: "Income and costs",
    ingresos: "Income",
    costos: "Costs",
    resultado: "Net",
  },

  data: {
    libro: [
      { cuando: "Today, 09:12", concepto: "Fee for promise P-001", contraparte: "rima" },
      {
        cuando: "Today, 08:55",
        concepto: "Reference price query",
        contraparte: "external agent",
      },
      { cuando: "Today, 08:30", concepto: "Market data", contraparte: "data provider" },
      { cuando: "Today, 08:30", concepto: "AI model", contraparte: "model provider" },
      {
        cuando: "Yesterday, 17:40",
        concepto: "Fee for promise P-003",
        contraparte: "productor-007",
      },
    ],
  },
};

export type Dict = typeof en;
