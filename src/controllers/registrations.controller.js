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
export const createRegistration =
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

      if (
        !activeEvent
          .registrationOpen
      ) {
        return res
          .status(403)
          .json({
            status: "error",

            message:
              "La preinscripción está cerrada",
          });
      }

      const {
        personal,
        pastoral,
        emergencyContact,
        health,
        guardian,
      } = req.body;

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
              "Faltan datos personales obligatorios",
          });
      }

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
              "La fecha de nacimiento no es válida",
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
              "La fecha de nacimiento no puede ser futura",
          });
      }

      const age =
        calculateAge(
          birthDate,

          activeEvent.startDate ??
            new Date()
        );

      if (age < 0) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "La fecha de nacimiento no es válida",
          });
      }

      /*
       * Para menores de edad exigimos
       * un adulto responsable.
       */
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
              "Los menores de edad deben informar un adulto responsable",
          });
      }

      if (
        !pastoral
          ?.participationType
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "Debe indicar cómo participa",
          });
      }

      if (
        !emergencyContact
          ?.fullName ||
        !emergencyContact
          ?.relationship ||
        !emergencyContact
          ?.phone
      ) {
        return res
          .status(400)
          .json({
            status: "error",

            message:
              "El contacto de emergencia es obligatorio",
          });
      }

      /*
       * Si el responsable tiene
       * diócesis/parroquia/comunidad,
       * sirven como valores predeterminados.
       */
      const finalPastoral = {
        ...pastoral,

        diocese:
          pastoral?.diocese ||
          req.session.user
            .diocese,

        parish:
          pastoral?.parish ||
          req.session.user
            .parish,

        community:
          pastoral?.community ||
          req.session.user
            .community ||
          "",
      };

      const registration =
        await registrationMongoDAO
          .create({
            event:
              activeEvent._id,

            personal: {
              ...personal,

              dni:
                String(
                  personal.dni
                )
                  .replace(
                    /\D/g,
                    ""
                  ),
            },

            pastoral:
              finalPastoral,

            emergencyContact,

            health:
              health ?? {},

            guardian:
              guardian ?? {},

            status:
              "preinscripto",

            /*
             * Este dato NO viene del usuario.
             * Lo toma de la sesión.
             */
            createdBy:
              req.session.user.id,
          });

      await registration.populate(
        [
          {
            path: "event",

            select:
              "name startDate endDate location",
          },

          {
            path: "createdBy",

            select:
              "fullName email role diocese parish community",
          },
        ]
      );

      return res
        .status(201)
        .json({
          status: "success",

          message:
            "Preinscripción realizada correctamente",

          payload: {
            ...registration.toObject(),
            age,
          },
        });
    } catch (error) {
      /*
       * DNI repetido en el mismo evento.
       */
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