document.addEventListener(
  "DOMContentLoaded",
  () => {

    const message =
      document.getElementById(
        "dashboard-message"
      );


    document
      .querySelectorAll(
        ".delete-registration"
      )
      .forEach(
        (button) => {

          button.addEventListener(
            "click",
            async () => {

              const id =
                button.dataset
                  .registrationId;

              const name =
                button.dataset
                  .participantName;


              const confirmed =
                window.confirm(
                  `¿Eliminar la preinscripción de ${name}?`
                );


              if (!confirmed) {
                return;
              }


              try {

                const response =
                  await fetch(
                    `/api/registrations/${id}`,
                    {
                      method:
                        "DELETE",
                    }
                  );


                const data =
                  await response.json();


                if (!response.ok) {
                  throw new Error(
                    data.message
                  );
                }


                window.location.reload();

              } catch (error) {

                message.textContent =
                  error.message;

                message.className =
                  "message error-message";

              }

            }
          );

        }
      );

  }
);

/*
 * CAMBIAR ESTADO
 * Solo aparecen estos botones
 * para el administrador.
 */
document
  .querySelectorAll(
    ".change-status"
  )
  .forEach(
    (button) => {

      button.addEventListener(
        "click",
        async () => {

          const id =
            button.dataset
              .registrationId;

          const newStatus =
            button.dataset
              .newStatus;


          const question =
            newStatus ===
            "confirmado"
              ? "¿Confirmar esta inscripción?"
              : "¿Marcar esta inscripción como cancelada?";


          const confirmed =
            window.confirm(
              question
            );


          if (!confirmed) {
            return;
          }


          try {

            const response =
              await fetch(
                `/api/registrations/${id}/status`,
                {
                  method:
                    "PATCH",

                  headers: {
                    "Content-Type":
                      "application/json",
                  },

                  body:
                    JSON.stringify({
                      status:
                        newStatus,
                    }),
                }
              );


            const data =
              await response.json();


            if (!response.ok) {
              throw new Error(
                data.message ||
                "No se pudo cambiar el estado"
              );
            }


            window.location.reload();

          } catch (error) {

            message.textContent =
              error.message;

            message.className =
              "message error-message";

          }

        }
      );

    }
  );