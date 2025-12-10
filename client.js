// caminhao.js
import { connect } from 'mqtt';

const client = connect('mqtt://localhost:1883');

const ID_VEICULO = `caminhao-js-${Math.floor(Math.random() * 1000)}`;
const TOPIC = `logistica/sp/caminhao/${ID_VEICULO}`;

// Simula coordenadas iniciais (São Paulo)
let lat = -23.5505;
let lon = -46.6333;

client.on('connect', () => {
    console.log(`🚚 Veículo ${ID_VEICULO} conectado e pronto para entrega.`);

		const cargas = ["eletronicos","comida","roupas","bebidas","outros"];
		const carga = cargas[Math.floor(Math.random()*5)];

    // Loop de envio a cada 3 segundos
    setInterval(() => {
        // Simula movimento
        lat += (Math.random() - 0.5) * 0.001;
        lon += (Math.random() - 0.5) * 0.001;

        const dados = {
            id: ID_VEICULO,
            timestamp: new Date().toISOString(),
            status: Math.random() > 0.9 ? 'SOS' : 'Em Transito', // 10% chance de SOS
            lat: lat.toFixed(6),
            lon: lon.toFixed(6),
            carga: carga
        };

        // Transforma objeto em String JSON
        const mensagem = JSON.stringify(dados);

        // Publica no tópico
        client.publish(TOPIC, mensagem);
        
        console.log(`📤 Dados enviados: ${dados.status} em [${dados.lat}, ${dados.lon}]`);

    }, 3000); // 3000ms = 3 segundos
});

// Tratamento de erros de conexão
client.on('error', (error) => {
    console.error('Falha na conexão:', error);
});
