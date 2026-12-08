import mongoose from "mongoose";

import {
  registrationMongoDAO,
} from "../dao/mongo/RegistrationMongoDAO.js";

import {
  eventMongoDAO,
} from "../dao/mongo/EventMongoDAO.js";


/**
 * Calcula la edad a partir
 * de la fecha de nacimiento.
 */
const calculateAge = (
  birthDate,
  referenceDate = new Date()
) => {
  const birth =
    new Date(birthDate);

  const reference =
    new Date(referenceDate);

  let age =
    reference.getFullYear() -
    birth.getFullYear();

  const monthDifference =
    reference.getMonth() -
    birth.getMonth();

  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      reference.getDate() <
      birth.getDate()
    )
  ) {
    age--;
  }

  return age;
};


/**
 * Busca el evento activo.
 */
const getActiveEvent = async () => {
  return eventMongoDAO.getActive();
};


/**
 * GET /api/registrations
 */
export const getRegistrations =
  async (
    req,
    res,
    next
  ) => {
    try {
      const activeEvent =
        await getActiveEvent();

      if (!activeEvent) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }

      const registrations =
        await registrationMongoDAO.getAll({
          eventId:
            activeEvent._id,

          userId:
            req.session.user.id,

          role:
            req.session.user.role,
        });

      const payload =
        registrations.map(
          (registration) => ({
            ...registration,

            age:
              calculateAge(
                registration
                  .personal
                  .birthDate,

                activeEvent
                  .startDate ??
                new Date()
              ),
          })
        );

      return res
        .status(200)
        .json({
          status: "success",

          total:
            payload.length,

          payload,
        });
    } catch (error) {
      next(error);
    }
  };


/**
 * GET /api/registrations/:id
 */
export const getRegistrationById =
  async (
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
              "El ID de la inscripción no es válido",
          });
      }

      const activeEvent =
        await getActiveEvent();

      if (!activeEvent) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }

      const registration =
        await registrationMongoDAO
          .getById({
            id,

            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,
          });

      if (!registration) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "Inscripción no encontrada",
          });
      }

      const age =
        calculateAge(
          registration
            .personal
            .birthDate,

          activeEvent.startDate ??
            new Date()
        );

      return res
        .status(200)
        .json({
          status: "success",

          payload: {
            ...registration,
            age,
          },
        });
    } catch (error) {
      next(error);
    }
  };


/**
 * POST /api/registrations
 */
/* =========================================================
   CREAR INSCRIPCIÓN
   ========================================================= */

export const createRegistration = async (
  req,
  res,
  next
) => {

  try {

    /* =====================================================
       01. EVENTO ACTIVO
       ===================================================== */

    const activeEvent =
      await getActiveEvent();


    if (!activeEvent) {

      return res
        .status(404)
        .json({

          status: "error",

          message:
            "No existe un encuentro activo.",

        });

    }


    /* =====================================================
       02. PREINSCRIPCIÓN ABIERTA
       ===================================================== */

    if (
      !activeEvent.registrationOpen
    ) {

      return res
        .status(403)
        .json({

          status: "error",

          message:
            "La preinscripción se encuentra cerrada.",

        });

    }


    /* =====================================================
       03. DATOS RECIBIDOS
       ===================================================== */

    const {

      personal,

      pastoral,

      emergencyContact,

      health,

      guardian,

      serverData,

    } = req.body;


    /* =====================================================
       04. USUARIO QUE REALIZA LA CARGA
       ===================================================== */

    const currentUser =
      req.session.user;


    if (!currentUser) {

      return res
        .status(401)
        .json({

          status: "error",

          message:
            "Debe iniciar sesión.",

        });

    }


    /* =====================================================
       05. DEFINIR TIPO DE INSCRIPCIÓN
       SEGÚN EL ROL

       IMPORTANTE:
       No confiamos en registrationType enviado
       desde el navegador.

       El servidor decide qué puede cargar
       cada usuario.
       ===================================================== */

    let registrationType =
      "encuentrista";


    /* Delegado */

    if (
      currentUser.role ===
      "delegado"
    ) {

      registrationType =
        "encuentrista";

    }


    /* Responsable de Área */

    if (
      currentUser.role ===
      "responsable_area"
    ) {

      registrationType =
        "area";

    }


    /* Logística */

    if (
      currentUser.role ===
      "logistica"
    ) {

      registrationType =
        "servidor";

    }


    /* Administrador Regional */

    if (
      currentUser.role ===
      "admin"
    ) {

      registrationType =
        "encuentrista";

    }


    /* =====================================================
       06. VALIDAR ROL
       ===================================================== */

    const allowedRoles = [

      "admin",

      "delegado",

      "responsable_area",

      "logistica",

    ];


    if (
      !allowedRoles.includes(
        currentUser.role
      )
    ) {

      return res
        .status(403)
        .json({

          status: "error",

          message:
            "Este usuario no tiene permiso para realizar inscripciones.",

        });

    }


    /* =====================================================
       07. DATOS PERSONALES OBLIGATORIOS
       ===================================================== */

    if (
      !personal?.fullName ||
      !personal?.birthDate ||
      !personal?.dni ||
      !personal?.phone
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Debe completar los datos personales obligatorios.",

        });

    }


    /* =====================================================
       08. VALIDAR FECHA DE NACIMIENTO
       ===================================================== */

    const birthDate =
      new Date(
        personal.birthDate
      );


    if (
      Number.isNaN(
        birthDate.getTime()
      )
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "La fecha de nacimiento no es válida.",

        });

    }


    if (
      birthDate >
      new Date()
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "La fecha de nacimiento no puede ser futura.",

        });

    }


    /* =====================================================
       09. CALCULAR EDAD
       ===================================================== */

    const age =
      calculateAge(

        birthDate,

        activeEvent.startDate ||
        new Date()

      );


    /* =====================================================
       10. MENOR DE EDAD
       ===================================================== */

    if (
      age < 18 &&
      (
        !guardian?.fullName ||
        !guardian?.relationship ||
        !guardian?.phone
      )
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Los menores de edad deben informar un adulto responsable.",

        });

    }


    /* =====================================================
       11. DATOS PASTORALES
       ===================================================== */

    if (
      !pastoral?.diocese
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Debe indicar la diócesis de procedencia.",

        });

    }


    /* =====================================================
       12. CONTACTO DE EMERGENCIA
       ===================================================== */

    if (
      !emergencyContact?.fullName ||
      !emergencyContact?.relationship ||
      !emergencyContact?.phone
    ) {

      return res
        .status(400)
        .json({

          status: "error",

          message:
            "Debe completar el contacto de emergencia.",

        });

    }


    /* =====================================================
       13. RESPONSABLE DE ÁREA

       El área NO se toma del formulario.

       Se toma directamente del acceso
       del Responsable de Área.
       ===================================================== */

    let areaData = {};


    if (
      registrationType ===
      "area"
    ) {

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
        !allowedAreas.includes(
          currentUser.area
        )
      ) {

        return res
          .status(400)
          .json({

            status: "error",

            message:
              "El Responsable de Área no tiene un área válida asignada.",

          });

      }


      areaData = {

        area:
          currentUser.area,

      };

    }


    /* =====================================================
       14. SERVIDOR - LOGÍSTICA
       ===================================================== */

    let finalServerData = {};


    if (
      registrationType ===
      "servidor"
    ) {

      const allowedTasks = [

        "logistica",

        "general",

        "cocina",

      ];


      if (
        !allowedTasks.includes(
          serverData?.task
        )
      ) {

        return res
          .status(400)
          .json({

            status: "error",

            message:
              "Debe indicar una tarea válida para el servidor.",

          });

      }


      finalServerData = {

        task:
          serverData.task,

      };

    }


    /* =====================================================
       15. DATOS PASTORALES FINALES
       ===================================================== */

    const finalPastoral = {

      ...pastoral,


      diocese:
        pastoral.diocese ||
        currentUser.diocese ||
        "",


      parish:
        pastoral.parish ||
        currentUser.parish ||
        "",


      community:
        pastoral.community ||
        currentUser.community ||
        "",

    };


    /*
     * Si la persona es servidor,
     * la participación queda marcada
     * automáticamente como servidor.
     */

    if (
      registrationType ===
      "servidor"
    ) {

      finalPastoral
        .participationType =
        "servidor";

    }


    /*
     * Para integrantes de Área usamos
     * registrationType = "area".
     *
     * No necesitamos convertirlos
     * artificialmente en servidores
     * o encuentristas.
     */


    /* =====================================================
       16. NORMALIZAR DNI
       ===================================================== */

    const normalizedDni =
      String(
        personal.dni
      )
        .replace(
          /\D/g,
          ""
        );


    /* =====================================================
       17. CREAR INSCRIPCIÓN
       ===================================================== */

    const registration =
      await registrationMongoDAO
        .create({

          event:
            activeEvent._id,


          registrationType,


          personal: {

            ...personal,

            fullName:
              personal.fullName
                .trim(),

            dni:
              normalizedDni,

          },


          pastoral:
            finalPastoral,


          emergencyContact,


          health:
            health || {},


          guardian:
            age < 18
              ? guardian
              : {},


          /*
           * Solo existe para
           * integrantes de Área.
           */

          areaData,


          /*
           * Solo existe para
           * servidores.
           */

          serverData:
            finalServerData,


          status:
            "preinscripto",


          createdBy:
            currentUser.id,

        });


    /* =====================================================
       18. COMPLETAR DATOS RELACIONADOS
       ===================================================== */

    await registration.populate(
      [

        {

          path:
            "event",

          select:
            "name startDate endDate location",

        },

        {

          path:
            "createdBy",

          select:
            "fullName email role diocese parish community area",

        },

      ]
    );


    /* =====================================================
       19. RESPUESTA
       ===================================================== */

    return res
      .status(201)
      .json({

        status:
          "success",

        message:
          registrationType ===
            "servidor"

            ? "Servidor registrado correctamente."

            : registrationType ===
                "area"

              ? "Integrante de área registrado correctamente."

              : "Preinscripción realizada correctamente.",

        payload: {

          ...registration
            .toObject(),

          age,

        },

      });


  } catch (
    error
  ) {


    /* =====================================================
       DNI REPETIDO EN EL MISMO ENCUENTRO
       ===================================================== */

    if (
      error.code === 11000
    ) {

      return res
        .status(409)
        .json({

          status:
            "error",

          message:
            "Ya existe una inscripción con ese DNI para este encuentro.",

        });

    }


    next(error);

  }

};


/**
 * PUT /api/registrations/:id
 */
export const updateRegistration =
  async (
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
              "El ID de la inscripción no es válido",
          });
      }

      const activeEvent =
        await getActiveEvent();

      if (!activeEvent) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }

      const updateData = {
        ...req.body,
      };

      /*
       * Nunca permitimos cambiar:
       * - ID
       * - evento
       * - responsable que realizó la carga
       */
      delete updateData._id;
      delete updateData.id;
      delete updateData.event;
      delete updateData.createdBy;

      /*
       * Solo ADMIN puede modificar
       * el estado.
       */
      if (
        req.session.user.role
        !== "admin"
      ) {
        delete updateData.status;
      }

      const updated =
        await registrationMongoDAO
          .updateById({
            id,

            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,

            data:
              updateData,
          });

      if (!updated) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "Inscripción no encontrada o sin permisos para modificarla",
          });
      }

      const age =
        calculateAge(
          updated
            .personal
            .birthDate,

          activeEvent.startDate ??
            new Date()
        );

      return res
        .status(200)
        .json({
          status: "success",

          message:
            "Inscripción actualizada correctamente",

          payload: {
            ...updated,
            age,
          },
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
              "Ya existe una inscripción con ese DNI para este encuentro",
          });
      }

      next(error);
    }
  };


/**
 * DELETE /api/registrations/:id
 */
export const deleteRegistration =
  async (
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
              "El ID de la inscripción no es válido",
          });
      }

      const activeEvent =
        await getActiveEvent();

      if (!activeEvent) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }

      const deleted =
        await registrationMongoDAO
          .deleteById({
            id,

            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,
          });

      if (!deleted) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "Inscripción no encontrada o sin permisos para eliminarla",
          });
      }

      return res
        .status(200)
        .json({
          status: "success",

          message:
            "Inscripción eliminada correctamente",

          payload:
            deleted,
        });
    } catch (error) {
      next(error);
    }
  };

  /**
 * PATCH /api/registrations/:id/status
 *
 * Solo ADMIN.
 */
export const updateRegistrationStatus =
  async (
    req,
    res,
    next
  ) => {
    try {
      const { id } =
        req.params;

      const { status } =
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
              "El ID de la inscripción no es válido",
          });
      }

      const allowedStatus = [
        "preinscripto",
        "confirmado",
        "cancelado",
      ];

      if (
        !allowedStatus.includes(
          status
        )
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "El estado enviado no es válido",
          });
      }

      const activeEvent =
        await eventMongoDAO
          .getActive();

      if (!activeEvent) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }

      const updated =
        await registrationMongoDAO
          .updateStatus({
            id,

            eventId:
              activeEvent._id,

            status,
          });

      if (!updated) {
        return res
          .status(404)
          .json({
            status: "error",

            message:
              "Inscripción no encontrada",
          });
      }

      return res
        .status(200)
        .json({
          status: "success",

          message:
            "Estado actualizado correctamente",

          payload:
            updated,
        });
    } catch (error) {
      next(error);
    }
  };