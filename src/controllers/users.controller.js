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

    /* =====================================================
       1. OBTENER ID DEL USUARIO
       ===================================================== */

    const {
      id
    } = req.params;


    /* =====================================================
       2. RECIBIR DATOS DEL FORMULARIO
       ===================================================== */

    const {
      fullName,
      email,
      role,
      area,
      diocese,
      parish,
      community,
    } = req.body;


    /* =====================================================
       3. VALIDAR CAMPOS OBLIGATORIOS
       ===================================================== */

    if (
      !fullName ||
      !email ||
      !role
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Nombre, correo electrónico y tipo de acceso son obligatorios.",

        });

    }


    /* =====================================================
       4. ROLES PERMITIDOS
       ===================================================== */

    const allowedRoles = [

      "delegado",

      "responsable_area",

      "logistica",

    ];


    if (
      !allowedRoles.includes(
        role
      )
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "El tipo de acceso seleccionado no es válido.",

        });

    }


    /* =====================================================
       5. ÁREAS PERMITIDAS
       ===================================================== */

    const allowedAreas = [

      "animacion",

      "comunicacion",

      "espiritualidad",

      "formacion",

      "tesoreria",

      "secretaria",

      "equipo_erj",

    ];


    /* =====================================================
       6. VALIDAR RESPONSABLE DE ÁREA
       ===================================================== */

    if (
      role === "responsable_area" &&
      !allowedAreas.includes(
        area
      )
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Debe seleccionar el área que tendrá a cargo.",

        });

    }


    /* =====================================================
       7. NORMALIZAR EMAIL
       ===================================================== */

    const normalizedEmail =
      email
        .trim()
        .toLowerCase();


    /* =====================================================
       8. COMPROBAR QUE EL USUARIO EXISTE
       ===================================================== */

    const currentUser =
      await userMongoDAO
        .findById(
          id
        );


    if (
      !currentUser
    ) {

      return res
        .status(404)
        .json({

          status: "error",

          message:
            "El acceso que intenta editar no existe.",

        });

    }


    /* =====================================================
       9. COMPROBAR EMAIL DUPLICADO
       ===================================================== */

    const existingUser =
      await userMongoDAO
        .findByEmail(
          normalizedEmail
        );


    if (
      existingUser &&
      String(
        existingUser._id
      ) !== String(
        id
      )
    ) {

      return res
        .status(409)
        .json({

          status: "error",

          message:
            "Ya existe otro acceso con ese correo electrónico.",

        });

    }


    /* =====================================================
       10. PREPARAR DATOS ACTUALIZADOS
       ===================================================== */

    const updateData = {

      fullName:
        fullName.trim(),

      email:
        normalizedEmail,

      role,

      /*
       * El campo área solamente
       * corresponde al Responsable de Área.
       */

      area:
        role === "responsable_area"
          ? area
          : null,

      diocese:
        diocese?.trim() ||
        "",

      parish:
        parish?.trim() ||
        "",

      community:
        community?.trim() ||
        "",

    };


    /* =====================================================
       11. ACTUALIZAR USUARIO
       ===================================================== */

    const updatedUser =
      await userMongoDAO
        .updateById(
          id,
          updateData
        );


    /* =====================================================
       12. RESPONDER
       ===================================================== */

    return res
      .status(200)
      .json({

        status: "success",

        message:
          "Acceso actualizado correctamente.",

        payload:
          updatedUser,

      });


  } catch (
    error
  ) {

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

    /* =====================================================
       1. RECIBIR DATOS
       ===================================================== */

    const {
      fullName,
      email,
      password,
      role,
      area,
      diocese,
      parish,
      community,
    } = req.body;


    /* =====================================================
       2. VALIDAR DATOS BÁSICOS
       ===================================================== */

    if (
      !fullName ||
      !email ||
      !password ||
      !role
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Nombre, correo, contraseña y tipo de acceso son obligatorios.",

        });

    }


    /* =====================================================
       3. VALIDAR CONTRASEÑA
       ===================================================== */

    if (
      password.length < 8
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "La contraseña debe contener al menos 8 caracteres.",

        });

    }


    /* =====================================================
       4. VALIDAR ROLES PERMITIDOS
       ===================================================== */

    const allowedRoles = [

      "delegado",

      "responsable_area",

      "logistica",

    ];


    if (
      !allowedRoles.includes(
        role
      )
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "El tipo de acceso seleccionado no es válido.",

        });

    }


    /* =====================================================
       5. VALIDAR ÁREA
       ===================================================== */

    const allowedAreas = [

      "animacion",

      "comunicacion",

      "espiritualidad",

      "formacion",

      "tesoreria",

      "secretaria",

      "equipo_erj",

    ];


    if (
      role ===
        "responsable_area" &&
      !allowedAreas.includes(
        area
      )
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Debe seleccionar un área válida.",

        });

    }


    /* =====================================================
       6. COMPROBAR EMAIL REPETIDO
       ===================================================== */

    const normalizedEmail =
      email
        .trim()
        .toLowerCase();


    const existingUser =
      await userMongoDAO
        .findByEmail(
          normalizedEmail
        );


    if (
      existingUser
    ) {

      return res
        .status(409)
        .json({

          status: "error",

          message:
            "Ya existe un acceso con ese correo electrónico.",

        });

    }


    /* =====================================================
       7. ENCRIPTAR CONTRASEÑA
       ===================================================== */

    const passwordHash =
      await bcrypt.hash(
        password,
        10
      );


    /* =====================================================
       8. CREAR USUARIO
       ===================================================== */

    const user =
      await userMongoDAO
        .create({

          fullName:
            fullName.trim(),

          email:
            normalizedEmail,

          passwordHash,

          role,

          /*
           * El área solamente
           * corresponde al rol
           * responsable_area.
           */

          area:
            role ===
              "responsable_area"

              ? area

              : null,

          diocese:
            diocese?.trim() ||
            "",

          parish:
            parish?.trim() ||
            "",

          community:
            community?.trim() ||
            "",

          active:
            true,

        });


    /* =====================================================
       9. RESPUESTA
       ===================================================== */

    return res
      .status(201)
      .json({

        status:
          "success",

        message:
          "Acceso creado correctamente.",

        payload:
          user,

      });


  } catch (
    error
  ) {

    next(error);

  }

};