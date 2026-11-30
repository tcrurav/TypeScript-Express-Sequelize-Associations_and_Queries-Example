import {
  Request,
  Response,
  NextFunction
} from "express";

import {
  randomBytes,
  timingSafeEqual
} from "node:crypto";

// Crear un token para la sesión y facilitarlo a EJS
export function provideCsrfToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (!req.session.csrfToken) {
    req.session.csrfToken =
      randomBytes(32).toString("hex");
  }

  res.locals.csrfToken = req.session.csrfToken;

  next();
}

// Comprobar el token enviado en el formulario
export function verifyCsrfToken(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const expected = req.session.csrfToken;
  const received = req.body?._csrf;

  if (
    typeof expected !== "string" ||
    typeof received !== "string"
  ) {
    res.status(403).send("Token CSRF no válido");
    return;
  }

  const a = Buffer.from(expected);
  const b = Buffer.from(received);

  if (
    a.length !== b.length ||
    !timingSafeEqual(a, b)
  ) {
    res.status(403).send("Token CSRF no válido");
    return;
  }

  next();
}