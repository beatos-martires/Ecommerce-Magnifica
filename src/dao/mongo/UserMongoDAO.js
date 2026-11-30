import { UserModel } from "../../models/user.model.js";

class UserMongoDAO {
  /**
   * Buscar usuario por correo.
   * Incluye passwordHash porque se utiliza
   * durante el proceso de autenticación.
   */
  async findByEmail(email) {
    return UserModel.findOne({
      email: email.toLowerCase().trim(),
    });
  }

  /**
   * Buscar usuario por ID.
   */
  async findById(id) {
    return UserModel.findById(id)
      .select("-passwordHash")
      .lean();
  }

  /**
   * Crear usuario.
   */
  async create(userData) {
    return UserModel.create(userData);
  }

  /**
   * Listar usuarios sin devolver
   * las contraseñas protegidas.
   */
  async getAll() {
    return UserModel.find()
      .select("-passwordHash")
      .sort({ fullName: 1 })
      .lean();
  }

  /**
   * Actualizar usuario.
   */
  async updateById(id, data) {
    const updateData = {
      ...data,
    };

    delete updateData._id;
    delete updateData.id;
    delete updateData.passwordHash;

    return UserModel.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    )
      .select("-passwordHash")
      .lean();
  }
}

export const userMongoDAO =
  new UserMongoDAO();