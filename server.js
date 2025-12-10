import { createServer } from 'node:net'
import Aedes from 'aedes'

const port = 1883

const aedes = await Aedes.createBroker()
const server = createServer(aedes.handle)

server.listen(port, function () {
  console.log('server started and listening on port ', port)
})


aedes.on('publish', function(packet, client) {
  if (client) { // Ensure a client is associated with the publish event
    console.log(`MQTT Client ${client.id} published to topic: ${packet.topic}`);
    console.log(`Payload: ${packet.payload.toString()}`); // Convert Buffer payload to string
  }
});

// Optional: Log other events for better visibility
aedes.on('client', function (client) {
  console.log(`CLIENT_CONNECTED : MQTT Client ${client.id} connected.`);
});

aedes.on('clientDisconnect', function (client) {
  console.log(`CLIENT_DISCONNECTED : MQTT Client ${client.id} disconnected.`);
});

aedes.on('subscribe', function (subscriptions, client) {
  console.log(`TOPIC_SUBSCRIBED : MQTT Client ${client.id} subscribed to topics: ${subscriptions.map(sub => sub.topic).join(', ')}`);
});
