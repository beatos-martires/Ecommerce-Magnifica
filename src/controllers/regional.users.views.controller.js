import mongoose
  from "mongoose";

import {
  userMongoDAO,
} from "../dao/mongo/UserMongoDAO.js";

import {
  registrationMongoDAO,
} from "../dao/mongo/RegistrationMongoDAO.js";

import {
  eventMongoDAO,
} from "../dao/mongo/EventMongoDAO.js";


/**
 * LISTADO DE RESPONSABLES
 */
export const renderUsers =
  async (
    req,
    res,
    next
  ) => {

    try {

      const users =
        await userMongoDAO
          .getAll({
            role:
              "responsable",
          });


      const activeEvent =
        await eventMongoDAO
          .getActive();


      const responsables =
        await Promise.all(

          users.map(
            async (user) => {

              let summary = {
                total: 0,
                confirmed: 0,
                preRegistered: 0,
                cancelled: 0,
              };


              if (activeEvent) {

                summary =
                  await registrationMongoDAO
                    .getResponsibleSummary({
                      eventId:
                        activeEvent._id,

                      userId:
                        user._id,
                    });

              }


              return {
                id:
                  user._id
                    .toString(),

                fullName:
                  user.fullName,

                email:
                  user.email,

                diocese:
                  user.diocese,

                parish:
                  user.parish,

                community:
                  user.community,

                active:
                  user.active,

                inactive:
                  !user.active,

                total:
                  summary.total,

                confirmed:
                  summary.confirmed,

                preRegistered:
                  summary.preRegistered,

                cancelled:
                  summary.cancelled,
              };

            }
          )

        );


      return res.render(
        "regional/users",
        {
          layout:
            "regional",

          title:
            "Responsables",

          script:
            "/js/regional-users.js",

          responsables,

          hasUsers:
            responsables.length > 0,
        }
      );

    } catch (error) {

      next(error);

    }
  };


/**
 * NUEVO RESPONSABLE
 */
export const renderNewUser =
  (
    req,
    res
  ) => {

    return res.render(
      "regional/user-form",
      {
        layout:
          "regional",

        title:
          "Nuevo responsable",

        script:
          "/js/regional-user-form.js",

        formTitle:
          "Nuevo responsable",

        formDescription:
          "Cree las credenciales para el encargado de un grupo.",

        mode:
          "create",

        submitText:
          "Crear responsable",
      }
    );
  };


/**
 * EDITAR RESPONSABLE
 */
export const renderEditUser =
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
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "ID no válido",

              message:
                "El identificador del responsable no es válido.",
            }
          );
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
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "Responsable no encontrado",

              message:
                "El responsable solicitado no existe.",
            }
          );
      }


      return res.render(
        "regional/user-form",
        {
          layout:
            "regional",

          title:
            "Editar responsable",

          script:
            "/js/regional-user-form.js",

          formTitle:
            "Editar responsable",

          formDescription:
            user.fullName,

          mode:
            "edit",

          submitText:
            "Guardar cambios",

          userId:
            user._id
              .toString(),

          user,
        }
      );

    } catch (error) {

      next(error);

    }
  };