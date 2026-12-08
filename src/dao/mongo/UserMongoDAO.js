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

  const updatedData = {
    ...data,
  };


  /*
   * Campos que nunca permitimos
   * modificar desde esta función
   */

  delete updatedData._id;
  delete updatedData.id;
  delete updatedData.passwordHash;
  delete updatedData.password;


  /*
   * IMPORTANTE:
   * Ya NO eliminamos role.
   *
   * De esta manera podemos actualizar:
   * - role
   * - area
   * - diocese
   * - parish
   * - community
   * - fullName
   * - email
   */


  return UserModel
    .findByIdAndUpdate(
      id,
      updatedData,
      {
        new: true,
        runValidators: true,
      }
    )
    .select(
      "-passwordHash"
    );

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