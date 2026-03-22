require("dotenv").config();

const { createApp } = require("./app");
const config = require("./config");
const { connectMongo } = require("./db");
const http = require("node:http");
const { createSessionMiddleware } = require("./auth/session");
const { configureSocket } = require("./realtime/socket");

async function main() {
  await connectMongo(config.mongo.url);

  const sessionMiddleware = createSessionMiddleware(config.session.secret);
  const app = createApp(sessionMiddleware);
  const server = http.createServer(app);
  configureSocket(server, sessionMiddleware);

  server.listen(config.http.port, config.http.host, () => {
    console.log(`Listening on http://${config.http.host}:${config.http.port}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
