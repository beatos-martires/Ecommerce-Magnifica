document.addEventListener(
  "DOMContentLoaded",
  () => {

    const form =
      document.getElementById(
        "user-form"
      );


    const message =
      document.getElementById(
        "user-form-message"
      );


    form.addEventListener(
      "submit",
      async (event) => {

        event.preventDefault();


        const mode =
          form.dataset.mode;


        const userId =
          form.dataset.userId;


        const payload = {

          fullName:
            document
              .getElementById(
                "fullName"
              )
              .value
              .trim(),

          email:
            document
              .getElementById(
                "email"
              )
              .value
              .trim(),

          diocese:
            document
              .getElementById(
                "diocese"
              )
              .value
              .trim(),

          parish:
            document
              .getElementById(
                "parish"
              )
              .value
              .trim(),

          community:
            document
              .getElementById(
                "community"
              )
              .value
              .trim(),

        };


        if (
          mode === "create"
        ) {

          payload.password =
            document
              .getElementById(
                "password"
              )
              .value;

        }


        const url =
          mode === "edit"
            ? `/api/users/${userId}`
            : "/api/users";


        const method =
          mode === "edit"
            ? "PUT"
            : "POST";


        try {

          const response =
            await fetch(
              url,
              {
                method,

                headers: {
                  "Content-Type":
                    "application/json",
                },

                body:
                  JSON.stringify(
                    payload
                  ),
              }
            );


          const data =
            await response.json();


          if (!response.ok) {

            throw new Error(
              data.message ||
              "No se pudo guardar el responsable"
            );

          }


          message.textContent =
            data.message;

          message.className =
            "message success-message";


          setTimeout(
            () => {

              window.location.href =
                "/regional/users";

            },
            600
          );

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