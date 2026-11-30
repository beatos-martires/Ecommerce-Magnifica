document.addEventListener(
  "DOMContentLoaded",
  () => {

    const message =
      document.getElementById(
        "users-message"
      );


    /*
     * ACTIVAR / DESACTIVAR
     */
    document
      .querySelectorAll(
        ".toggle-user"
      )
      .forEach(
        (button) => {

          button.addEventListener(
            "click",
            async () => {

              const userId =
                button.dataset.userId;

              const userName =
                button.dataset.userName;

              const active =
                button.dataset.active
                === "true";


              const action =
                active
                  ? "activar"
                  : "desactivar";


              const confirmed =
                window.confirm(
                  `¿Desea ${action} a ${userName}?`
                );


              if (!confirmed) {
                return;
              }


              try {

                const response =
                  await fetch(
                    `/api/users/${userId}/active`,
                    {
                      method:
                        "PATCH",

                      headers: {
                        "Content-Type":
                          "application/json",
                      },

                      body:
                        JSON.stringify({
                          active,
                        }),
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


    /*
     * CAMBIAR CONTRASEÑA
     */
    document
      .querySelectorAll(
        ".reset-password"
      )
      .forEach(
        (button) => {

          button.addEventListener(
            "click",
            async () => {

              const userId =
                button.dataset.userId;

              const userName =
                button.dataset.userName;


              const password =
                window.prompt(
                  `Nueva contraseña para ${userName}:`
                );


              if (!password) {
                return;
              }


              if (
                password.length < 8
              ) {

                message.textContent =
                  "La contraseña debe tener al menos 8 caracteres.";

                message.className =
                  "message error-message";

                return;
              }


              try {

                const response =
                  await fetch(
                    `/api/users/${userId}/password`,
                    {
                      method:
                        "PATCH",

                      headers: {
                        "Content-Type":
                          "application/json",
                      },

                      body:
                        JSON.stringify({
                          password,
                        }),
                    }
                  );


                const data =
                  await response.json();


                if (!response.ok) {

                  throw new Error(
                    data.message
                  );

                }


                message.textContent =
                  data.message;

                message.className =
                  "message success-message";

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