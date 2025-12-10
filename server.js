import { createServer } from 'node:net'
import Aedes from 'aedes'
import express from 'express'
import { createServer as createHttpServer } from 'node:http'
import { Server } from 'socket.io'

// --- Configuração do MQTT (Backend) ---
const mqttPort = 1883
const aedes = new Aedes() // Alterado para instanciar direto (await createBroker varia com versão)
const mqttServer = createServer(aedes.handle)

// --- Configuração do Dashboard Web (Frontend) ---
const app = express()
const httpServer = createHttpServer(app)
const io = new Server(httpServer)
const webPort = 3000

// Servir uma página HTML simples direto do código
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Monitor MQTT Ao Vivo</title>
      <style>
        body { font-family: 'Courier New', monospace; background: #1e1e1e; color: #00ff00; padding: 20px; }
        h1 { border-bottom: 1px solid #444; padding-bottom: 10px; }
        #logs { list-style-type: none; padding: 0; }
        li { padding: 5px; border-bottom: 1px solid #333; animation: fadeIn 0.5s; }
        .publish { color: #00ffff; }
        .subscribe { color: #ffff00; }
        .connect { color: #00ff00; }
        .disconnect { color: #ff0000; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
      </style>
    </head>
    <body>
      <h1>📡 Monitor MQTT Broker</h1>
      <ul id="logs"></ul>
      <script src="/socket.io/socket.io.js"></script>
      <script>
        const socket = io();
        const list = document.getElementById('logs');
        
        socket.on('mqtt-event', (data) => {
          const item = document.createElement('li');
          item.className = data.type;
          item.innerHTML = \`[<b>\${new Date().toLocaleTimeString()}</b>] \${data.msg}\`;
          list.prepend(item); // Adiciona no topo
          
          if (list.children.length > 50) list.lastChild.remove(); // Mantém apenas os últimos 50 eventos
        });
      </script>
    </body>
    </html>
  `)
})

// --- Hooks do Aedes (Conectando ao Dashboard) ---

// 1. Cliente Conectado
aedes.on('client', function (client) {
  const msg = `CLIENTE CONECTADO: ${client.id}`
  console.log(msg)
  io.emit('mqtt-event', { type: 'connect', msg: msg })
})

// 2. Cliente Desconectado
aedes.on('clientDisconnect', function (client) {
  const msg = `CLIENTE DESCONECTADO: ${client ? client.id : 'desconhecido'}`
  console.log(msg)
  io.emit('mqtt-event', { type: 'disconnect', msg: msg })
})

// 3. Publicação (Publish)
aedes.on('publish', function(packet, client) {
  if (client) { 
    const payloadStr = packet.payload.toString()
    const msg = `📤 ${client.id} publicou em <b>${packet.topic}</b>: "${payloadStr}"`
    console.log(`Log: ${client.id} -> ${packet.topic}`)
    io.emit('mqtt-event', { type: 'publish', msg: msg })
  }
})

// 4. Inscrição (Subscribe)
aedes.on('subscribe', function (subscriptions, client) {
  const topics = subscriptions.map(sub => sub.topic).join(', ')
  const msg = `📥 ${client.id} inscreveu-se em: [${topics}]`
  console.log(msg)
  io.emit('mqtt-event', { type: 'subscribe', msg: msg })
})

// --- Inicialização dos Servidores ---

mqttServer.listen(mqttPort, function () {
  console.log('✅ Servidor MQTT rodando na porta ', mqttPort)
})

httpServer.listen(webPort, function () {
  console.log(`✅ Dashboard Web rodando em http://localhost:${webPort}`)
})
