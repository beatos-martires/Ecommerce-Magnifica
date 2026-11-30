import {
  Router,
} from "express";

import {
  exportRegistrationsExcel,
  exportRegistrationsCSV,
} from "../controllers/exports.controller.js";

import {
  requireAuth,
} from "../middlewares/auth.middleware.js";


const router =
  Router();


router.use(
  requireAuth
);


/**
 * EXCEL
 */
router.get(
  "/registrations.xlsx",
  exportRegistrationsExcel
);


/**
 * CSV
 */
router.get(
  "/registrations.csv",
  exportRegistrationsCSV
);


export default router;