import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import propertiesRouter from "./properties";
import inquiriesRouter from "./inquiries";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/properties", propertiesRouter);
router.use("/inquiries", inquiriesRouter);

export default router;
