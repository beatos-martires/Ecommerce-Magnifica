import ExcelJS
  from "exceljs";

import {
  registrationMongoDAO,
} from "../dao/mongo/RegistrationMongoDAO.js";

import {
  eventMongoDAO,
} from "../dao/mongo/EventMongoDAO.js";


/**
 * Calcula edad tomando como referencia
 * la fecha del encuentro.
 *
 * Si el evento todavía no tiene fecha,
 * usa la fecha actual.
 */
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


/**
 * Formato de fecha argentino.
 */
const formatDate = (
  date
) => {

  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat(
    "es-AR"
  ).format(
    new Date(date)
  );
};


/**
 * Obtiene los filtros enviados
 * desde el panel.
 */
const getFilters = (
  req
) => {

  return {

    search:
      typeof req.query.search ===
      "string"
        ? req.query.search.trim()
        : "",

    status:
      typeof req.query.status ===
      "string"
        ? req.query.status
        : "",

    participationType:
      typeof req.query
        .participationType ===
      "string"
        ? req.query
            .participationType
        : "",

    diocese:
      typeof req.query.diocese ===
      "string"
        ? req.query.diocese.trim()
        : "",
  };
};


/**
 * Convierte una inscripción
 * de MongoDB en una fila simple.
 */
const formatRegistration = (
  registration,
  activeEvent
) => {

  return {

    fullName:
      registration
        .personal
        .fullName ?? "",

    dni:
      registration
        .personal
        .dni ?? "",

    birthDate:
      formatDate(
        registration
          .personal
          .birthDate
      ),

    age:
      calculateAge(
        registration
          .personal
          .birthDate,

        activeEvent.startDate ??
          new Date()
      ),

    phone:
      registration
        .personal
        .phone ?? "",

    email:
      registration
        .personal
        .email ?? "",

    city:
      registration
        .personal
        .city ?? "",

    province:
      registration
        .personal
        .province ?? "",


    participationType:
      registration
        .pastoral
        .participationType ?? "",

    diocese:
      registration
        .pastoral
        .diocese ?? "",

    parish:
      registration
        .pastoral
        .parish ?? "",

    community:
      registration
        .pastoral
        .community ?? "",


    status:
      registration
        .status ?? "",


    emergencyName:
      registration
        .emergencyContact
        ?.fullName ?? "",

    emergencyRelationship:
      registration
        .emergencyContact
        ?.relationship ?? "",

    emergencyPhone:
      registration
        .emergencyContact
        ?.phone ?? "",


    conditions:
      registration
        .health
        ?.conditions ?? "",

    allergies:
      registration
        .health
        ?.allergies ?? "",

    accessibilityNeeds:
      registration
        .health
        ?.accessibilityNeeds ??
      "",

    specialDiet:
      registration
        .health
        ?.specialDiet ?? "",

    medication:
      registration
        .health
        ?.medication ?? "",

    observations:
      registration
        .health
        ?.observations ?? "",


    guardianName:
      registration
        .guardian
        ?.fullName ?? "",

    guardianRelationship:
      registration
        .guardian
        ?.relationship ?? "",

    guardianPhone:
      registration
        .guardian
        ?.phone ?? "",


    createdBy:
      registration
        .createdBy
        ?.fullName ?? "",

    createdAt:
      formatDate(
        registration
          .createdAt
      ),
  };
};


/**
 * Nombre del archivo.
 */
const createFileName = (
  extension
) => {

  const date =
    new Date()
      .toISOString()
      .slice(0, 10);

  return (
    `inscripciones-regional-noa-${date}.${extension}`
  );
};


/**
 * GET
 * /api/exports/registrations.xlsx
 */
export const exportRegistrationsExcel =
  async (
    req,
    res,
    next
  ) => {

    try {

      const activeEvent =
        await eventMongoDAO
          .getActive();


      if (!activeEvent) {

        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });

      }


      const filters =
        getFilters(req);


      const registrations =
        await registrationMongoDAO
          .getAll({

            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,

            ...filters,
          });


      const rows =
        registrations.map(
          (registration) =>
            formatRegistration(
              registration,
              activeEvent
            )
        );


      const workbook =
        new ExcelJS.Workbook();


      workbook.creator =
        "Encuentro Regional NOA";

      workbook.created =
        new Date();


      /*
       * HOJA 1:
       * INSCRIPCIONES
       */
      const worksheet =
        workbook.addWorksheet(
          "Inscripciones"
        );


      worksheet.columns = [

        {
          header:
            "Nombre completo",
          key:
            "fullName",
          width: 30,
        },

        {
          header:
            "DNI",
          key:
            "dni",
          width: 15,
        },

        {
          header:
            "Fecha de nacimiento",
          key:
            "birthDate",
          width: 18,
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
            "Teléfono",
          key:
            "phone",
          width: 18,
        },

        {
          header:
            "Email",
          key:
            "email",
          width: 28,
        },

        {
          header:
            "Localidad",
          key:
            "city",
          width: 20,
        },

        {
          header:
            "Provincia",
          key:
            "province",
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
            "Comunidad / Grupo",
          key:
            "community",
          width: 28,
        },

        {
          header:
            "Estado",
          key:
            "status",
          width: 15,
        },

        {
          header:
            "Contacto de emergencia",
          key:
            "emergencyName",
          width: 28,
        },

        {
          header:
            "Vínculo emergencia",
          key:
            "emergencyRelationship",
          width: 20,
        },

        {
          header:
            "Teléfono emergencia",
          key:
            "emergencyPhone",
          width: 20,
        },

        {
          header:
            "Condición de salud",
          key:
            "conditions",
          width: 28,
        },

        {
          header:
            "Alergias",
          key:
            "allergies",
          width: 25,
        },

        {
          header:
            "Accesibilidad",
          key:
            "accessibilityNeeds",
          width: 28,
        },

        {
          header:
            "Dieta especial",
          key:
            "specialDiet",
          width: 24,
        },

        {
          header:
            "Medicación",
          key:
            "medication",
          width: 25,
        },

        {
          header:
            "Observaciones",
          key:
            "observations",
          width: 35,
        },

        {
          header:
            "Adulto responsable",
          key:
            "guardianName",
          width: 28,
        },

        {
          header:
            "Vínculo adulto",
          key:
            "guardianRelationship",
          width: 20,
        },

        {
          header:
            "Teléfono adulto",
          key:
            "guardianPhone",
          width: 20,
        },

        {
          header:
            "Cargado por",
          key:
            "createdBy",
          width: 28,
        },

        {
          header:
            "Fecha de carga",
          key:
            "createdAt",
          width: 18,
        },

      ];


      worksheet.addRows(
        rows
      );


      /*
       * Encabezado en negrita.
       */
      worksheet.getRow(1)
        .font = {
          bold: true,
        };


      /*
       * Dejamos fija la primera fila
       * al desplazarnos.
       */
      worksheet.views = [
        {
          state:
            "frozen",

          ySplit:
            1,
        },
      ];


      /*
       * Ajustamos texto largo.
       */
      worksheet.eachRow(
        (
          row
        ) => {

          row.alignment = {
            vertical:
              "top",

            wrapText:
              true,
          };

        }
      );


      /*
       * HOJA 2:
       * RESUMEN
       */

      const summarySheet =
        workbook.addWorksheet(
          "Resumen"
        );


      const total =
        rows.length;


      const preRegistered =
        rows.filter(
          (item) =>
            item.status ===
            "preinscripto"
        ).length;


      const confirmed =
        rows.filter(
          (item) =>
            item.status ===
            "confirmado"
        ).length;


      const cancelled =
        rows.filter(
          (item) =>
            item.status ===
            "cancelado"
        ).length;


      const encuentristas =
        rows.filter(
          (item) =>
            item.participationType
            === "encuentrista"
        ).length;


      const servidores =
        rows.filter(
          (item) =>
            item.participationType
            === "servidor"
        ).length;


      const sacerdotes =
        rows.filter(
          (item) =>
            item.participationType
            === "sacerdote"
        ).length;


      const consagrados =
        rows.filter(
          (item) =>
            item.participationType
            === "consagrado"
        ).length;


      summarySheet.columns = [

        {
          header:
            "Concepto",
          key:
            "concept",
          width: 30,
        },

        {
          header:
            "Cantidad",
          key:
            "quantity",
          width: 15,
        },

      ];


      summarySheet.addRows([
        {
          concept:
            "Total",
          quantity:
            total,
        },

        {
          concept:
            "Preinscriptos",
          quantity:
            preRegistered,
        },

        {
          concept:
            "Confirmados",
          quantity:
            confirmed,
        },

        {
          concept:
            "Cancelados",
          quantity:
            cancelled,
        },

        {
          concept:
            "Encuentristas",
          quantity:
            encuentristas,
        },

        {
          concept:
            "Servidores",
          quantity:
            servidores,
        },

        {
          concept:
            "Sacerdotes",
          quantity:
            sacerdotes,
        },

        {
          concept:
            "Consagrados/as",
          quantity:
            consagrados,
        },
      ]);


      summarySheet
        .getRow(1)
        .font = {
          bold: true,
        };


      const fileName =
        createFileName(
          "xlsx"
        );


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

    } catch (error) {

      next(error);

    }
  };


/**
 * Escapa los valores para CSV.
 */
const escapeCSV = (
  value
) => {

  if (
    value === null ||
    value === undefined
  ) {
    return "";
  }


  const text =
    String(value);


  if (
    text.includes(";") ||
    text.includes('"') ||
    text.includes("\n")
  ) {

    return `"${text.replace(
      /"/g,
      '""'
    )}"`;
  }


  return text;
};


/**
 * GET
 * /api/exports/registrations.csv
 */
export const exportRegistrationsCSV =
  async (
    req,
    res,
    next
  ) => {

    try {

      const activeEvent =
        await eventMongoDAO
          .getActive();


      if (!activeEvent) {

        return res
          .status(404)
          .json({
            status: "error",

            message:
              "No existe un evento activo",
          });

      }


      const filters =
        getFilters(req);


      const registrations =
        await registrationMongoDAO
          .getAll({

            eventId:
              activeEvent._id,

            userId:
              req.session.user.id,

            role:
              req.session.user.role,

            ...filters,
          });


      const rows =
        registrations.map(
          (registration) =>
            formatRegistration(
              registration,
              activeEvent
            )
        );


      const headers = [
        "Nombre completo",
        "DNI",
        "Fecha de nacimiento",
        "Edad",
        "Teléfono",
        "Email",
        "Localidad",
        "Provincia",
        "Participa como",
        "Diócesis",
        "Parroquia",
        "Comunidad / Grupo",
        "Estado",
        "Contacto de emergencia",
        "Vínculo emergencia",
        "Teléfono emergencia",
        "Condición de salud",
        "Alergias",
        "Accesibilidad",
        "Dieta especial",
        "Medicación",
        "Observaciones",
        "Adulto responsable",
        "Vínculo adulto",
        "Teléfono adulto",
        "Cargado por",
        "Fecha de carga",
      ];


      const csvRows =
        rows.map(
          (row) => [

            row.fullName,
            row.dni,
            row.birthDate,
            row.age,
            row.phone,
            row.email,
            row.city,
            row.province,
            row.participationType,
            row.diocese,
            row.parish,
            row.community,
            row.status,
            row.emergencyName,
            row.emergencyRelationship,
            row.emergencyPhone,
            row.conditions,
            row.allergies,
            row.accessibilityNeeds,
            row.specialDiet,
            row.medication,
            row.observations,
            row.guardianName,
            row.guardianRelationship,
            row.guardianPhone,
            row.createdBy,
            row.createdAt,

          ]
            .map(
              escapeCSV
            )
            .join(";")
        );


      /*
       * Usamos ; porque suele abrirse
       * mejor en Excel configurado
       * para Argentina.
       *
       * El BOM permite conservar
       * correctamente tildes y ñ.
       */
      const csv =
        "\uFEFF" +
        [
          headers
            .map(
              escapeCSV
            )
            .join(";"),

          ...csvRows,

        ].join("\n");


      const fileName =
        createFileName(
          "csv"
        );


      res.setHeader(
        "Content-Type",
        "text/csv; charset=utf-8"
      );


      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${fileName}"`
      );


      return res.send(
        csv
      );

    } catch (error) {

      next(error);

    }
  };