/**
 * Ruta inexistente.
 */
export const notFoundHandler =
  (
    req,
    res
  ) => {

    if (
      req.originalUrl
        .startsWith(
          "/api/"
        )
    ) {

      return res
        .status(404)
        .json({
          status:
            "error",

          message:
            "Ruta no encontrada",
        });

    }


    return res
      .status(404)
      .render(
        "regional/error",
        {
          layout:
            "regional",

          title:
            "Página no encontrada",

          message:
            "La página solicitada no existe.",
        }
      );

  };


/**
 * Error general.
 */
export const errorHandler =
  (
    error,
    req,
    res,
    next
  ) => {

    console.error(
      error
    );


    if (
      res.headersSent
    ) {

      return next(
        error
      );

    }


    const statusCode =
      error.statusCode ||
      error.status ||
      500;


    const isProduction =
      process.env.NODE_ENV
      === "production";


    const message =
      isProduction &&
      statusCode === 500

        ? "Ocurrió un error interno en el servidor"

        : error.message ||
          "Ocurrió un error inesperado";


    if (
      req.originalUrl
        .startsWith(
          "/api/"
        )
    ) {

      return res
        .status(
          statusCode
        )
        .json({
          status:
            "error",

          message,
        });

    }


    return res
      .status(
        statusCode
      )
      .render(
        "regional/error",
        {
          layout:
            "regional",

          title:
            "Ocurrió un problema",

          message,
        }
      );

  };