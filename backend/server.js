require("dotenv").config();
const prisma = require('./src/db');
const app = require("./src/app");

const {
  PORT = 3000,
  MONGO_URI = "mongodb://localhost:27017/cinereact",
} = process.env;

prisma
  .$connect()
  .then(() => console.log("Conectado ao PostgreSQL"))
  .catch((err) => console.error("Erro ao conectar no PostgreSQL:", err.message));

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});