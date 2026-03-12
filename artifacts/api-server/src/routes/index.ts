import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import propertiesRouter from "./properties";
import inquiriesRouter from "./inquiries";
import referralsRouter from "./referrals";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/properties", propertiesRouter);
router.use("/inquiries", inquiriesRouter);
router.use("/referrals", referralsRouter);

export default router;
