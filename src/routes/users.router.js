import { Router } from "express";

import {
  getUsers,
  createUser,
  updateUser,
  updateUserActive,
  resetUserPassword,
} from "../controllers/users.controller.js";

import {
  requireAuth,
  requireRole,
} from "../middlewares/auth.middleware.js";

const router = Router();

/**
 * Solamente el ADMIN
 * puede consultar usuarios.
 */
router.get(
  "/",
  requireAuth,
  requireRole("admin"),
  getUsers
);

/**
 * Solamente el ADMIN
 * puede crear responsables.
 */
router.post(
  "/",
  requireAuth,
  requireRole("admin"),
  createUser
);

export default router;