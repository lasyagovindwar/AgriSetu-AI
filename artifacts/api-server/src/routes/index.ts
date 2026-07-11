import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import productsRouter from "./products";
import warehousesRouter from "./warehouses";
import batchesRouter from "./batches";
import shipmentsRouter from "./shipments";
import alertsRouter from "./alerts";
import reportsRouter from "./reports";
import ordersRouter from "./orders";
import notificationsRouter from "./notifications";
import dashboardRouter from "./dashboard";
import auditLogsRouter from "./auditLogs";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(productsRouter);
router.use(warehousesRouter);
router.use(batchesRouter);
router.use(shipmentsRouter);
router.use(alertsRouter);
router.use(reportsRouter);
router.use(ordersRouter);
router.use(notificationsRouter);
router.use(dashboardRouter);
router.use(auditLogsRouter);

export default router;
