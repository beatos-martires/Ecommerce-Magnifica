import express from "express";
import dotenv from "dotenv";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { engine } from "express-handlebars";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { connectDB } from "./config/db.js";
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

import session from "express-session";
import MongoStore from "connect-mongo";
import authRouter from "./routes/auth.router.js";
import usersRouter from "./routes/users.router.js";

import registrationsRouter
  from "./routes/registrations.router.js";

import regionalViewsRouter
  from "./routes/regional.views.router.js";

import exportsRouter
  from "./routes/exports.router.js";

// Cargar las variables del archivo .env
dotenv.config({
  override: true,
});

// Equivalente moderno de __filename y __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear la aplicación de Express
const app = express();

// Crear servidor HTTP
const httpServer = createServer(app);

// Conectar Socket.IO con el servidor HTTP
const io = new Server(httpServer);

// Guardar Socket.IO dentro de Express.
// Luego podremos recuperarlo desde las rutas.
app.set("io", io);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    name: "regionalNoa.sid",

    secret:
      process.env.SESSION_SECRET,

    resave: false,

    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
      dbName: "regional_noa",
      collectionName: "sessions",
    }),

    cookie: {
      httpOnly: true,

      secure: false,

      sameSite: "lax",

      maxAge:
        1000 *
        60 *
        60 *
        8,
    },
  })
);

/**
 * Variables disponibles
 * automáticamente en Handlebars.
 */
app.use(
  (
    req,
    res,
    next
  ) => {

    res.locals.currentUser =
      req.session?.user ??
      null;


    res.locals.isAdmin =
      req.session?.user
        ?.role ===
      "admin";


    next();
  }
);

app.use(
  "/api/registrations",
  registrationsRouter
);

app.use(
  "/api/exports",
  exportsRouter
);

app.use(
  "/regional",
  regionalViewsRouter
);

// Configuración de Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// Rutas de la API
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);

// Rutas de las vistas
app.use("/", viewsRouter);

// Conexión de Socket.IO
io.on("connection", (socket) => {
  console.log(`Cliente conectado: ${socket.id}`);

  socket.on("disconnect", () => {
    console.log(`Cliente desconectado: ${socket.id}`);
  });
});

// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Ruta no encontrada",
  });
});

// Middleware general de errores
app.use((error, req, res, next) => {
  console.error(error);

  // Código repetido
  if (error.code === 11000) {
    const duplicatedField =
      Object.keys(error.keyPattern ?? {})[0] ??
      "campo único";

    return res.status(409).json({
      status: "error",
      message:
        `Ya existe un producto con ese ${duplicatedField}`,
    });
  }

  // Error de validación de Mongoose
  if (error.name === "ValidationError") {
    const details = Object.values(
      error.errors ?? {}
    ).map((item) => item.message);

    return res.status(400).json({
      status: "error",
      message: "Los datos enviados no son válidos",
      details,
    });
  }

  // ID con formato incorrecto
  if (error.name === "CastError") {
    return res.status(400).json({
      status: "error",
      message: "El identificador no es válido",
    });
  }

  return res.status(error.status || 500).json({
    status: "error",
    message:
      error.message ||
      "Error interno del servidor",
  });
});

const PORT = process.env.PORT || 8080;

/**
 * Primero conecta MongoDB.
 * Después inicia el servidor.
 */
const startServer = async () => {
  await connectDB();

  httpServer.listen(PORT, () => {
    console.log(`Servidor funcionando en http://localhost:${PORT}`);
  });
};

startServer();