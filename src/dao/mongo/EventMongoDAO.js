import {
  EventModel,
} from "../../models/event.model.js";

class EventMongoDAO {
  /**
   * Busca el evento actualmente activo.
   */
  async getActive() {
    return EventModel.findOne({
      active: true,
    })
      .sort({
        createdAt: -1,
      })
      .lean();
  }

  /**
   * Obtener un evento por ID.
   */
  async getById(id) {
    return EventModel.findById(id)
      .lean();
  }
}

export const eventMongoDAO =
  new EventMongoDAO();