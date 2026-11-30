import {
  Router,
} from "express";

import {
  renderLogin,
  renderDashboard,
  renderNewRegistration,
  renderEditRegistration,
  renderRegistrationDetail,
} from "../controllers/regional.views.controller.js";

import {
  requireAuthView,
  redirectIfAuthenticated,
  requireAdminView,
} from "../middlewares/auth.middleware.js";

import {
  renderUsers,
  renderNewUser,
  renderEditUser,
} from "../controllers/regional.users.views.controller.js";



const router =
  Router();


router.get(
  "/login",
  redirectIfAuthenticated,
  renderLogin
);


router.get(
  "/",
  requireAuthView,
  renderDashboard
);


router.get(
  "/registrations/new",
  requireAuthView,
  renderNewRegistration
);


router.get(
  "/registrations/:id/edit",
  requireAuthView,
  renderEditRegistration
);

router.get(
  "/registrations/:id",
  requireAuthView,
  renderRegistrationDetail
);

router.get(
  "/users",
  requireAuthView,
  requireAdminView,
  renderUsers
);


router.get(
  "/users/new",
  requireAuthView,
  requireAdminView,
  renderNewUser
);


router.get(
  "/users/:id/edit",
  requireAuthView,
  requireAdminView,
  renderEditUser
);

export default router;