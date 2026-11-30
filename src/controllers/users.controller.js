import bcrypt from "bcryptjs";

import {
  userMongoDAO,
} from "../dao/mongo/UserMongoDAO.js";

/**
 * GET /api/users
 *
 * Solo administrador.
 */
export const getUsers = async (
  req,
  res,
  next
) => {
  try {
    const users =
      await userMongoDAO.getAll();

    return res.status(200).json({
      status: "success",
      payload: users,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users
 *
 * El administrador crea responsables.
 */
export const createUser = async (
  req,
  res,
  next
) => {
  try {
    const {
      fullName,
      email,
      password,
      diocese,
      parish,
      community,
    } = req.body;

    if (
      !fullName ||
      !email ||
      !password
    ) {
      return res.status(400).json({
        status: "error",

        message:
          "Nombre, correo y contraseña son obligatorios",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        status: "error",

        message:
          "La contraseña debe tener al menos 8 caracteres",
      });
    }

    const existingUser =
      await userMongoDAO.findByEmail(
        email
      );

    if (existingUser) {
      return res.status(409).json({
        status: "error",

        message:
          "Ya existe un usuario con ese correo electrónico",
      });
    }

    const passwordHash =
      await bcrypt.hash(
        password,
        12
      );

    const newUser =
      await userMongoDAO.create({
        fullName,

        email:
          email.toLowerCase().trim(),

        passwordHash,

        role: "responsable",

        diocese:
          diocese ?? "",

        parish:
          parish ?? "",

        community:
          community ?? "",

        active: true,
      });

    return res.status(201).json({
      status: "success",

      message:
        "Responsable creado correctamente",

      payload: {
        _id:
          newUser._id,

        fullName:
          newUser.fullName,

        email:
          newUser.email,

        role:
          newUser.role,

        diocese:
          newUser.diocese,

        parish:
          newUser.parish,

        community:
          newUser.community,

        active:
          newUser.active,
      },
    });
  } catch (error) {
    next(error);
  }
};