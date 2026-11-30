import ExcelJS
  from "exceljs";

import {
  registrationMongoDAO,
} from "../dao/mongo/RegistrationMongoDAO.js";

import {
  eventMongoDAO,
} from "../dao/mongo/EventMongoDAO.js";


const calculateAge = (
  birthDate,
  referenceDate = new Date()
) => {

  const birth =
    new Date(birthDate);

  const reference =
    new Date(referenceDate);

  let age =
    reference.getFullYear() -
    birth.getFullYear();


  const monthDifference =
    reference.getMonth() -
    birth.getMonth();


  if (
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      reference.getDate() <
      birth.getDate()
    )
  ) {
    age--;
  }


  return age;
};


const createWorkbook = (
  sheetName
) => {

  const workbook =
    new ExcelJS.Workbook();


  workbook.creator =
    "Encuentro Regional NOA";


  const worksheet =
    workbook.addWorksheet(
      sheetName
    );


  return {
    workbook,
    worksheet,
  };
};


const prepareWorksheet = (
  worksheet
) => {

  worksheet.getRow(1)
    .font = {
      bold: true,
    };


  worksheet.views = [
    {
      state:
        "frozen",

      ySplit:
        1,
    },
  ];


  worksheet.eachRow(
    (row) => {

      row.alignment = {
        vertical:
          "top",

        wrapText:
          true,
      };

    }
  );

};


const sendWorkbook =
  async (
    res,
    workbook,
    fileName
  ) => {

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );


    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${fileName}"`
    );


    await workbook.xlsx
      .write(res);


    res.end();
  };


/**
 * Obtiene solamente participantes
 * CONFIRMADOS.
 *
 * Estos listados son operativos
 * para el encuentro.
 */
const getConfirmedRegistrations =
  async (
    req
  ) => {

    const activeEvent =
      await eventMongoDAO
        .getActive();


    if (!activeEvent) {

      return {
        activeEvent: null,
        registrations: [],
      };
    }


    const registrations =
      await registrationMongoDAO
        .getAll({

          eventId:
            activeEvent._id,

          userId:
            req.session.user.id,

          role:
            "admin",

          status:
            "confirmado",
        });


    return {
      activeEvent,
      registrations,
    };
  };
  /**
 * ACREDITACIÓN
 */
export const exportAccreditation =
  async (
    req,
    res,
    next
  ) => {

    try {

      const {
        activeEvent,
        registrations,
      } =
        await getConfirmedRegistrations(
          req
        );


      if (!activeEvent) {

        return res
          .status(404)
          .json({
            status: "error",
            message:
              "No existe un evento activo",
          });
      }


      const {
        workbook,
        worksheet,
      } =
        createWorkbook(
          "Acreditación"
        );


      worksheet.columns = [

        {
          header:
            "Nombre completo",
          key:
            "fullName",
          width: 32,
        },

        {
          header:
            "DNI",
          key:
            "dni",
          width: 16,
        },

        {
          header:
            "Edad",
          key:
            "age",
          width: 10,
        },

        {
          header:
            "Diócesis",
          key:
            "diocese",
          width: 24,
        },

        {
          header:
            "Parroquia",
          key:
            "parish",
          width: 28,
        },

        {
          header:
            "Participa como",
          key:
            "participationType",
          width: 18,
        },

        {
          header:
            "Estado",
          key:
            "status",
          width: 15,
        },

      ];


      registrations
        .forEach(
          (item) => {

            worksheet.addRow({

              fullName:
                item.personal
                  .fullName,

              dni:
                item.personal
                  .dni,

              age:
                calculateAge(
                  item.personal
                    .birthDate,

                  activeEvent
                    .startDate ??
                  new Date()
                ),

              diocese:
                item.pastoral
                  .diocese,

              parish:
                item.pastoral
                  .parish,

              participationType:
                item.pastoral
                  .participationType,

              status:
                item.status,

            });

          }
        );


      prepareWorksheet(
        worksheet
      );


      await sendWorkbook(
        res,
        workbook,
        "acreditacion-regional-noa.xlsx"
      );


    } catch (error) {

      next(error);

    }

  };

  /**
 * COCINA
 */
export const exportKitchen =
  async (
    req,
    res,
    next
  ) => {

    try {

      const {
        activeEvent,
        registrations,
      } =
        await getConfirmedRegistrations(
          req
        );


      if (!activeEvent) {

        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }


      const {
        workbook,
        worksheet,
      } =
        createWorkbook(
          "Cocina"
        );


      worksheet.columns = [

        {
          header:
            "Nombre completo",
          key:
            "fullName",
          width: 32,
        },

        {
          header:
            "Diócesis",
          key:
            "diocese",
          width: 25,
        },

        {
          header:
            "Dieta especial",
          key:
            "specialDiet",
          width: 30,
        },

        {
          header:
            "Alergias informadas",
          key:
            "allergies",
          width: 35,
        },

      ];


      registrations
        .forEach(
          (item) => {

            /*
             * Para cocina incluimos
             * únicamente quienes
             * informaron dieta o alergia.
             */
            const specialDiet =
              item.health
                ?.specialDiet ??
              "";

            const allergies =
              item.health
                ?.allergies ??
              "";


            if (
              !specialDiet &&
              !allergies
            ) {
              return;
            }


            worksheet.addRow({

              fullName:
                item.personal
                  .fullName,

              diocese:
                item.pastoral
                  .diocese,

              specialDiet,

              allergies,

            });

          }
        );


      prepareWorksheet(
        worksheet
      );


      await sendWorkbook(
        res,
        workbook,
        "cocina-regional-noa.xlsx"
      );


    } catch (error) {

      next(error);

    }

  };

  /**
 * EQUIPO DE SALUD
 */
export const exportHealth =
  async (
    req,
    res,
    next
  ) => {

    try {

      const {
        activeEvent,
        registrations,
      } =
        await getConfirmedRegistrations(
          req
        );


      if (!activeEvent) {

        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }


      const {
        workbook,
        worksheet,
      } =
        createWorkbook(
          "Salud"
        );


      worksheet.columns = [

        {
          header:
            "Nombre completo",
          key:
            "fullName",
          width: 32,
        },

        {
          header:
            "Edad",
          key:
            "age",
          width: 10,
        },

        {
          header:
            "Condición de salud",
          key:
            "conditions",
          width: 30,
        },

        {
          header:
            "Alergias",
          key:
            "allergies",
          width: 30,
        },

        {
          header:
            "Accesibilidad",
          key:
            "accessibility",
          width: 30,
        },

        {
          header:
            "Medicación",
          key:
            "medication",
          width: 30,
        },

        {
          header:
            "Observaciones",
          key:
            "observations",
          width: 40,
        },

        {
          header:
            "Contacto emergencia",
          key:
            "emergencyName",
          width: 30,
        },

        {
          header:
            "Vínculo",
          key:
            "relationship",
          width: 18,
        },

        {
          header:
            "Teléfono emergencia",
          key:
            "emergencyPhone",
          width: 20,
        },

      ];


      registrations
        .forEach(
          (item) => {

            const health =
              item.health ?? {};


            const hasHealthData =
              Boolean(
                health.conditions ||
                health.allergies ||
                health
                  .accessibilityNeeds ||
                health.medication ||
                health.observations
              );


            /*
             * Solo aparecen personas
             * con información relevante
             * para salud.
             */
            if (!hasHealthData) {
              return;
            }


            worksheet.addRow({

              fullName:
                item.personal
                  .fullName,

              age:
                calculateAge(
                  item.personal
                    .birthDate,

                  activeEvent
                    .startDate ??
                  new Date()
                ),

              conditions:
                health.conditions ??
                "",

              allergies:
                health.allergies ??
                "",

              accessibility:
                health
                  .accessibilityNeeds ??
                "",

              medication:
                health.medication ??
                "",

              observations:
                health.observations ??
                "",

              emergencyName:
                item
                  .emergencyContact
                  ?.fullName ??
                "",

              relationship:
                item
                  .emergencyContact
                  ?.relationship ??
                "",

              emergencyPhone:
                item
                  .emergencyContact
                  ?.phone ??
                "",

            });

          }
        );


      prepareWorksheet(
        worksheet
      );


      await sendWorkbook(
        res,
        workbook,
        "salud-regional-noa.xlsx"
      );


    } catch (error) {

      next(error);

    }

  };

  /**
 * COORDINACIÓN
 */
export const exportCoordination =
  async (
    req,
    res,
    next
  ) => {

    try {

      const {
        activeEvent,
        registrations,
      } =
        await getConfirmedRegistrations(
          req
        );


      if (!activeEvent) {

        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });
      }


      const {
        workbook,
        worksheet,
      } =
        createWorkbook(
          "Coordinación"
        );


      worksheet.columns = [

        {
          header:
            "Nombre completo",
          key:
            "fullName",
          width: 32,
        },

        {
          header:
            "Teléfono",
          key:
            "phone",
          width: 20,
        },

        {
          header:
            "Participa como",
          key:
            "participationType",
          width: 18,
        },

        {
          header:
            "Diócesis",
          key:
            "diocese",
          width: 25,
        },

        {
          header:
            "Parroquia",
          key:
            "parish",
          width: 30,
        },

        {
          header:
            "Comunidad / Grupo",
          key:
            "community",
          width: 30,
        },

        {
          header:
            "Cargado por",
          key:
            "createdBy",
          width: 28,
        },

      ];


      registrations
        .forEach(
          (item) => {

            worksheet.addRow({

              fullName:
                item.personal
                  .fullName,

              phone:
                item.personal
                  .phone,

              participationType:
                item.pastoral
                  .participationType,

              diocese:
                item.pastoral
                  .diocese,

              parish:
                item.pastoral
                  .parish,

              community:
                item.pastoral
                  .community,

              createdBy:
                item.createdBy
                  ?.fullName ??
                "",

            });

          }
        );


      prepareWorksheet(
        worksheet
      );


      await sendWorkbook(
        res,
        workbook,
        "coordinacion-regional-noa.xlsx"
      );


    } catch (error) {

      next(error);

    }

  };