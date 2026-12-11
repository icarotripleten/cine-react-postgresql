const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { UnauthorizedError, NotFoundError } = require("../errors");
const prisma = require('../db')

const { JWT_SECRET = "dev-secret-cinereact" } = process.env;

async function cadastrar({ nome, email, password, role }) {
  const hash = await bcrypt.hash(password, 10);

  return prisma.user.create({
    data: { nome, email, password: hash, role }
  })
}

async function autenticar({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email }, omit: { password: false } });

  if (!user) {
    throw new UnauthorizedError("Email ou senha incorretos");
  }

  const senhaOk = await bcrypt.compare(password, user.password);
  if (!senhaOk) {
    throw new UnauthorizedError("Email ou senha incorretos");
  }

  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: "7d",
  });
}

async function buscarPorId(id) {

  const user = prisma.user.findUnique({
    where: { id }
  })
  if (!user) {
    throw new NotFoundError("Usuario nao encontrado");
  }
  return user;
}

async function listarFavoritos(userId) {
  const favorites = await prisma.favorite.findMany({ where: { userId }, include: { movie: true } })

  return favorites.map(f => f.movie);
}

async function adicionarFavorito(userId, movieId) {
  await prisma.favorite.upsert({
    where: { userId_movieId: { userId, movieId } },
    create: { userId, movieId },
    update: {}
  })
  return listarFavoritos(userId);
}

async function removerFavorito(userId, movieId) {
  await prisma.favorite.deleteMany({
    where: { userId, movieId },
  })
  return listarFavoritos(userId);
}

module.exports = {
  cadastrar,
  autenticar,
  buscarPorId,
  listarFavoritos,
  adicionarFavorito,
  removerFavorito,
};
