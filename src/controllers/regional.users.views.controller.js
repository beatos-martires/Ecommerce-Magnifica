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

/**
 * =========================================================
 * LISTADO DE ACCESOS
 * =========================================================
 */

export const renderUsers =
  async (
    req,
    res,
    next
  ) => {

    try {

      /* =====================================================
         1. OBTENER TODOS LOS USUARIOS
         ===================================================== */

      const allUsers =
        await userMongoDAO
          .getAll();


      /* =====================================================
         2. MOSTRAR SOLO ACCESOS OPERATIVOS

         No mostramos al Administrador Regional
         dentro de este listado.
         ===================================================== */

      const users =
        allUsers.filter(
          (user) =>
            [
              "delegado",
              "responsable_area",
              "logistica",
            ].includes(
              user.role
            )
        );


      /* =====================================================
         3. EVENTO ACTIVO
         ===================================================== */

      const activeEvent =
        await eventMongoDAO
          .getActive();


      /* =====================================================
         4. NOMBRES AMIGABLES DE LOS ROLES
         ===================================================== */

      const roleLabels = {

        delegado:
          "Delegado",

        responsable_area:
          "Responsable de Área",

        logistica:
          "Logística",

      };


      /* =====================================================
         5. NOMBRES AMIGABLES DE LAS ÁREAS
         ===================================================== */

      const areaLabels = {

        animacion:
          "Animación",

        comunicacion:
          "Comunicación",

        espiritualidad:
          "Espiritualidad",

        formacion:
          "Formación",

        tesoreria:
          "Tesorería",

        secretaria:
          "Secretaría",

        equipo_erj:
          "Equipo ERJ",

      };


      /* =====================================================
         6. PREPARAR USUARIOS PARA LA VISTA
         ===================================================== */

      const responsables =
        await Promise.all(

          users.map(

            async (
              user
            ) => {

              /* =============================================
                 ESTADÍSTICAS
                 ============================================= */

              let summary = {

                total:
                  0,

                confirmed:
                  0,

                preRegistered:
                  0,

                cancelled:
                  0,

              };


              if (
                activeEvent
              ) {

                summary =
                  await registrationMongoDAO
                    .getResponsibleSummary({

                      eventId:
                        activeEvent._id,

                      userId:
                        user._id,

                    });

              }


              /* =============================================
                 NOMBRE DEL ROL
                 ============================================= */

              const roleLabel =
                roleLabels[
                  user.role
                ] ||
                user.role;


              /* =============================================
                 NOMBRE DEL ÁREA
                 ============================================= */

              const areaLabel =
                areaLabels[
                  user.area
                ] ||
                "";


              /* =============================================
                 DATOS QUE RECIBE HANDLEBARS
                 ============================================= */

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


                /* NUEVOS */

                role:
                  user.role,

                roleLabel,

                area:
                  user.area || "",

                areaLabel,


                /* IDENTIFICAR TIPO DE ACCESO */

                isDelegado:
                  user.role ===
                  "delegado",

                isResponsableArea:
                  user.role ===
                  "responsable_area",

                isLogistica:
                  user.role ===
                  "logistica",


                /* ESTADO DEL ACCESO */

                active:
                  user.active,

                inactive:
                  !user.active,


                /* ESTADÍSTICAS */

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


      /* =====================================================
         7. RENDERIZAR
         ===================================================== */

      return res.render(
        "regional/users",
        {

          layout:
            "regional",

          title:
            "Accesos",

          script:
            "/js/regional-users.js",

          responsables,

          hasUsers:
            responsables.length > 0,

        }
      );


    } catch (
      error
    ) {

      next(
        error
      );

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
          "Nuevo acceso",

        script:
          "/js/regional-user-form.js",

        formTitle:
          "Crear nuevo acceso",

        formDescription:
          "Cree las credenciales y defina el tipo de acceso al sistema.",

        mode:
          "create",

        submitText:
          "Crear acceso",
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
          .status(404)
            .render(
             "regional/error",
            {

                layout:
                 "regional",

                title:
                  "Acceso no encontrado",

                message:
                 "El acceso solicitado no existe.",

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
            "Editar acceso",

          script:
            "/js/regional-user-form.js",

          formTitle:
            "Editar acceso",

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