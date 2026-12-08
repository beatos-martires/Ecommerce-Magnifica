import {
  RegistrationModel,
} from "../../models/registration.model.js";

class RegistrationMongoDAO {
  /**
   * Obtener inscripciones.
   *
   * ADMIN:
   * ve todas.
   *
   * RESPONSABLE:
   * ve solamente las que creó.
   */

    async getAll({
  eventId,
  userId,
  role,
  search,
  status,
  participationType,
  diocese,

  // NUEVOS FILTROS
  registrationType,
  area,
  serverTask,
} = {}) {

  /* =====================================================
     1. FILTRO BASE
     ===================================================== */

  const filter = {};


  if (eventId) {
    filter.event = eventId;
  }


  /* =====================================================
     2. PERMISOS

     El administrador ve todo.
     Los demás usuarios solamente ven
     las personas cargadas por ellos.
     ===================================================== */

  if (
    role !== "admin" &&
    userId
  ) {

    filter.createdBy =
      userId;

  }


  /* =====================================================
     3. BÚSQUEDA POR NOMBRE O DNI
     ===================================================== */

  if (search) {

    const cleanSearch =
      search.trim();


    filter.$or = [

      {
        "personal.fullName": {
          $regex:
            cleanSearch,

          $options:
            "i",
        },
      },

      {
        "personal.dni": {
          $regex:
            cleanSearch,

          $options:
            "i",
        },
      },

    ];

  }


  /* =====================================================
     4. ESTADO
     ===================================================== */

  if (
    status &&
    [
      "preinscripto",
      "confirmado",
      "cancelado",
    ].includes(status)
  ) {

    filter.status =
      status;

  }


  /* =====================================================
     5. TIPO DE PARTICIPACIÓN PASTORAL
     ===================================================== */

  if (
    participationType
  ) {

    filter[
      "pastoral.participationType"
    ] =
      participationType;

  }


  /* =====================================================
     6. DIÓCESIS
     ===================================================== */

  if (
    diocese
  ) {

    filter[
      "pastoral.diocese"
    ] = {

      $regex:
        `^${diocese.trim()}$`,

      $options:
        "i",

    };

  }


  /* =====================================================
     7. NUEVO:
     TIPO DE REGISTRO
     ===================================================== */

  if (
    registrationType &&
    [
      "encuentrista",
      "area",
      "servidor",
    ].includes(
      registrationType
    )
  ) {

    filter.registrationType =
      registrationType;

  }


  /* =====================================================
     8. NUEVO:
     ÁREA
     ===================================================== */

  if (
    area &&
    [
      "animacion",
      "comunicacion",
      "espiritualidad",
      "formacion",
      "tesoreria",
      "secretaria",
      "equipo_erj",
    ].includes(area)
  ) {

    filter[
      "areaData.area"
    ] =
      area;

  }


  /* =====================================================
     9. NUEVO:
     TAREA DEL SERVIDOR
     ===================================================== */

  if (
    serverTask &&
    [
      "logistica",
      "general",
      "cocina",
    ].includes(
      serverTask
    )
  ) {

    filter[
      "serverData.task"
    ] =
      serverTask;

  }


  /* =====================================================
     10. CONSULTA
     ===================================================== */

  return RegistrationModel
    .find(
      filter
    )

    .populate(
      "event",
      "name startDate endDate location"
    )

    .populate(
      "createdBy",
      "fullName email role diocese parish community area"
    )

    .sort({
      "personal.fullName": 1,
    });

}

  /* =========================================================
   ESTADÍSTICAS GENERALES DEL ENCUENTRO
   ========================================================= */

async getAdminStats(
  eventId
) {

  /* =====================================================
     1. FILTRO DEL ENCUENTRO
     ===================================================== */

  const baseFilter = {
    event: eventId,
  };


  /* =====================================================
     2. TOTAL GENERAL
     ===================================================== */

  const total =
    await RegistrationModel
      .countDocuments(
        baseFilter
      );


  /* =====================================================
     3. POR TIPO DE REGISTRO
     ===================================================== */

  const encuentristas =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "encuentrista",

      });


  const integrantesArea =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

      });


  const servidores =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "servidor",

      });


  /* =====================================================
     4. POR ESTADO
     ===================================================== */

  const preinscriptos =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        status:
          "preinscripto",

      });


  const confirmados =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        status:
          "confirmado",

      });


  const cancelados =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        status:
          "cancelado",

      });


  /* =====================================================
     5. ÁREAS
     ===================================================== */

  const animacion =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "animacion",

      });


  const comunicacion =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "comunicacion",

      });


  const espiritualidad =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "espiritualidad",

      });


  const formacion =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "formacion",

      });


  const tesoreria =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "tesoreria",

      });


  const secretaria =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "secretaria",

      });


  const equipoErj =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "area",

        "areaData.area":
          "equipo_erj",

      });


  /* =====================================================
     6. SERVIDORES POR TAREA
     ===================================================== */

  const servidoresLogistica =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "servidor",

        "serverData.task":
          "logistica",

      });


  const servidoresGeneral =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "servidor",

        "serverData.task":
          "general",

      });


  const servidoresCocina =
    await RegistrationModel
      .countDocuments({

        ...baseFilter,

        registrationType:
          "servidor",

        "serverData.task":
          "cocina",

      });


  /* =====================================================
     7. DEVOLVER ESTADÍSTICAS
     ===================================================== */

  return {

    total,


    tipos: {

      encuentristas,

      integrantesArea,

      servidores,

    },


    estados: {

      preinscriptos,

      confirmados,

      cancelados,

    },


    areas: {

      animacion,

      comunicacion,

      espiritualidad,

      formacion,

      tesoreria,

      secretaria,

      equipoErj,

    },


    servidores: {

      logistica:
        servidoresLogistica,

      general:
        servidoresGeneral,

      cocina:
        servidoresCocina,

    },

  };

}

/**
 * Cambiar únicamente el estado
 * de una inscripción.
 *
 * Esta operación será utilizada
 * solamente por administradores.
 */
async updateStatus({
  id,
  eventId,
  status,
}) {
  return RegistrationModel
    .findOneAndUpdate(
      {
        _id: id,
        event: eventId,
      },
      {
        $set: {
          status,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
    .populate(
      "createdBy",
      "fullName email role"
    )
    .lean();
}

  /**
   * Obtener una inscripción específica.
   */
  async getById({
    id,
    eventId,
    userId,
    role,
  }) {
    const filter = {
      _id: id,
      event: eventId,
    };

    if (role !== "admin") {
      filter.createdBy = userId;
    }

    return RegistrationModel.findOne(
      filter
    )
      .populate(
        "event",
        "name startDate endDate location"
      )
      .populate(
        "createdBy",
        "fullName email role diocese parish community"
      )
      .lean();
  }

  /**
   * Crear inscripción.
   */
  async create(data) {
    return RegistrationModel.create(
      data
    );
  }

  /**
   * Actualizar inscripción.
   */
  async updateById({
    id,
    eventId,
    userId,
    role,
    data,
  }) {
    const filter = {
      _id: id,
      event: eventId,
    };

    if (role !== "admin") {
      filter.createdBy = userId;
    }

    return RegistrationModel.findOneAndUpdate(
      filter,
      data,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate(
        "event",
        "name startDate endDate location"
      )
      .populate(
        "createdBy",
        "fullName email role diocese parish community"
      )
      .lean();
  }

  /**
   * Eliminar inscripción.
   */
  async deleteById({
    id,
    eventId,
    userId,
    role,
  }) {
    const filter = {
      _id: id,
      event: eventId,
    };

    if (role !== "admin") {
      filter.createdBy = userId;
    }

    return RegistrationModel.findOneAndDelete(
      filter
    ).lean();
  }

 /**
 * Estadísticas de un responsable.
 */
async getResponsibleSummary({
  eventId,
  userId,
}) {

  const [
    total,
    confirmed,
    preRegistered,
    cancelled,
  ] = await Promise.all([

    RegistrationModel
      .countDocuments({
        event: eventId,
        createdBy: userId,
      }),


    RegistrationModel
      .countDocuments({
        event: eventId,
        createdBy: userId,
        status: "confirmado",
      }),


    RegistrationModel
      .countDocuments({
        event: eventId,
        createdBy: userId,
        status: "preinscripto",
      }),


    RegistrationModel
      .countDocuments({
        event: eventId,
        createdBy: userId,
        status: "cancelado",
      }),

  ]);


  return {
    total,
    confirmed,
    preRegistered,
    cancelled,
  };
} 

}


export const registrationMongoDAO =
  new RegistrationMongoDAO();

