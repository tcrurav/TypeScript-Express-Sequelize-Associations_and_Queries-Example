
import session from "express-session";
import connectSessionSequelize from "connect-session-sequelize";

import { sequelize } from "./database.js";
import { env } from "./env.js";

const SequelizeStore = connectSessionSequelize(session.Store);

// Almacén de sesiones en la base de datos
export const sessionStore = new SequelizeStore({
  db: sequelize,
  tableName: "sessions",
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 60 * 60 * 1000
});

// Comprobar que existe la clave secreta
if (!env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET no está configurada");
}

// Middleware de sesiones
export const sessionMiddleware = session({
  name: "bicycle.sid",

  secret: env.SESSION_SECRET,

  store: sessionStore,

  resave: false,

  saveUninitialized: false,

  cookie: {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 1000
  }
});
