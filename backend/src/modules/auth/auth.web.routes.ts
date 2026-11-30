import { Router } from "express";

import { AuthWebController } from "./auth.web.controller.js";

import { requireWebAuth } from "../../middlewares/web-auth.middleware.js";

const router = Router();

// Formulario público de acceso
router.get("/login", AuthWebController.showLogin);

// Procesar el formulario de acceso
router.post("/login", AuthWebController.login);

// Cerrar sesión
router.post("/logout", requireWebAuth, AuthWebController.logout
);

export default router;