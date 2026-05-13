import { Router, type IRouter } from "express";
import healthRouter from "./health";
import visitorPassesRouter from "./visitor-passes";
import complaintsRouter from "./complaints";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(visitorPassesRouter);
router.use(complaintsRouter);
router.use(dashboardRouter);

export default router;
