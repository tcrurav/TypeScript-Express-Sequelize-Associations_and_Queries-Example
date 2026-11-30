import {
  Request,
  Response,
  NextFunction
} from "express";

import { AuthService } from "./auth.service.js";

export class AuthWebController {

  // GET /login
  static showLogin(req: Request, res: Response) {

    if (req.session.userId !== undefined) {
      res.redirect("/brands");
      return;
    }

    res.render("auth/login", {
      error: null
    });
  }

  // POST /login
  static async login(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { username, password } = req.body;

      if (
        typeof username !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !password
      ) {
        res.status(400).render("auth/login", {
          error: "Introduce usuario y contraseña"
        });
        return;
      }

      const user = await AuthService.validateCredentials(
        username,
        password
      );

      if (!user) {
        res.status(401).render("auth/login", {
          error: "Credenciales incorrectas"
        });
        return;
      }

      // Regenerar la sesión después de autenticar
      req.session.regenerate((error) => {

        if (error) {
          next(error);
          return;
        }

        // Almacenar el identificador del usuario
        req.session.userId = user.id;

        // Guardar la sesión antes de redirigir
        req.session.save((error) => {

          if (error) {
            next(error);
            return;
          }

          res.redirect(303, "/brands");
        });
      });

    } catch (error) {
      next(error);
    }
  }

  // POST /logout
  static logout(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    req.session.destroy((error) => {

      if (error) {
        next(error);
        return;
      }

      res.clearCookie("bicycle.sid", {
        path: "/"
      });

      res.redirect(303, "/login");
    });
  }
}