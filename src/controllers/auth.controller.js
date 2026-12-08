import bcrypt from "bcryptjs";

import {
  userMongoDAO,
} from "../dao/mongo/UserMongoDAO.js";

/**
 * POST /api/auth/login
 */
export const login = async (
  req,
  res,
  next
) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: "error",
        message:
          "Debe ingresar correo y contraseña",
      });
    }

    const user =
      await userMongoDAO.findByEmail(
        email
      );

    /*
     * Usamos un mensaje genérico para no revelar
     * si el correo existe o no.
     */
    if (!user || !user.active) {
      return res.status(401).json({
        status: "error",
        message:
          "Correo o contraseña incorrectos",
      });
    }

    const passwordIsValid =
      await bcrypt.compare(
        password,
        user.passwordHash
      );

    if (!passwordIsValid) {
      return res.status(401).json({
        status: "error",
        message:
          "Correo o contraseña incorrectos",
      });
    }

    await new Promise(
  (
    resolve,
    reject
  ) => {

    req.session.regenerate(
      (error) => {

        if (error) {
          return reject(
            error
          );
        }

        resolve();

      }
    );

  }
);

    req.session.user = {
      id: user._id.toString(),

      fullName:
        user.fullName,

      email:
        user.email,

      role:
        user.role,

      area: 
        user.area || null,

      diocese:
        user.diocese,

      parish:
        user.parish,

      community:
        user.community,
    };

    req.session.save((error) => {
      if (error) {
        return next(error);
      }

      return res.status(200).json({
        status: "success",
        message:
          "Sesión iniciada correctamente",

        payload: req.session.user,
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 */
export const logout = async (
  req,
  res,
  next
) => {
  try {
    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }

      res.clearCookie(
        "regionalNoa.sid"
      );

      return res.status(200).json({
        status: "success",
        message:
          "Sesión cerrada correctamente",
      });
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 *
 * Permite comprobar qué usuario
 * está actualmente conectado.
 */
export const getCurrentUser = async (
  req,
  res
) => {
  if (!req.session?.user) {
    return res.status(200).json({
      status: "success",
      payload: null,
    });
  }

  return res.status(200).json({
    status: "success",
    payload: req.session.user,
  });
};