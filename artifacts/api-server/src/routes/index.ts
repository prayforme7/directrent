import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import propertiesRouter from "./properties";
import inquiriesRouter from "./inquiries";
import referralsRouter from "./referrals";
import paymentsRouter from "./payments";
import blogsRouter from "./blogs";
import lawyerRouter from "./lawyer";
import walletRouter from "./wallet";
import kycRouter from "./kyc";
import supportRouter from "./support";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/users", usersRouter);
router.use("/properties", propertiesRouter);
router.use("/inquiries", inquiriesRouter);
router.use("/referrals", referralsRouter);
router.use("/payments", paymentsRouter);
router.use("/blogs", blogsRouter);
router.use("/lawyer", lawyerRouter);
router.use("/wallet", walletRouter);
router.use("/kyc", kycRouter);
router.use("/support", supportRouter);

export default router;
