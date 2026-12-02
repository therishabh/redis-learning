import { Router } from "express";

const router = Router();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// GET /slow -> responds after a random delay of 30-40 seconds
router.get("/", async (_req, res) => {
  const delayMs = 10000 + Math.floor(Math.random() * 10001);
  const start = Date.now();

  await sleep(delayMs);

  res.json({
    message: "Slow response finished",
    tookSeconds: Number(((Date.now() - start) / 1000).toFixed(2)),
  });
});

export default router;
