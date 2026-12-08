import express from "express";
import dotenv from "dotenv";
import { createServer } from "node:http";
import { engine } from "express-handlebars";
import path from "node:path";
import { fileURLToPath } from "node:url";
import helmet from "helmet";

import { connectDB } from "./config/db.js";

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

import {
  validateEnv,
} from "./config/env.js";

import {
  rateLimit,
} from "express-rate-limit";

import {
  notFoundHandler,
  errorHandler,
} from "./middlewares/error.middleware.js";

// Cargar las variables del archivo .env
dotenv.config({
  override: true,
});

validateEnv();

// Equivalente moderno de __filename y __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Crear la aplicación de Express
const app = express();

app.disable(
  "x-powered-by"
);

app.use(
  helmet({
    /*
     * Por ahora la desactivamos
     * porque nuestras vistas todavía
     * contienen algunos estilos y
     * acciones inline.
     *
     * Más adelante podremos aplicar
     * una CSP estricta.
     */
    contentSecurityPolicy:
      false,
  })
);

// Crear servidor HTTP
const httpServer = createServer(app);

const isProduction =
  process.env.NODE_ENV
  === "production";

if (isProduction) {

  app.set(
    "trust proxy",
    1
  );

}

// Middlewares
app.use(express.json({limit:"100kb",}));
app.use(express.urlencoded({extended:true,limit:"100kb",}));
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

/* =========================================================
   DATOS DEL USUARIO DISPONIBLES EN LAS VISTAS
   ========================================================= */

app.use((req, res, next) => {

  const user =
    req.session.user || null;


  res.locals.currentUser =
    user;


  res.locals.isAdmin =
    user?.role === "admin";


  res.locals.isDelegado =
    user?.role === "delegado";


  res.locals.isResponsableArea =
    user?.role ===
    "responsable_area";


  res.locals.isLogistica =
    user?.role ===
    "logistica";


  res.locals.currentArea =
    user?.area || null;


  next();

});

app.use(
  "/api/registrations",
  registrationsRouter
);

app.use(
  "/api/exports",
  exportsRouter
);

//VISTA REGIONAL DEL NOA
app.use(
  "/regional",
  regionalViewsRouter
);

//HEALTH CHECK
app.get(
  "/health",
  (req, res) => {
    return res
      .status(200)
      .json({
        status: "ok",
      });
  }
);

//ENTRADA PRINCIPAL
app.get("/", (req, res) => {
  return res.redirect("/regional");
});

// Configuración de Handlebars
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

const loginLimiter =
  rateLimit({

    windowMs:
      15 * 60 * 1000,

    limit:
      10,

    standardHeaders:
      "draft-8",

    legacyHeaders:
      false,

    message: {
      status:
        "error",

      message:
        "Demasiados intentos de ingreso. Intente nuevamente más tarde.",
    },

  });

app.use(
  "/api/auth/login",
  loginLimiter
);

// Rutas de la API
app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);


// Ruta no encontrada
app.use((req, res) => {
  res.status(404).json({
    status: "error",
    message: "Ruta no encontrada",
  });
});


//Errores (SI NINGUNA RUTA COINCIDE)
app.use(notFoundHandler);

app.use(errorHandler);

const PORT =
  process.env.PORT || 8080;

const startServer = async () => {
  try {

    await connectDB();

    app.listen(
      PORT,
      "0.0.0.0",
      () => {
        console.log(
          `Servidor funcionando en puerto ${PORT}`
        );
      }
    );

  } catch (error) {

    console.error(
      "No se pudo iniciar el servidor:",
      error.message
    );

    process.exit(1);
  }
};

startServer();