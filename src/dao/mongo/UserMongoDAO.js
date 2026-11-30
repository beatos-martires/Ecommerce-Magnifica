import {
  UserModel,
} from "../../models/user.model.js";

class UserMongoDAO {

  async findByEmail(email) {
    return UserModel.findOne({
      email:
        email
          .toLowerCase()
          .trim(),
    });
  }


  async findById(id) {
    return UserModel
      .findById(id)
      .select(
        "-passwordHash"
      )
      .lean();
  }


  async create(userData) {
    return UserModel.create(
      userData
    );
  }


  /**
   * Permite opcionalmente filtrar
   * por rol.
   */
  async getAll({
    role,
  } = {}) {

    const filter = {};

    if (role) {
      filter.role = role;
    }

    return UserModel
      .find(filter)
      .select(
        "-passwordHash"
      )
      .sort({
        fullName: 1,
      })
      .lean();
  }


  /**
   * Actualizar datos generales.
   *
   * Nunca permite modificar desde aquí:
   * - ID
   * - contraseña
   * - rol
   */
  async updateById(
    id,
    data
  ) {

    const updateData = {
      ...data,
    };

    delete updateData._id;
    delete updateData.id;
    delete updateData.passwordHash;
    delete updateData.password;
    delete updateData.role;

    return UserModel
      .findByIdAndUpdate(
        id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      )
      .select(
        "-passwordHash"
      )
      .lean();
  }


  /**
   * Activar o desactivar usuario.
   */
  async setActive(
    id,
    active
  ) {

    return UserModel
      .findByIdAndUpdate(
        id,
        {
          active,
        },
        {
          new: true,
          runValidators: true,
        }
      )
      .select(
        "-passwordHash"
      )
      .lean();
  }


  /**
   * Cambiar contraseña protegida.
   */
  async updatePassword(
    id,
    passwordHash
  ) {

    return UserModel
      .findByIdAndUpdate(
        id,
        {
          passwordHash,
        },
        {
          new: true,
        }
      );
  }
}

export const userMongoDAO =
  new UserMongoDAO();