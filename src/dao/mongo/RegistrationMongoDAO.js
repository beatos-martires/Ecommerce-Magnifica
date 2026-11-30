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
}) {
  const filter = {
    event: eventId,
  };

  /*
   * El responsable solamente
   * puede ver sus propias cargas.
   */
  if (role !== "admin") {
    filter.createdBy = userId;
  }

  /*
   * Búsqueda por nombre o DNI.
   */
  if (
    search &&
    String(search).trim() !== ""
  ) {
    const value =
      String(search).trim();

    filter.$or = [
      {
        "personal.fullName": {
          $regex: value,
          $options: "i",
        },
      },
      {
        "personal.dni": {
          $regex: value,
          $options: "i",
        },
      },
    ];
  }

  /*
   * Filtro por estado.
   */
  if (
    status &&
    [
      "preinscripto",
      "confirmado",
      "cancelado",
    ].includes(status)
  ) {
    filter.status = status;
  }

  /*
   * Filtro por forma de participación.
   */
  if (
    participationType &&
    [
      "encuentrista",
      "servidor",
      "sacerdote",
      "consagrado",
    ].includes(participationType)
  ) {
    filter[
      "pastoral.participationType"
    ] = participationType;
  }

  /*
   * Filtro por diócesis.
   */
  if (
    diocese &&
    String(diocese).trim() !== ""
  ) {
    filter[
      "pastoral.diocese"
    ] = {
      $regex:
        `^${String(diocese).trim()}$`,

      $options:
        "i",
    };
  }

  return RegistrationModel.find(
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
    .sort({
      "personal.fullName": 1,
    })
    .lean();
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

