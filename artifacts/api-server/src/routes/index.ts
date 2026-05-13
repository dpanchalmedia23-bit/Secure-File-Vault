import { Router, type IRouter } from "express";
import healthRouter from "./health";
import filesRouter from "./files";
import foldersRouter from "./folders";
import sharesRouter from "./shares";
import approvalsRouter from "./approvals";
import activityRouter from "./activity";
import dashboardRouter from "./dashboard";
import searchRouter from "./search";

const router: IRouter = Router();

router.use(healthRouter);
router.use(filesRouter);
router.use(foldersRouter);
router.use(sharesRouter);
router.use(approvalsRouter);
router.use(activityRouter);
router.use(dashboardRouter);
router.use(searchRouter);

export default router;
