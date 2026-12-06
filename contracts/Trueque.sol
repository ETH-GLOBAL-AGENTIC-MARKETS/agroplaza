// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// Hedera Token Service system contract (0x167). Only what Trueque uses.
interface IHTS {
    struct KeyValue {
        bool inheritAccountKey;
        address contractId;
        bytes ed25519;
        bytes ECDSA_secp256k1;
        address delegatableContractId;
    }

    struct TokenKey {
        uint256 keyType;
        KeyValue key;
    }

    struct Expiry {
        int64 second;
        address autoRenewAccount;
        int64 autoRenewPeriod;
    }

    struct HederaToken {
        string name;
        string symbol;
        address treasury;
        string memo;
        bool tokenSupplyType;
        int64 maxSupply;
        bool freezeDefault;
        TokenKey[] tokenKeys;
        Expiry expiry;
    }

    function createFungibleToken(HederaToken memory token, int64 initialTotalSupply, int32 decimals)
        external
        payable
        returns (int64 responseCode, address tokenAddress);

    function mintToken(address token, int64 amount, bytes[] memory metadata)
        external
        returns (int64 responseCode, int64 newTotalSupply, int64[] memory serialNumbers);

    function burnToken(address token, int64 amount, int64[] memory serialNumbers)
        external
        returns (int64 responseCode, int64 newTotalSupply);

    function transferToken(address token, address sender, address recipient, int64 amount)
        external
        returns (int64 responseCode);
}

/// Harvest-backed credit for one supplier.
///
/// The supplier sells on credit and the debt is written in grain: a harvest
/// promise. The terms of each promise are chosen when it is opened, inside the
/// limits below, and never change afterwards. An agent operates the book up to
/// a cap; above it the agent can only propose and the supplier approves.
///
/// Units: grain in kilograms (grain tokens have 3 decimals, 1 token = 1 tonne),
/// dollars with 6 decimals, prices in dollars (6 decimals) per tonne, rates in
/// basis points.
contract Trueque {
    address private constant HTS = address(0x167);
    int64 private constant HTS_OK = 22;
    uint8 public constant DOLAR = 255;

    // ---- limits the agent cannot leave -------------------------------------
    uint16 public constant MARGEN_MIN = 500;
    uint16 public constant MARGEN_MAX = 1500;
    uint16 public constant RECARGO_MAX = 1000;
    uint16 public constant UMBRAL_MIN = 7000;
    uint16 public constant UMBRAL_MAX = 9000;
    uint8 public constant MAX_ARRASTRES = 1;
    uint32 public constant DIAS_TEMPRANO_MAX = 90;
    uint64 public constant PLAZO_MAX = 400 days;
    uint64 public constant VIGENCIA_PRECIO = 7 days;
    /// Most the agent may move a reference price in one day.
    uint16 public constant SALTO_PRECIO_MAX = 1000;

    // ---- roles -------------------------------------------------------------
    address public proveedor;
    address public agente;
    mapping(address => bool) public esSilo;

    // ---- parameters the supplier sets --------------------------------------
    /// Largest operation, in kg, the agent may execute without a signature.
    uint64 public topeAgenteKg = 50_000;
    /// Yearly discount the fund applies when it buys a promise before harvest.
    uint16 public descuentoAnualBps = 1200;
    /// Days added to the due date when a shortfall rolls to the next campaign.
    uint32 public diasArrastre = 180;

    // ---- tokens and prices -------------------------------------------------
    address public dolar;
    mapping(uint8 => address) public tokenGrano;

    struct Precio {
        uint64 usd;
        uint64 fecha;
    }

    mapping(uint8 => Precio) public precio;

    // ---- clients -----------------------------------------------------------
    struct Cliente {
        bool existe;
        /// Set by the contract when a due date is missed; lifted when the debt is settled.
        bool bloqueado;
        /// Set and lifted only by the supplier.
        bool bloqueoManual;
        uint8 cumplidas;
        /// Grain the client may have pledged at any one time.
        uint64 capacidadKg;
    }

    mapping(bytes32 => Cliente) public clientes;
    bytes32[] private listaClientes;
    mapping(bytes32 => uint256[]) private promesasCliente;

    // ---- promises ----------------------------------------------------------
    enum Estado {
        Vigente,
        Saldada,
        Arrastrada,
        Incumplida
    }

    struct Condiciones {
        uint16 margenBps;
        /// Surcharge on a rolled shortfall settled within `diasTemprano` of the due date.
        uint16 recargoTempranoBps;
        uint32 diasTemprano;
        /// Surcharge after that.
        uint16 recargoTardioBps;
        /// Share delivered at the due date that keeps the credit line open.
        uint16 umbralBps;
    }

    struct Promesa {
        bytes32 cliente;
        address tenedor;
        uint8 grano;
        Estado estado;
        uint8 arrastres;
        uint64 baseKg;
        uint64 entregadoKg;
        uint64 fijadoKg;
        uint64 montoUsd;
        uint64 vence;
        /// Zero on a promise born from a sale; set on a rolled one.
        uint64 limiteTemprano;
        uint256 origen;
        Condiciones cond;
    }

    Promesa[] private promesas;

    struct Fijacion {
        address comprador;
        uint64 kg;
        uint64 precioUsd;
    }

    mapping(uint256 => Fijacion[]) private fijaciones;

    // ---- buyers' fund ------------------------------------------------------
    address[] private compradores;
    mapping(address => bool) private esComprador;
    mapping(address => uint64) public saldoUsd;
    mapping(address => uint64) public reservadoUsd;
    mapping(address => mapping(uint8 => uint64)) public saldoGrano;

    // ---- proposals ---------------------------------------------------------
    enum EstadoPropuesta {
        Pendiente,
        Aprobada,
        Rechazada
    }

    struct Propuesta {
        bytes llamada;
        EstadoPropuesta estado;
        uint64 fecha;
    }

    Propuesta[] private propuestas;

    // ---- what the agent has done alone in the last day ---------------------
    struct Uso {
        uint64 inicio;
        uint64 kg;
    }

    /// Per client for credit, per grain for swaps, one bucket each for
    /// cessions and price locks. Splitting an operation does not avoid the cap.
    mapping(bytes32 => Uso) private usoAgente;
    mapping(uint8 => Precio) private ancla;
    bytes32 private constant CLAVE_CEDER = keccak256("ceder");
    bytes32 private constant CLAVE_FIJAR = keccak256("fijar");

    // ---- events ------------------------------------------------------------
    event TokenCreado(uint8 indexed tipo, address token);
    event PrecioPublicado(uint8 indexed grano, uint64 usd);
    event ClienteFijado(bytes32 indexed cliente, uint64 capacidadKg);
    event ClienteBloqueado(bytes32 indexed cliente, bool bloqueado);
    event PromesaAbierta(
        uint256 indexed id, bytes32 indexed cliente, uint8 grano, uint64 kg, uint64 montoUsd, uint64 vence
    );
    event PrecioFijado(uint256 indexed id, address indexed comprador, uint64 kg, uint64 precioUsd);
    event PromesaCedida(uint256 indexed id, address indexed comprador, uint64 kg, uint64 usd);
    event Entrega(bytes32 indexed cliente, uint8 grano, uint64 kg);
    event PromesaSaldada(uint256 indexed id);
    event PromesaArrastrada(uint256 indexed id, uint256 indexed hija, uint64 faltanteKg, bool bloqueado);
    event PromesaIncumplida(uint256 indexed id, uint64 faltanteKg);
    event Canje(address indexed titular, uint8 grano, uint64 kg, uint64 usd);
    event Deposito(address indexed comprador, uint64 usd);
    event RetiroUsd(address indexed cuenta, uint64 usd);
    event RetiroTokens(address indexed cuenta, uint8 grano, uint64 kg);
    event GranoRetirado(address indexed cuenta, uint8 grano, uint64 kg);
    event PropuestaCreada(uint256 indexed id, bytes4 selector);
    event PropuestaResuelta(uint256 indexed id, bool aprobada);

    modifier soloProveedor() {
        require(msg.sender == proveedor, "solo proveedor");
        _;
    }

    modifier soloAgente() {
        require(msg.sender == agente, "solo agente");
        _;
    }

    constructor(address agente_) {
        proveedor = msg.sender;
        agente = agente_;
    }

    receive() external payable {}

    // ========================================================================
    // Setup
    // ========================================================================

    function fijarAgente(address a) external soloProveedor {
        agente = a;
    }

    function fijarSilo(address s, bool activo) external soloProveedor {
        esSilo[s] = activo;
    }

    function fijarParametros(uint64 topeKg, uint16 descuentoBps, uint32 diasArrastre_) external soloProveedor {
        require(descuentoBps <= 5000 && diasArrastre_ > 0 && diasArrastre_ <= 400, "fuera de rango");
        topeAgenteKg = topeKg;
        descuentoAnualBps = descuentoBps;
        diasArrastre = diasArrastre_;
    }

    /// Creates a native token with this contract as treasury and only minter.
    /// `tipo` is a grain id, or DOLAR for the test dollar. Send HBAR to cover
    /// the network's creation fee; what is left stays here (see `retirarHbar`).
    function crearToken(uint8 tipo, string calldata nombre, string calldata simbolo) external payable soloProveedor {
        require(_token(tipo) == address(0), "ya existe");

        IHTS.HederaToken memory t;
        t.name = nombre;
        t.symbol = simbolo;
        t.treasury = address(this);
        t.memo = "AgroPlaza";
        t.tokenKeys = new IHTS.TokenKey[](1);
        // 16 = supply key: only this contract mints and burns.
        t.tokenKeys[0] = IHTS.TokenKey(16, IHTS.KeyValue(false, address(this), "", "", address(0)));
        t.expiry = IHTS.Expiry(0, address(this), 7776000);

        (bool ok, bytes memory r) = HTS.call{value: msg.value}(
            abi.encodeWithSelector(
                IHTS.createFungibleToken.selector, t, int64(0), tipo == DOLAR ? int32(6) : int32(3)
            )
        );
        require(ok, "HTS: crear");
        (int64 rc, address token) = abi.decode(r, (int64, address));
        require(rc == HTS_OK && token != address(0), "HTS: crear rc");

        if (tipo == DOLAR) dolar = token;
        else tokenGrano[tipo] = token;
        emit TokenCreado(tipo, token);
    }

    function retirarHbar() external soloProveedor {
        (bool ok,) = proveedor.call{value: address(this).balance}("");
        require(ok, "hbar");
    }

    // ========================================================================
    // Agent: prices and clients
    // ========================================================================

    function publicarPrecio(uint8 grano, uint64 usd) external {
        require(msg.sender == agente || msg.sender == proveedor, "sin permiso");
        require(tokenGrano[grano] != address(0) && usd > 0, "grano");
        if (msg.sender == agente && precio[grano].usd > 0) {
            // Measured from the price that stood at the start of the day, so
            // several publications cannot add up to a larger move.
            Precio storage a = ancla[grano];
            if (block.timestamp >= a.fecha + 1 days) ancla[grano] = Precio(precio[grano].usd, uint64(block.timestamp));
            uint256 salto = usd > a.usd ? usd - a.usd : a.usd - usd;
            require(salto * 10_000 <= uint256(a.usd) * SALTO_PRECIO_MAX, "salto de precio");
        }
        precio[grano] = Precio(usd, uint64(block.timestamp));
        emit PrecioPublicado(grano, usd);
    }

    /// Sets how much grain a client may have pledged. The client id is a hash:
    /// names and identity numbers never go on the network.
    function fijarCliente(bytes32 cliente, uint64 capacidadKg) external {
        require(msg.sender == proveedor || msg.sender == agente, "sin permiso");
        Cliente storage c = clientes[cliente];
        if (!c.existe) {
            // Only the supplier adds a client to the book.
            require(msg.sender == proveedor, "cliente desconocido");
            c.existe = true;
            listaClientes.push(cliente);
        }
        c.capacidadKg = capacidadKg;
        emit ClienteFijado(cliente, capacidadKg);
    }

    /// Campaigns a client settled before this contract existed. From then on
    /// the contract counts them itself.
    function fijarHistorial(bytes32 cliente, uint8 cumplidas) external soloProveedor {
        clientes[cliente].cumplidas = cumplidas;
    }

    function fijarBloqueo(bytes32 cliente, bool bloqueado) external soloProveedor {
        clientes[cliente].bloqueoManual = bloqueado;
        emit ClienteBloqueado(cliente, bloqueado);
    }

    // ========================================================================
    // Credit
    // ========================================================================

    /// Opens a harvest promise for a sale of `montoUsd`. The grain owed is the
    /// amount at today's reference price plus the margin, and is fixed here.
    function abrirPromesa(bytes32 cliente, uint8 grano, uint64 montoUsd, uint64 vence, Condiciones calldata cond)
        external
        returns (uint256 id)
    {
        require(
            cond.margenBps >= MARGEN_MIN && cond.margenBps <= MARGEN_MAX
                && cond.recargoTempranoBps <= cond.recargoTardioBps && cond.recargoTardioBps <= RECARGO_MAX
                && cond.diasTemprano <= DIAS_TEMPRANO_MAX && cond.umbralBps >= UMBRAL_MIN
                && cond.umbralBps <= UMBRAL_MAX,
            "condiciones fuera de rango"
        );
        require(vence > block.timestamp && vence <= block.timestamp + PLAZO_MAX, "vencimiento");
        require(montoUsd > 0, "monto");

        Cliente storage c = clientes[cliente];
        require(c.existe, "cliente desconocido");
        require(!c.bloqueado && !c.bloqueoManual, "cliente bloqueado");

        uint256 kg = (uint256(montoUsd) * (10_000 + cond.margenBps) * 1000) / (uint256(_precio(grano)) * 10_000);
        require(kg > 0 && kg < type(uint64).max, "kg");
        require(abiertoDe(cliente) + kg <= c.capacidadKg, "supera la capacidad");
        _autorizar(uint64(kg), cliente);

        id = promesas.length;
        Promesa storage p = promesas.push();
        p.cliente = cliente;
        p.tenedor = proveedor;
        p.grano = grano;
        p.baseKg = uint64(kg);
        p.montoUsd = montoUsd;
        p.vence = vence;
        p.origen = id;
        p.cond = cond;
        promesasCliente[cliente].push(id);
        emit PromesaAbierta(id, cliente, grano, uint64(kg), montoUsd, vence);
    }

    /// Sells forward part of a promise to a buyer at today's reference price.
    /// The buyer's dollars are reserved now; on delivery that grain goes to
    /// the buyer and the reserved dollars to the supplier.
    function fijarPrecio(uint256 id, uint64 kg) external {
        Promesa storage p = promesas[id];
        require(p.estado == Estado.Vigente && p.tenedor == proveedor, "no fijable");
        require(block.timestamp < p.vence, "vencida");
        require(kg > 0 && uint256(p.fijadoKg) + kg <= pendienteDe(id), "supera lo pendiente");
        _autorizar(kg, CLAVE_FIJAR);

        uint64 px = _precio(p.grano);
        uint64 usd = _usd(kg, px);
        address comprador = _compradorCon(usd);
        saldoUsd[comprador] -= usd;
        reservadoUsd[comprador] += usd;
        fijaciones[id].push(Fijacion(comprador, kg, px));
        p.fijadoKg += kg;
        emit PrecioFijado(id, comprador, kg, px);
    }

    /// Sells the whole promise to a buyer before harvest, at the reference
    /// price less a discount for the days left. The supplier gets dollars now.
    function cederPromesa(uint256 id) external {
        Promesa storage p = promesas[id];
        require(p.estado == Estado.Vigente && p.tenedor == proveedor && p.arrastres == 0, "no cedible");
        require(p.fijadoKg == 0, "tiene precio fijado");
        require(block.timestamp < p.vence, "vencida");
        uint64 kg = pendienteDe(id);
        require(kg > 0, "nada pendiente");
        _autorizar(kg, CLAVE_CEDER);

        uint64 usd = cotizarCesion(id);
        address comprador = _compradorCon(usd);
        saldoUsd[comprador] -= usd;
        saldoUsd[proveedor] += usd;
        p.tenedor = comprador;
        emit PromesaCedida(id, comprador, kg, usd);
    }

    /// What the fund pays today for a promise.
    function cotizarCesion(uint256 id) public view returns (uint64) {
        Promesa storage p = promesas[id];
        uint256 dias = p.vence > block.timestamp ? (p.vence - block.timestamp + 1 days - 1) / 1 days : 0;
        uint256 descuento = (uint256(descuentoAnualBps) * dias) / 365;
        if (descuento > 5000) descuento = 5000;
        return uint64((uint256(_usd(pendienteDe(id), _precio(p.grano))) * (10_000 - descuento)) / 10_000);
    }

    // ========================================================================
    // Delivery and due date
    // ========================================================================

    /// A silo certifies grain received from a client. One token is minted per
    /// tonne that pays a promise, oldest promise first.
    function registrarEntrega(bytes32 cliente, uint8 grano, uint64 kg) external {
        require(esSilo[msg.sender], "solo silo");
        uint256[] storage ids = promesasCliente[cliente];
        uint64 resto = kg;

        for (uint256 i = 0; i < ids.length && resto > 0; i++) {
            Promesa storage p = promesas[ids[i]];
            if (p.estado != Estado.Vigente || p.grano != grano) continue;
            uint64 pendiente = pendienteDe(ids[i]);
            uint64 q = resto < pendiente ? resto : pendiente;
            if (q > 0) {
                _aplicar(ids[i], q);
                resto -= q;
            }
            if (pendienteDe(ids[i]) == 0) _saldar(ids[i]);
        }

        uint64 aplicado = kg - resto;
        require(aplicado > 0, "sin promesas que pagar");
        _mint(tokenGrano[grano], aplicado);
        emit Entrega(cliente, grano, aplicado);
    }

    /// Closes a promise once it is past due. A shortfall rolls to the next
    /// campaign with the surcharge agreed when the promise was opened; whether
    /// the client keeps a credit line depends on the share delivered.
    function resolver(uint256 id) external {
        Promesa storage p = promesas[id];
        require(p.estado == Estado.Vigente, "no vigente");
        require(block.timestamp > p.vence, "no vencida");

        _liberarFijaciones(id);
        uint64 debido = adeudadoDe(id);
        uint64 faltante = debido - p.entregadoKg;
        if (faltante == 0) {
            _saldar(id);
            return;
        }

        Cliente storage c = clientes[p.cliente];
        if (p.arrastres >= MAX_ARRASTRES) {
            p.estado = Estado.Incumplida;
            c.bloqueado = true;
            emit PromesaIncumplida(id, faltante);
            emit ClienteBloqueado(p.cliente, true);
            return;
        }

        bool cumple = uint256(p.entregadoKg) * 10_000 >= uint256(debido) * p.cond.umbralBps;
        if (!cumple) {
            c.bloqueado = true;
            emit ClienteBloqueado(p.cliente, true);
        }

        p.estado = Estado.Arrastrada;
        uint256 hija = promesas.length;
        Promesa storage h = promesas.push();
        h.cliente = p.cliente;
        h.tenedor = p.tenedor;
        h.grano = p.grano;
        h.arrastres = p.arrastres + 1;
        h.baseKg = faltante;
        h.vence = p.vence + uint64(diasArrastre) * 1 days;
        h.limiteTemprano = p.vence + uint64(p.cond.diasTemprano) * 1 days;
        h.origen = p.origen;
        h.cond = p.cond;
        promesasCliente[p.cliente].push(hija);
        emit PromesaArrastrada(id, hija, faltante, !cumple);
    }

    // ========================================================================
    // Buyers' fund
    // ========================================================================

    /// Swaps grain held here for dollars at the reference price. The agent may
    /// do it for the supplier, up to its cap.
    function canjear(address titular, uint8 grano, uint64 kg) external {
        if (msg.sender != titular) {
            require(titular == proveedor, "titular");
            _autorizar(kg, keccak256(abi.encode("canjear", grano)));
        }
        require(kg > 0 && saldoGrano[titular][grano] >= kg, "saldo de grano");
        uint64 px = _precio(grano);
        uint64 resto = kg;
        uint64 total;

        for (uint256 i = 0; i < compradores.length && resto > 0; i++) {
            address b = compradores[i];
            if (b == titular) continue;
            uint256 alcanza = (uint256(saldoUsd[b]) * 1000) / px;
            uint64 q = alcanza >= resto ? resto : uint64(alcanza);
            if (q == 0) continue;
            uint64 usd = _usd(q, px);
            saldoUsd[b] -= usd;
            saldoGrano[b][grano] += q;
            total += usd;
            resto -= q;
        }
        require(resto == 0, "fondo insuficiente");

        saldoGrano[titular][grano] -= kg;
        saldoUsd[titular] += total;
        emit Canje(titular, grano, kg, total);
    }

    /// A buyer puts dollars in the fund. Needs a prior `approve` on the token.
    function depositar(uint64 usd) external {
        (bool ok, bytes memory r) =
            dolar.call(abi.encodeWithSelector(0x23b872dd, msg.sender, address(this), uint256(usd)));
        require(ok && (r.length == 0 || abi.decode(r, (bool))), "transferencia");
        _acreditar(msg.sender, usd);
    }

    /// Testnet only: mints test dollars straight into a buyer's balance.
    function fondearPrueba(address comprador, uint64 usd) external soloProveedor {
        _mint(dolar, usd);
        _acreditar(comprador, usd);
    }

    function retirarUsd(uint64 usd) external {
        saldoUsd[msg.sender] -= usd;
        _enviar(dolar, msg.sender, usd);
        emit RetiroUsd(msg.sender, usd);
    }

    /// Takes grain tokens out to the caller's own account.
    function retirarTokens(uint8 grano, uint64 kg) external {
        saldoGrano[msg.sender][grano] -= kg;
        _enviar(tokenGrano[grano], msg.sender, kg);
        emit RetiroTokens(msg.sender, grano, kg);
    }

    /// Redeems tokens for the grain itself: the tokens are burned and the silo
    /// releases the tonnes.
    function retirarGrano(uint8 grano, uint64 kg) external {
        saldoGrano[msg.sender][grano] -= kg;
        (bool ok, bytes memory r) = HTS.call(
            abi.encodeWithSelector(IHTS.burnToken.selector, tokenGrano[grano], _i64(kg), new int64[](0))
        );
        require(ok && abi.decode(r, (int64)) == HTS_OK, "HTS: quemar");
        emit GranoRetirado(msg.sender, grano, kg);
    }

    // ========================================================================
    // Proposals: what the agent may not do alone
    // ========================================================================

    /// Stores a call for the supplier to approve. Only credit, price lock, cession and swap.
    function proponer(bytes calldata llamada) external soloAgente returns (uint256 id) {
        bytes4 s = bytes4(llamada[:4]);
        require(
            s == this.abrirPromesa.selector || s == this.cederPromesa.selector || s == this.canjear.selector
                || s == this.fijarPrecio.selector,
            "no proponible"
        );
        id = propuestas.length;
        propuestas.push(Propuesta(llamada, EstadoPropuesta.Pendiente, uint64(block.timestamp)));
        emit PropuestaCreada(id, s);
    }

    function aprobar(uint256 id) external soloProveedor {
        Propuesta storage q = propuestas[id];
        require(q.estado == EstadoPropuesta.Pendiente, "resuelta");
        q.estado = EstadoPropuesta.Aprobada;
        (bool ok, bytes memory r) = address(this).call(q.llamada);
        if (!ok) {
            assembly {
                revert(add(r, 32), mload(r))
            }
        }
        emit PropuestaResuelta(id, true);
    }

    function rechazar(uint256 id) external soloProveedor {
        Propuesta storage q = propuestas[id];
        require(q.estado == EstadoPropuesta.Pendiente, "resuelta");
        q.estado = EstadoPropuesta.Rechazada;
        emit PropuestaResuelta(id, false);
    }

    // ========================================================================
    // Views
    // ========================================================================

    /// Grain owed on a promise today, surcharge included.
    function adeudadoDe(uint256 id) public view returns (uint64) {
        Promesa storage p = promesas[id];
        if (p.limiteTemprano == 0) return p.baseKg;
        uint256 recargo = block.timestamp <= p.limiteTemprano ? p.cond.recargoTempranoBps : p.cond.recargoTardioBps;
        // Once delivered in full it stays settled even if the rate steps up later.
        uint256 debido = (uint256(p.baseKg) * (10_000 + recargo)) / 10_000;
        return debido < p.entregadoKg ? p.entregadoKg : uint64(debido);
    }

    function pendienteDe(uint256 id) public view returns (uint64) {
        Promesa storage p = promesas[id];
        if (p.estado != Estado.Vigente) return 0;
        return adeudadoDe(id) - p.entregadoKg;
    }

    /// Grain a client still owes across all open promises.
    function abiertoDe(bytes32 cliente) public view returns (uint256 kg) {
        uint256[] storage ids = promesasCliente[cliente];
        for (uint256 i = 0; i < ids.length; i++) kg += pendienteDe(ids[i]);
    }

    function totalPromesas() external view returns (uint256) {
        return promesas.length;
    }

    function verPromesa(uint256 id) external view returns (Promesa memory p, uint64 adeudadoKg, uint64 pendienteKg) {
        return (promesas[id], adeudadoDe(id), pendienteDe(id));
    }

    function verPromesas()
        external
        view
        returns (Promesa[] memory lista, uint64[] memory adeudadoKg, uint64[] memory pendienteKg)
    {
        uint256 n = promesas.length;
        lista = promesas;
        adeudadoKg = new uint64[](n);
        pendienteKg = new uint64[](n);
        for (uint256 i = 0; i < n; i++) {
            adeudadoKg[i] = adeudadoDe(i);
            pendienteKg[i] = pendienteDe(i);
        }
    }

    function verFijaciones(uint256 id) external view returns (Fijacion[] memory) {
        return fijaciones[id];
    }

    function verPromesasDe(bytes32 cliente) external view returns (uint256[] memory) {
        return promesasCliente[cliente];
    }

    function verClientes() external view returns (bytes32[] memory ids, Cliente[] memory datos, uint256[] memory abiertoKg) {
        uint256 n = listaClientes.length;
        ids = listaClientes;
        datos = new Cliente[](n);
        abiertoKg = new uint256[](n);
        for (uint256 i = 0; i < n; i++) {
            datos[i] = clientes[ids[i]];
            abiertoKg[i] = abiertoDe(ids[i]);
        }
    }

    function verFondo() external view returns (address[] memory cuentas, uint64[] memory libre, uint64[] memory reservado) {
        uint256 n = compradores.length;
        cuentas = compradores;
        libre = new uint64[](n);
        reservado = new uint64[](n);
        for (uint256 i = 0; i < n; i++) {
            libre[i] = saldoUsd[cuentas[i]];
            reservado[i] = reservadoUsd[cuentas[i]];
        }
    }

    function totalPropuestas() external view returns (uint256) {
        return propuestas.length;
    }

    function verPropuestas() external view returns (Propuesta[] memory) {
        return propuestas;
    }

    // ========================================================================
    // Internals
    // ========================================================================

    /// The supplier, or a call it approved, has no cap. The agent has one,
    /// for each `clave`: what it uses comes back evenly over a day.
    function _autorizar(uint64 kg, bytes32 clave) private {
        if (msg.sender == proveedor || msg.sender == address(this)) return;
        require(msg.sender == agente, "sin permiso");
        Uso storage u = usoAgente[clave];
        uint256 vuelve = (uint256(topeAgenteKg) * (block.timestamp - u.inicio)) / 1 days;
        u.kg = u.kg > vuelve ? uint64(u.kg - vuelve) : 0;
        u.inicio = uint64(block.timestamp);
        require(uint256(u.kg) + kg <= topeAgenteKg, "supera el tope: proponer");
        u.kg += kg;
    }

    function _token(uint8 tipo) private view returns (address) {
        return tipo == DOLAR ? dolar : tokenGrano[tipo];
    }

    function _precio(uint8 grano) private view returns (uint64) {
        Precio storage px = precio[grano];
        require(px.usd > 0 && block.timestamp <= px.fecha + VIGENCIA_PRECIO, "precio vencido");
        return px.usd;
    }

    function _usd(uint64 kg, uint64 precioUsd) private pure returns (uint64) {
        return uint64((uint256(kg) * precioUsd) / 1000);
    }

    function _compradorCon(uint64 usd) private view returns (address) {
        for (uint256 i = 0; i < compradores.length; i++) {
            if (saldoUsd[compradores[i]] >= usd) return compradores[i];
        }
        revert("fondo insuficiente");
    }

    function _acreditar(address comprador, uint64 usd) private {
        if (!esComprador[comprador]) {
            esComprador[comprador] = true;
            compradores.push(comprador);
        }
        saldoUsd[comprador] += usd;
        emit Deposito(comprador, usd);
    }

    /// Splits delivered grain: fixed tranches go to their buyer against the
    /// reserved dollars, the rest to whoever holds the promise.
    function _aplicar(uint256 id, uint64 q) private {
        Promesa storage p = promesas[id];
        Fijacion[] storage fs = fijaciones[id];
        uint64 resto = q;

        for (uint256 i = 0; i < fs.length && resto > 0; i++) {
            Fijacion storage f = fs[i];
            uint64 x = resto < f.kg ? resto : f.kg;
            if (x == 0) continue;
            uint64 usd = _usd(x, f.precioUsd);
            f.kg -= x;
            p.fijadoKg -= x;
            reservadoUsd[f.comprador] -= usd;
            saldoUsd[p.tenedor] += usd;
            saldoGrano[f.comprador][p.grano] += x;
            resto -= x;
        }

        saldoGrano[p.tenedor][p.grano] += resto;
        p.entregadoKg += q;
    }

    function _saldar(uint256 id) private {
        Promesa storage p = promesas[id];
        if (p.estado != Estado.Vigente) return;
        p.estado = Estado.Saldada;
        _liberarFijaciones(id);
        Cliente storage c = clientes[p.cliente];
        if (p.arrastres == 0) {
            if (c.cumplidas < type(uint8).max) c.cumplidas++;
        } else if (c.bloqueado && !_debeOtra(p.cliente, id)) {
            c.bloqueado = false;
            emit ClienteBloqueado(p.cliente, false);
        }
        emit PromesaSaldada(id);
    }

    /// True while the client has another debt in default, rolled or past due.
    function _debeOtra(bytes32 cliente, uint256 salvo) private view returns (bool) {
        uint256[] storage ids = promesasCliente[cliente];
        for (uint256 i = 0; i < ids.length; i++) {
            if (ids[i] == salvo) continue;
            Promesa storage q = promesas[ids[i]];
            if (q.estado == Estado.Incumplida) return true;
            if (q.estado == Estado.Vigente && (q.arrastres > 0 || q.vence < block.timestamp)) return true;
        }
        return false;
    }

    /// Returns to each buyer the dollars reserved for grain that never came.
    function _liberarFijaciones(uint256 id) private {
        Fijacion[] storage fs = fijaciones[id];
        for (uint256 i = 0; i < fs.length; i++) {
            if (fs[i].kg == 0) continue;
            uint64 usd = _usd(fs[i].kg, fs[i].precioUsd);
            reservadoUsd[fs[i].comprador] -= usd;
            saldoUsd[fs[i].comprador] += usd;
            fs[i].kg = 0;
        }
        promesas[id].fijadoKg = 0;
    }

    function _mint(address token, uint64 cantidad) private {
        (bool ok, bytes memory r) =
            HTS.call(abi.encodeWithSelector(IHTS.mintToken.selector, token, _i64(cantidad), new bytes[](0)));
        require(ok && abi.decode(r, (int64)) == HTS_OK, "HTS: acunar");
    }

    function _enviar(address token, address a, uint64 cantidad) private {
        (bool ok, bytes memory r) =
            HTS.call(abi.encodeWithSelector(IHTS.transferToken.selector, token, address(this), a, _i64(cantidad)));
        require(ok && abi.decode(r, (int64)) == HTS_OK, "HTS: enviar");
    }

    function _i64(uint64 v) private pure returns (int64) {
        require(v <= uint64(type(int64).max), "int64");
        return int64(v);
    }
}
