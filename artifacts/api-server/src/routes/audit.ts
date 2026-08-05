import { Router, type IRouter } from "express";
import { auditPage } from "../lib/auditor";
import { AuditPageBody, AuditPageResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/audit", async (req, res): Promise<void> => {
  const parsed = AuditPageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ success: false, error: "Invalid request body" });
    return;
  }

  const { url } = parsed.data;

  if (!url || url.trim().length === 0) {
    res.status(400).json({ success: false, error: "Invalid URL" });
    return;
  }

  req.log.info({ url }, "Auditing page");

  const result = await auditPage(url);

  if (!result.success) {
    const status =
      result.error === "Request timed out" ||
      result.error === "Website could not be reached"
        ? 422
        : 400;
    res.status(status).json(result);
    return;
  }

  res.json(AuditPageResponse.parse(result));
});

export default router;
