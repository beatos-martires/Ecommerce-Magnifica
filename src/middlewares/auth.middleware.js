import {
  UserModel,
} from "../models/user.model.js";

/**
 * Verifica que exista una sesión iniciada.
 */
export const requireAuth =
  async (
    req,
    res,
    next
  ) => {

    try {

      if (
        !req.session?.user
      ) {
        return res
          .status(401)
          .json({
            status: "error",

            message:
              "Debe iniciar sesión para acceder",
          });
      }


      const user =
        await UserModel
          .findById(
            req.session.user.id
          )
          .select(
            "active role"
          )
          .lean();


      if (
        !user ||
        !user.active
      ) {

        req.session
          .destroy(
            () => {}
          );


        return res
          .status(401)
          .json({
            status: "error",

            message:
              "La cuenta no está activa",
          });
      }


      /*
       * También mantenemos actualizado
       * el rol de la sesión.
       */
      req.session.user.role =
        user.role;

      req.session.user.area =
        user.area || null;


      next();

    } catch (error) {

      next(error);

    }
  };

/**
 * Verifica el rol del usuario.
 */
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session?.user) {
      return res.status(401).json({
        status: "error",
        message:
          "Debe iniciar sesión para acceder",
      });
    }

    if (
      !roles.includes(
        req.session.user.role
      )
    ) {
      return res.status(403).json({
        status: "error",
        message:
          "No tiene permisos para realizar esta acción",
      });
    }

    next();
  };
};

/**
 * Protección para vistas.
 *
 * Si no hay usuario conectado,
 * redirige al login.
 */
export const requireAuthView =
  async (
    req,
    res,
    next
  ) => {

    try {

      if (
        !req.session?.user
      ) {
        return res.redirect(
          "/regional/login"
        );
      }


      const user =
        await UserModel
          .findById(
            req.session.user.id
          )
          .select(
            "active role"
          )
          .lean();


      if (
        !user ||
        !user.active
      ) {

        req.session
          .destroy(
            () => {}
          );


        return res.redirect(
          "/regional/login"
        );
      }


      req.session.user.role =
        user.role;

      req.session.user.area =
        user.area || null;


      next();

    } catch (error) {

      next(error);

    }
  };

/**
 * Si ya inició sesión,
 * no tiene sentido volver
 * al login.
 */
export const redirectIfAuthenticated = (
  req,
  res,
  next
) => {
  if (req.session?.user) {
    return res.redirect(
      "/regional"
    );
  }

  next();
};

/**
 * Solo ADMIN para páginas HTML.
 */
export const requireAdminView =
  (
    req,
    res,
    next
  ) => {

    if (
      !req.session?.user
    ) {
      return res.redirect(
        "/regional/login"
      );
    }


    if (
      req.session.user.role
      !== "admin"
    ) {
      return res
        .status(403)
        .render(
          "regional/error",
          {
            layout:
              "regional",

            title:
              "Acceso restringido",

            currentUser:
              req.session.user,

            message:
              "Esta sección está disponible únicamente para administradores.",
          }
        );
    }


    next();
  };