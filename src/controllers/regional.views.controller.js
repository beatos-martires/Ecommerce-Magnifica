import mongoose
  from "mongoose";

import {
  registrationMongoDAO,
} from "../dao/mongo/RegistrationMongoDAO.js";

import {
  eventMongoDAO,
} from "../dao/mongo/EventMongoDAO.js";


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


const formatDate = (
  date
) => {
  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat(
    "es-AR"
  ).format(
    new Date(date)
  );
};


/**
 * LOGIN
 */
export const renderLogin = (
  req,
  res
) => {
  return res.render(
    "regional/login",
    {
      layout:
        "regional",

      title:
        "Ingresar",

      script:
        "/js/regional-login.js",
    }
  );
};


/**
 * DASHBOARD
 */
export const renderDashboard =
  async (
    req,
    res,
    next
  ) => {
    try {
      const activeEvent =
        await eventMongoDAO
          .getActive();

      if (!activeEvent) {
        return res
          .status(404)
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "Evento no disponible",

              currentUser:
                req.session.user,

              message:
                "No existe un evento activo.",
            }
          );
      }


      /*
       * Filtros recibidos desde la URL.
       */
      const search =
        typeof req.query.search
          === "string"
          ? req.query.search.trim()
          : "";

      const status =
        typeof req.query.status
          === "string"
          ? req.query.status
          : "";

      const participationType =
        typeof req.query.participationType
          === "string"
          ? req.query.participationType
          : "";

      const diocese =
        typeof req.query.diocese
          === "string"
          ? req.query.diocese.trim()
          : "";

      const registrationType =
        typeof req.query.registrationType
          === "string"
          ? req.query.registrationType
          : "";


      const area =
        typeof req.query.area
          === "string"
          ? req.query.area
          : "";


      const serverTask =
        typeof req.query.serverTask
          === "string"
          ? req.query.serverTask
          : "";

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


const serverTaskLabels = {

  logistica:
    "Logística",

  general:
    "General",

  cocina:
    "Cocina",

};
      
          /*
       * Primero obtenemos TODAS las
       * inscripciones que puede ver
       * este usuario.
       *
       * Esto sirve para estadísticas.
       */
      const allRegistrations =
        await registrationMongoDAO
          .getAll({
            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,

            search,

            status,

            participationType,

            diocese,

            registrationType,

            area,

            serverTask,
          });


      /*
       * Después obtenemos solamente
       * las que coinciden con filtros.
       */
      const registrations =
        await registrationMongoDAO
          .getAll({
            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,

            search,
            status,
            participationType,
            diocese,
          });

          let adminStats =
  null;


if (
  req.session.user.role ===
  "admin"
) {

  adminStats =
    await registrationMongoDAO
      .getAdminStats(
        activeEvent._id
      );

}

      /*
       * Diócesis disponibles para
       * el selector.
       */
      const dioceses =
        [
          ...new Set(
            allRegistrations
              .map(
                (item) =>
                  item
                    .pastoral
                    .diocese
              )
              .filter(Boolean)
          ),
        ]
          .sort()
          .map(
            (name) => ({
              name,

              selected:
                name
                  .toLowerCase()
                  ===
                diocese
                  .toLowerCase(),
            })
          );


      /*
       * Formateamos las filas.
       */
      const formatted =
        registrations.map(
          (registration) => ({
            id:
              registration
                ._id
                .toString(),

            fullName:
              registration
                .personal
                .fullName,

            dni:
              registration
                .personal
                .dni,

            age:
              calculateAge(
                registration
                  .personal
                  .birthDate,

                activeEvent
                  .startDate ??
                new Date()
              ),

            participationType:
              registration
                .pastoral
                .participationType,

            diocese:
              registration
                .pastoral
                .diocese,

            parish:
              registration
                .pastoral
                .parish,

            status:
              registration
                .status,

            statusClass:
              `status-${registration.status}`,

            isPreRegistered:
              registration
                .status ===
              "preinscripto",

            isConfirmed:
              registration
                .status ===
              "confirmado",

            isCancelled:
              registration
                .status ===
              "cancelado",

            createdByName:
              registration
                .createdBy
                ?.fullName ??
              "",

            createdAt:
              formatDate(
                registration
                  .createdAt
              ),
          })
        );


      /*
       * ESTADÍSTICAS GENERALES.
       */
      const total =
        allRegistrations.length;


      const confirmed =
        allRegistrations
          .filter(
            (item) =>
              item.status ===
              "confirmado"
          )
          .length;


      const preRegistered =
        allRegistrations
          .filter(
            (item) =>
              item.status ===
              "preinscripto"
          )
          .length;


      const cancelled =
        allRegistrations
          .filter(
            (item) =>
              item.status ===
              "cancelado"
          )
          .length;


      const encuentristas =
        allRegistrations
          .filter(
            (item) =>
              item
                .pastoral
                .participationType
              ===
              "encuentrista"
          )
          .length;


      const servidores =
        allRegistrations
          .filter(
            (item) =>
              item
                .pastoral
                .participationType
              ===
              "servidor"
          )
          .length;


      const sacerdotes =
        allRegistrations
          .filter(
            (item) =>
              item
                .pastoral
                .participationType
              ===
              "sacerdote"
          )
          .length;


      const consagrados =
        allRegistrations
          .filter(
            (item) =>
              item
                .pastoral
                .participationType
              ===
              "consagrado"
          )
          .length;


      /*
       * Estadísticas de alimentación.
       *
       * Como actualmente dieta especial
       * es texto libre, buscamos palabras.
       */
      const celiacs =
        allRegistrations
          .filter(
            (item) =>
              /celiac/i.test(
                item
                  .health
                  ?.specialDiet ??
                ""
              )
          )
          .length;


      const vegetarians =
        allRegistrations
          .filter(
            (item) =>
              /vegetar/i.test(
                item
                  .health
                  ?.specialDiet ??
                ""
              )
          )
          .length;


      /*
       * Personas que informaron
       * algún dato de salud.
       */
      const healthCases =
        allRegistrations
          .filter(
            (item) => {

              const health =
                item.health ?? {};

              return Boolean(
                health.conditions ||
                health.allergies ||
                health
                  .accessibilityNeeds ||
                health.medication
              );

            }
          )
          .length;


      return res.render(
        "regional/dashboard",
        {
          layout:
            "regional",

          title:
            "Panel de inscripciones",

          script:
            "/js/regional-dashboard.js",

          currentUser:
            req.session.user,

          event:
            activeEvent,

          registrations:
            formatted,

          hasRegistrations:
            formatted.length > 0,

          total,

          filteredTotal:
            formatted.length,

          confirmed,

          preRegistered,

          cancelled,

          encuentristas,

          servidores,

          sacerdotes,

          consagrados,

          celiacs,

          vegetarians,

          healthCases,

          dioceses,

          searchValue:
            search,

          filterStatus:
            status,

          filterParticipation:
            participationType,

          isStatusPre:
            status ===
            "preinscripto",

          isStatusConfirmed:
            status ===
            "confirmado",

          isStatusCancelled:
            status ===
            "cancelado",

          isParticipationEncuentrista:
            participationType ===
            "encuentrista",

          isParticipationServidor:
            participationType ===
            "servidor",

          isParticipationSacerdote:
            participationType ===
            "sacerdote",

          isParticipationConsagrado:
            participationType ===
            "consagrado",

          registrationType:
  registration
    .registrationType ||
  "encuentrista",


isTypeEncuentrista:
  !registration
    .registrationType ||
  registration
    .registrationType ===
    "encuentrista",


isTypeArea:
  registration
    .registrationType ===
    "area",


isTypeServidor:
  registration
    .registrationType ===
    "servidor",


areaLabel:
  areaLabels[
    registration
      .areaData
      ?.area
  ] || "",


serverTaskLabel:
  serverTaskLabels[
    registration
      .serverData
      ?.task
  ] || "",



          isAdmin:
            req.session.user
              .role ===
            "admin",

          adminStats,

          registrationType,

area,

serverTask,


isRegistrationEncuentrista:
  registrationType ===
  "encuentrista",

isRegistrationArea:
  registrationType ===
  "area",

isRegistrationServidor:
  registrationType ===
  "servidor",


isAreaAnimacion:
  area ===
  "animacion",

isAreaComunicacion:
  area ===
  "comunicacion",

isAreaEspiritualidad:
  area ===
  "espiritualidad",

isAreaFormacion:
  area ===
  "formacion",

isAreaTesoreria:
  area ===
  "tesoreria",

isAreaSecretaria:
  area ===
  "secretaria",

isAreaEquipoErj:
  area ===
  "equipo_erj",


isServerLogistica:
  serverTask ===
  "logistica",

isServerGeneral:
  serverTask ===
  "general",

isServerCocina:
  serverTask ===
  "cocina",

        }
      );
    } catch (error) {
      next(error);
    }
  };


/**
 * NUEVA PREINSCRIPCIÓN
 */
export const renderNewRegistration =
  async (
    req,
    res,
    next
  ) => {
    try {
      const activeEvent =
        await eventMongoDAO
          .getActive();

      if (!activeEvent) {
        return res
          .status(404)
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "Evento no disponible",

              currentUser:
                req.session.user,

              message:
                "No existe un evento activo.",
            }
          );
      }


      return res.render(
        "regional/registration-form",
        {
          layout:
            "regional",

          title:
            "Nueva preinscripción",

          script:
            "/js/registration-form.js",

          currentUser:
            req.session.user,

          event:
            activeEvent,

          formTitle:
            "Nueva preinscripción",

          formDescription:
            "Complete los datos del participante.",

          submitText:
            "Guardar preinscripción",

          mode:
            "create",

          defaultDiocese:
            req.session
              .user
              .diocese,

          defaultParish:
            req.session
              .user
              .parish,

          defaultCommunity:
            req.session
              .user
              .community,
        }
      );
    } catch (error) {
      next(error);
    }
  };


/**
 * EDITAR PREINSCRIPCIÓN
 */
export const renderEditRegistration =
  async (
    req,
    res,
    next
  ) => {
    try {
      const {
        id,
      } = req.params;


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

              currentUser:
                req.session.user,

              message:
                "El identificador no es válido.",
            }
          );
      }


      const activeEvent =
        await eventMongoDAO
          .getActive();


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
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "Inscripción no encontrada",

              currentUser:
                req.session.user,

              message:
                "La inscripción no existe o no tiene permiso para verla.",
            }
          );
      }


      const birthDate =
        registration
          .personal
          .birthDate
          .toISOString()
          .slice(0, 10);


      const age =
        calculateAge(
          birthDate,

          activeEvent
            .startDate ??
          new Date()
        );


      return res.render(
        "regional/registration-form",
        {
          layout:
            "regional",

          title:
            "Editar preinscripción",

          script:
            "/js/registration-form.js",

          currentUser:
            req.session.user,

          event:
            activeEvent,

          formTitle:
            "Editar preinscripción",

          formDescription:
            registration
              .personal
              .fullName,

          submitText:
            "Guardar cambios",

          mode:
            "edit",

          registrationId:
            id,

          registration,

          birthDate,

          isMinor:
            age < 18,

          isEncuentrista:
            registration
              .pastoral
              .participationType ===
            "encuentrista",

          isServidor:
            registration
              .pastoral
              .participationType ===
            "servidor",

          isSacerdote:
            registration
              .pastoral
              .participationType ===
            "sacerdote",

          isConsagrado:
            registration
              .pastoral
              .participationType ===
            "consagrado",
        }
      );
    } catch (error) {
      next(error);
    }
  };

  /**
 * FICHA INDIVIDUAL
 */
export const renderRegistrationDetail =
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
                "El identificador de la inscripción no es válido.",
            }
          );
      }


      const activeEvent =
        await eventMongoDAO
          .getActive();


      if (!activeEvent) {

        return res
          .status(404)
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "Evento no disponible",

              message:
                "No existe un evento activo.",
            }
          );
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


      /*
       * Acá vuelve a funcionar nuestra
       * regla de seguridad:
       *
       * ADMIN → cualquiera.
       * RESPONSABLE → solamente propias.
       */
      if (!registration) {

        return res
          .status(404)
          .render(
            "regional/error",
            {
              layout:
                "regional",

              title:
                "Inscripción no encontrada",

              message:
                "La inscripción no existe o no tiene permiso para verla.",
            }
          );
      }


      const age =
        calculateAge(

          registration
            .personal
            .birthDate,

          activeEvent.startDate ??
            new Date()
        );


      const birthDate =
        formatDate(
          registration
            .personal
            .birthDate
        );


      const createdAt =
        formatDate(
          registration
            .createdAt
        );


      return res.render(
        "regional/registration-detail",
        {
          layout:
            "regional",

          title:
            registration
              .personal
              .fullName,

          registration,

          age,

          birthDate,

          createdAt,

          isMinor:
            age < 18,

          statusClass:
            `status-${registration.status}`,
        }
      );


    } catch (error) {

      next(error);

    }

  };