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

/// The credit desks and the tokens they share.
///
/// Each supplier has its own Trueque contract and its own topic for the
/// agent's decisions; this says where they are, so the app needs no database.
/// It is also the treasury of the grain tokens and the test dollar: one set of
/// native tokens for every supplier, minted and moved only when a registered
/// desk asks. A desk keeps its own accounts and can only take out what it put in.
contract Mesas {
    address private constant HTS = address(0x167);
    int64 private constant HTS_OK = 22;

    struct Mesa {
        address trueque;
        /// Number of the HCS topic (0.0.N).
        uint64 tema;
    }

    address public operador;
    mapping(address => Mesa) public de;
    address[] public proveedores;
    mapping(address => bool) public esMesa;
    /// Token of each grain id; 255 is the test dollar.
    mapping(uint8 => address) public token;
    /// What each desk has minted and not burned or sent out, per token.
    mapping(address => mapping(uint8 => uint256)) public guardado;

    event MesaRegistrada(address indexed proveedor, address trueque, uint64 tema);
    event TokenCreado(uint8 indexed tipo, address token);

    modifier soloOperador() {
        require(msg.sender == operador, "solo operador");
        _;
    }

    modifier soloMesa() {
        require(esMesa[msg.sender], "solo una mesa");
        _;
    }

    constructor() {
        operador = msg.sender;
    }

    function registrar(address proveedor, address trueque, uint64 tema) external soloOperador {
        // Registering again replaces the desk: the old one keeps what it holds.
        if (de[proveedor].trueque == address(0)) proveedores.push(proveedor);
        de[proveedor] = Mesa(trueque, tema);
        esMesa[trueque] = true;
        emit MesaRegistrada(proveedor, trueque, tema);
    }

    function total() external view returns (uint256) {
        return proveedores.length;
    }

    /// Creates a native token with this contract as treasury and only minter.
    /// Send HBAR to cover the network's creation fee; the rest comes back.
    function crearToken(uint8 tipo, string calldata nombre, string calldata simbolo, int32 decimales)
        external
        payable
        soloOperador
    {
        require(token[tipo] == address(0), "ya existe");

        IHTS.HederaToken memory t;
        t.name = nombre;
        t.symbol = simbolo;
        t.treasury = address(this);
        t.memo = "AgroPlaza";
        t.tokenKeys = new IHTS.TokenKey[](1);
        // 16 = supply key: only this contract mints and burns.
        t.tokenKeys[0] = IHTS.TokenKey(16, IHTS.KeyValue(false, address(this), "", "", address(0)));
        t.expiry = IHTS.Expiry(0, address(this), 7776000);

        (bool ok, bytes memory r) =
            HTS.call{value: msg.value}(abi.encodeWithSelector(IHTS.createFungibleToken.selector, t, int64(0), decimales));
        require(ok, "HTS: crear");
        (int64 rc, address creado) = abi.decode(r, (int64, address));
        require(rc == HTS_OK && creado != address(0), "HTS: crear rc");
        token[tipo] = creado;
        emit TokenCreado(tipo, creado);

        (bool devuelto,) = msg.sender.call{value: address(this).balance}("");
        require(devuelto, "hbar");
    }

    receive() external payable {}

    // ---- what a desk may ask ------------------------------------------------

    function emitir(uint8 tipo, uint64 cantidad) external soloMesa {
        _hts(abi.encodeWithSelector(IHTS.mintToken.selector, token[tipo], _i64(cantidad), new bytes[](0)), "HTS: acunar");
        guardado[msg.sender][tipo] += cantidad;
    }

    function enviar(uint8 tipo, address a, uint64 cantidad) external soloMesa {
        guardado[msg.sender][tipo] -= cantidad;
        _hts(
            abi.encodeWithSelector(IHTS.transferToken.selector, token[tipo], address(this), a, _i64(cantidad)),
            "HTS: enviar"
        );
    }

    function quemar(uint8 tipo, uint64 cantidad) external soloMesa {
        guardado[msg.sender][tipo] -= cantidad;
        _hts(abi.encodeWithSelector(IHTS.burnToken.selector, token[tipo], _i64(cantidad), new int64[](0)), "HTS: quemar");
    }

    /// Brings tokens from `origen` into the treasury. Needs a prior `approve` to this contract.
    function traer(uint8 tipo, address origen, uint64 cantidad) external soloMesa {
        (bool ok, bytes memory r) =
            token[tipo].call(abi.encodeWithSelector(0x23b872dd, origen, address(this), uint256(cantidad)));
        require(ok && (r.length == 0 || abi.decode(r, (bool))), "transferencia");
        guardado[msg.sender][tipo] += cantidad;
    }

    function _hts(bytes memory llamada, string memory falla) private {
        (bool ok, bytes memory r) = HTS.call(llamada);
        require(ok && abi.decode(r, (int64)) == HTS_OK, falla);
    }

    function _i64(uint64 v) private pure returns (int64) {
        require(v <= uint64(type(int64).max), "int64");
        return int64(v);
    }
}
