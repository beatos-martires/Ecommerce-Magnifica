/**
 * Verifica que exista una sesión iniciada.
 */
export const requireAuth = (
  req,
  res,
  next
) => {
  if (!req.session?.user) {
    return res.status(401).json({
      status: "error",
      message:
        "Debe iniciar sesión para acceder",
    });
  }

  next();
};

/**
 * Verifica el rol del usuario.
 */
export const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.session?.user) {
      return res.status(401).json({
        status: "error",
        message:
          "Debe iniciar sesión para acceder",
      });
    }

    if (
      !roles.includes(
        req.session.user.role
      )
    ) {
      return res.status(403).json({
        status: "error",
        message:
          "No tiene permisos para realizar esta acción",
      });
    }

    next();
  };
};