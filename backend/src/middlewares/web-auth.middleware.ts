import {
    Request,
    Response,
    NextFunction
} from "express";

export function requireWebAuth(
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (req.session.userId === undefined) {
        res.redirect("/login");
        return;
    }

    next();
}