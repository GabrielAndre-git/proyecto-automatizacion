const BLE_SERVICE_UUID = '0000ffe0-0000-1000-8000-00805f9b34fb';
const BLE_CHARACTERISTIC_UUID = '0000ffe1-0000-1000-8000-00805f9b34fb';

let dispositivoBluetooth = null;
let caracteristicaBluetooth = null;

async function gestionarConexion() {
    const statusText = document.getElementById('status');
    const connectBtn = document.getElementById('connectBtn');

    if (dispositivoBluetooth && dispositivoBluetooth.gatt.connected) {
        desconectar();
        return;
    }

    try {
        statusText.innerText = "ESCANEANDO RED BLE...";
        
        dispositivoBluetooth = await navigator.bluetooth.requestDevice({
            filters: [{ services: [BLE_SERVICE_UUID] }]
        });

        dispositivoBluetooth.addEventListener('gattserverdisconnected', alDesconectar);

        statusText.innerText = "ESTABLECIENDO ENLACE CON EL NODO...";
        const servidor = await dispositivoBluetooth.gatt.connect();

        statusText.innerText = "SINCRONIZANDO SERVICIOS DE COMUNICACIÓN...";
        const servicio = await servidor.getPrimaryService(BLE_SERVICE_UUID);
        caracteristicaBluetooth = await servicio.getCharacteristic(BLE_CHARACTERISTIC_UUID);

        statusText.innerText = "ESTADO: ENLACE COMPLETO OPERATIVO";
        statusText.style.color = "#58a6ff"; 
        
        connectBtn.innerText = "TERMINAR ENLACE";
        connectBtn.style.backgroundColor = "rgba(248, 81, 73, 0.1)";
        connectBtn.style.borderColor = "#f85149";
        connectBtn.style.color = "#f85149";

    } catch (error) {
        console.error("Error en el protocolo de enlace:", error);
        statusText.innerText = "ERROR DE SISTEMA: " + error.message.toUpperCase();
        statusText.style.color = "#f85149";
        resetearInterfazBoton();
    }
}

async function enviarComando(letra) {
    if (!caracteristicaBluetooth) {
        alert("Acceso denegado: Enlace Bluetooth no inicializado.");
        return;
    }

    try {
        const encoder = new TextEncoder();
        const datos = encoder.encode(letra);
        await caracteristicaBluetooth.writeValue(datos);
        console.log(`Paquete [${letra}] transmitido.`);
    } catch (error) {
        console.error("Transmisión fallida:", error);
    }
}

function desconectar() {
    if (dispositivoBluetooth && dispositivoBluetooth.gatt.connected) {
        dispositivoBluetooth.gatt.disconnect();
    }
}

function alDesconectar() {
    const statusText = document.getElementById('status');
    statusText.innerText = "ESTADO: TERMINAL DESCONECTADA";
    statusText.style.color = "#8b949e";
    resetearInterfazBoton();
    caracteristicaBluetooth = null;
}

function resetearInterfazBoton() {
    const connectBtn = document.getElementById('connectBtn');
    connectBtn.innerText = "CONECTAR INTERFAZ BLE";
    connectBtn.style.backgroundColor = "transparent";
    connectBtn.style.borderColor = "#1f6feb";
    connectBtn.style.color = "#58a6ff";
}