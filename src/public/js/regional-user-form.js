/* =========================================================
   FORMULARIO DE ACCESOS - ERJ NOA 2027

   Tipos de usuario:
   - delegado
   - responsable_area
   - logistica

   Este archivo se utiliza tanto para:
   - Crear un acceso
   - Editar un acceso existente
   ========================================================= */


document.addEventListener(
  "DOMContentLoaded",
  () => {

    /* =====================================================
       01. ELEMENTOS DEL FORMULARIO
       ===================================================== */

    const form =
      document.getElementById(
        "user-form"
      );


    if (!form) {
      return;
    }


    const fullNameInput =
      document.getElementById(
        "fullName"
      );


    const emailInput =
      document.getElementById(
        "email"
      );


    const passwordInput =
      document.getElementById(
        "password"
      );


    const roleSelect =
      document.getElementById(
        "role"
      );


    const dioceseInput =
      document.getElementById(
        "diocese"
      );


    const parishInput =
      document.getElementById(
        "parish"
      );


    const communityInput =
      document.getElementById(
        "community"
      );


    const areaField =
      document.getElementById(
        "area-user-field"
      );


    const areaSelect =
      document.getElementById(
        "userArea"
      );


    const messageBox =
      document.getElementById(
        "user-form-message"
      );


    const submitButton =
      form.querySelector(
        'button[type="submit"]'
      );


    /* =====================================================
       02. CUADROS EXPLICATIVOS
       ===================================================== */

    const delegadoInformation =
      document.getElementById(
        "delegado-information"
      );


    const areaInformation =
      document.getElementById(
        "area-information"
      );


    const logisticaInformation =
      document.getElementById(
        "logistica-information"
      );


    const roleDescription =
      document.getElementById(
        "role-description"
      );


    /* =====================================================
       03. DATOS DEL FORMULARIO
       ===================================================== */

    const mode =
      form.dataset.mode ||
      "create";


    const userId =
      form.dataset.userId ||
      "";


    const currentRole =
      form.dataset.currentRole ||
      "";


    const currentArea =
      form.dataset.currentArea ||
      "";


    /* =====================================================
       04. FUNCIONES AUXILIARES
       ===================================================== */


    /*
     * Ocultar todos los cuadros
     * explicativos de roles.
     */

    const hideRoleInformation =
      () => {

        delegadoInformation
          ?.classList.add(
            "hidden"
          );


        areaInformation
          ?.classList.add(
            "hidden"
          );


        logisticaInformation
          ?.classList.add(
            "hidden"
          );

      };


    /*
     * Mostrar mensajes.
     */

    const showMessage = (
      message,
      type = "error"
    ) => {

      if (!messageBox) {
        return;
      }


      messageBox.textContent =
        message;


      messageBox.classList.remove(
        "error-message",
        "success-message"
      );


      if (
        type ===
        "success"
      ) {

        messageBox.classList.add(
          "success-message"
        );

      } else {

        messageBox.classList.add(
          "error-message"
        );

      }

    };


    /*
     * Limpiar mensajes.
     */

    const clearMessage =
      () => {

        if (!messageBox) {
          return;
        }


        messageBox.textContent =
          "";


        messageBox.classList.remove(
          "error-message",
          "success-message"
        );

      };


    /* =====================================================
       05. MOSTRAR CAMPOS SEGÚN EL ROL
       ===================================================== */

    const updateRoleInterface =
      () => {

        const role =
          roleSelect?.value;


        /*
         * Primero ocultamos todo.
         */

        hideRoleInformation();


        areaField
          ?.classList.add(
            "hidden"
          );


        if (areaSelect) {

          areaSelect.required =
            false;

        }


        /*
         * SIN ROL SELECCIONADO
         */

        if (!role) {

          if (
            roleDescription
          ) {

            roleDescription
              .textContent =
              "Seleccione qué función tendrá este usuario dentro del sistema.";

          }


          return;
        }


        /*
         * DELEGADO
         */

        if (
          role ===
          "delegado"
        ) {

          delegadoInformation
            ?.classList.remove(
              "hidden"
            );


          if (
            roleDescription
          ) {

            roleDescription
              .textContent =
              "El Delegado podrá cargar encuentristas de su diócesis, parroquia o comunidad.";

          }

        }


        /*
         * RESPONSABLE DE ÁREA
         */

        if (
          role ===
          "responsable_area"
        ) {

          areaField
            ?.classList.remove(
              "hidden"
            );


          areaInformation
            ?.classList.remove(
              "hidden"
            );


          if (areaSelect) {

            areaSelect.required =
              true;

          }


          if (
            roleDescription
          ) {

            roleDescription
              .textContent =
              "El Responsable de Área cargará a las personas que integran el área asignada.";

          }

        }


        /*
         * LOGÍSTICA
         */

        if (
          role ===
          "logistica"
        ) {

          logisticaInformation
            ?.classList.remove(
              "hidden"
            );


          if (
            roleDescription
          ) {

            roleDescription
              .textContent =
              "Logística podrá cargar a los servidores del encuentro.";

          }

        }

      };


    /* =====================================================
       06. CARGAR VALORES AL EDITAR
       ===================================================== */

    if (
      mode === "edit"
    ) {

      /*
       * Seleccionar rol actual.
       */

      if (
        roleSelect &&
        currentRole
      ) {

        roleSelect.value =
          currentRole;

      }


      /*
       * Seleccionar área actual.
       */

      if (
        areaSelect &&
        currentArea
      ) {

        areaSelect.value =
          currentArea;

      }

    }


    /*
     * Mostrar la interfaz inicial.
     */

    updateRoleInterface();


    /* =====================================================
       07. CAMBIO DE ROL
       ===================================================== */

    roleSelect
      ?.addEventListener(
        "change",
        () => {

          clearMessage();

          updateRoleInterface();

        }
      );


    /* =====================================================
       08. ENVÍO DEL FORMULARIO
       ===================================================== */

    form.addEventListener(
      "submit",
      async (
        event
      ) => {

        event.preventDefault();

        clearMessage();


        /*
         * DATOS BÁSICOS
         */

        const fullName =
          fullNameInput
            ?.value
            .trim();


        const email =
          emailInput
            ?.value
            .trim()
            .toLowerCase();


        const role =
          roleSelect
            ?.value;


        const diocese =
          dioceseInput
            ?.value
            .trim();


        const parish =
          parishInput
            ?.value
            .trim();


        const community =
          communityInput
            ?.value
            .trim();


        const area =
          areaSelect
            ?.value ||
          null;


        /* =================================================
           09. VALIDACIONES
           ================================================= */


        if (!fullName) {

          showMessage(
            "Debe ingresar el nombre completo."
          );

          fullNameInput
            ?.focus();

          return;

        }


        if (!email) {

          showMessage(
            "Debe ingresar un correo electrónico."
          );

          emailInput
            ?.focus();

          return;

        }


        if (!role) {

          showMessage(
            "Debe seleccionar un tipo de acceso."
          );

          roleSelect
            ?.focus();

          return;

        }


        /*
         * Responsable de Área
         * debe tener área obligatoriamente.
         */

        if (
          role ===
            "responsable_area" &&
          !area
        ) {

          showMessage(
            "Debe seleccionar el área que tendrá a cargo."
          );

          areaSelect
            ?.focus();

          return;

        }


        /*
         * Al crear un usuario,
         * la contraseña es obligatoria.
         */

        if (
          mode === "create"
        ) {

          const password =
            passwordInput
              ?.value;


          if (!password) {

            showMessage(
              "Debe ingresar una contraseña inicial."
            );

            passwordInput
              ?.focus();

            return;

          }


          if (
            password.length <
            8
          ) {

            showMessage(
              "La contraseña debe contener al menos 8 caracteres."
            );

            passwordInput
              ?.focus();

            return;

          }

        }


        /* =================================================
           10. ARMAR DATOS PARA EL BACKEND
           ================================================= */

        const payload = {

          fullName,

          email,

          role,

          diocese,

          parish,

          community,

          /*
           * Solo guardamos área si
           * corresponde al rol.
           */

          area:
            role ===
              "responsable_area"

              ? area

              : null,

        };


        /*
         * Contraseña únicamente
         * cuando estamos creando.
         */

        if (
          mode === "create" &&
          passwordInput
        ) {

          payload.password =
            passwordInput.value;

        }


        /* =================================================
           11. DEFINIR RUTA Y MÉTODO
           ================================================= */

        let url =
          "/api/users";


        let method =
          "POST";


        /*
         * EDITAR USUARIO
         */

        if (
          mode === "edit"
        ) {

          if (!userId) {

            showMessage(
              "No se pudo identificar el usuario que desea editar."
            );

            return;

          }


          url =
            `/api/users/${userId}`;


          method =
            "PUT";

        }


        /* =================================================
           12. BLOQUEAR BOTÓN
           ================================================= */

        const originalButtonText =
          submitButton
            ?.textContent;


        if (
          submitButton
        ) {

          submitButton.disabled =
            true;


          submitButton.textContent =
            mode === "edit"

              ? "Guardando..."

              : "Creando acceso...";

        }


        /* =================================================
           13. ENVIAR AL SERVIDOR
           ================================================= */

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


          /*
           * Intentamos obtener
           * la respuesta del servidor.
           */

          const result =
            await response.json();


          /*
           * ERROR DEL SERVIDOR
           */

          if (
            !response.ok
          ) {

            throw new Error(

              result.message ||
              "No se pudo guardar el acceso."

            );

          }


          /* ===============================================
             14. GUARDADO CORRECTAMENTE
             =============================================== */

          showMessage(

            mode === "edit"

              ? "Acceso actualizado correctamente."

              : "Acceso creado correctamente.",

            "success"

          );


          /*
           * Esperamos brevemente
           * y volvemos al listado.
           */

          setTimeout(
            () => {

              window.location.href =
                "/regional/users";

            },
            700
          );


        } catch (
          error
        ) {

          console.error(
            "Error al guardar usuario:",
            error
          );


          showMessage(

            error.message ||
            "Ocurrió un error al guardar el acceso."

          );

        } finally {


          /*
           * Reactivar botón.
           */

          if (
            submitButton
          ) {

            submitButton.disabled =
              false;


            submitButton.textContent =
              originalButtonText;

          }

        }

      }
    );

  }
);