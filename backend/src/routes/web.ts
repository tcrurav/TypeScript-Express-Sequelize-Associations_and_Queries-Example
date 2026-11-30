import { Router } from "express";
import authWebRouter from "../modules/auth/auth.web.routes.js";
import brandWebRouter from "../modules/brands/brand.web.routes.js";
import { requireWebAuth } from "../middlewares/web-auth.middleware.js";
import { provideCsrfToken, verifyCsrfToken } from "../middlewares/web-csrf.middleware.js";

const router = Router();

// Generar o recuperar el token CSRF
router.use(provideCsrfToken);

// Proteger las peticiones que modifican datos
router.use((req, res, next) => {
    if (
        ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)
    ) {
        verifyCsrfToken(req, res, next);
        return;
    }

    next();
});

router.get("/test-session", (req, res) => {

  req.session.visits =
    (req.session.visits ?? 0) + 1;

  res.send(`
    <h1>Prueba de sesiones</h1>
    <p>Número de visitas: ${req.session.visits}</p>
  `);

});

// Rutas de autenticación
router.use("/", authWebRouter);

// A partir de aquí se exige autenticación
router.use(requireWebAuth);

// CRUD de marcas
router.use("/brands", brandWebRouter);

export default router;