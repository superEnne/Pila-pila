import { Router, type IRouter } from "express";
import healthRouter from "./health";
import barangaysRouter from "./barangays";
import servicesRouter from "./services";
import reportsRouter from "./reports";
import summaryRouter from "./summary";

const router: IRouter = Router();

router.use(healthRouter);
router.use(barangaysRouter);
router.use(servicesRouter);
router.use(reportsRouter);
router.use(summaryRouter);

export default router;
