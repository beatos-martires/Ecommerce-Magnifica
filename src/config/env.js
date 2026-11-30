export const validateEnv = () => {

  const requiredVariables = [
    "MONGO_URI",
    "SESSION_SECRET",
  ];


  const missingVariables =
    requiredVariables.filter(
      (variable) =>
        !process.env[variable]
    );


  if (
    missingVariables.length > 0
  ) {

    throw new Error(
      `Faltan variables de entorno: ${missingVariables.join(", ")}`
    );

  }


  if (
    process.env.SESSION_SECRET.length < 32
  ) {

    throw new Error(
      "SESSION_SECRET debe tener al menos 32 caracteres"
    );

  }

};