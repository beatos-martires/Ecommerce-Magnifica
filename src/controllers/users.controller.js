import bcrypt from "bcryptjs";

import mongoose
  from "mongoose";

import {
  userMongoDAO,
} from "../dao/mongo/UserMongoDAO.js";

/**
 * PUT /api/users/:id
 *
 * Solo ADMIN.
 */
export const updateUser = async (
  req,
  res,
  next
) => {
  try {

    const { id } =
      req.params;


    if (
      !mongoose
        .isValidObjectId(id)
    ) {
      return res
        .status(400)
        .json({
          status: "error",

          message:
            "El ID del usuario no es válido",
        });
    }


    const user =
      await userMongoDAO
        .findById(id);


    if (
      !user ||
      user.role !==
      "responsable"
    ) {
      return res
        .status(404)
        .json({
          status: "error",

          message:
            "Responsable no encontrado",
        });
    }


    const {
      fullName,
      email,
      diocese,
      parish,
      community,
    } = req.body;


    if (
      !fullName ||
      !email
    ) {
      return res
        .status(400)
        .json({
          status: "error",

          message:
            "Nombre y correo son obligatorios",
        });
    }


    const updated =
      await userMongoDAO
        .updateById(
          id,
          {
            fullName,

            email:
              email
                .toLowerCase()
                .trim(),

            diocese:
              diocese ?? "",

            parish:
              parish ?? "",

            community:
              community ?? "",
          }
        );


    return res
      .status(200)
      .json({
        status:
          "success",

        message:
          "Responsable actualizado correctamente",

        payload:
          updated,
      });

  } catch (error) {

    if (
      error.code === 11000
    ) {
      return res
        .status(409)
        .json({
          status: "error",

          message:
            "Ya existe un usuario con ese correo electrónico",
        });
    }

    next(error);
  }
};

/**
 * PATCH /api/users/:id/active
 */
export const updateUserActive =
  async (
    req,
    res,
    next
  ) => {

    try {

      const { id } =
        req.params;

      const { active } =
        req.body;


      if (
        !mongoose
          .isValidObjectId(id)
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "El ID del usuario no es válido",
          });
      }


      if (
        typeof active
        !== "boolean"
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "El valor active debe ser true o false",
          });
      }


      const user =
        await userMongoDAO
          .findById(id);


      if (
        !user ||
        user.role !==
        "responsable"
      ) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "Responsable no encontrado",
          });
      }


      const updated =
        await userMongoDAO
          .setActive(
            id,
            active
          );


      return res
        .status(200)
        .json({
          status:
            "success",

          message:
            active
              ? "Responsable activado correctamente"
              : "Responsable desactivado correctamente",

          payload:
            updated,
        });

    } catch (error) {

      next(error);

    }
  };

  /**
 * PATCH /api/users/:id/password
 */
export const resetUserPassword =
  async (
    req,
    res,
    next
  ) => {

    try {

      const { id } =
        req.params;

      const { password } =
        req.body;


      if (
        !mongoose
          .isValidObjectId(id)
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "El ID del usuario no es válido",
          });
      }


      if (
        !password ||
        password.length < 8
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "La contraseña debe tener al menos 8 caracteres",
          });
      }


      const user =
        await userMongoDAO
          .findById(id);


      if (
        !user ||
        user.role !==
        "responsable"
      ) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "Responsable no encontrado",
          });
      }


      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );


      await userMongoDAO
        .updatePassword(
          id,
          passwordHash
        );


      return res
        .status(200)
        .json({
          status:
            "success",

          message:
            "Contraseña actualizada correctamente",
        });

    } catch (error) {

      next(error);

    }
  };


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