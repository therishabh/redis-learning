import express from "express";
import redisClient, { connectRedis } from "./redis.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (_req, res) => {
  res.send("Hello, Express!");
});

const CACHE_KEY = "slow:result";
const CACHE_TTL_SECONDS = 60;

app.use("/slow", async (_req, res) => {
  const cached = await redisClient.get(CACHE_KEY);
  if (cached !== null) {
    return res.status(200).json({
      status: "success",
      source: "cache",
      data: JSON.parse(cached),
    });
  }

  let calculatedText = 0;
  for (let i = 1; i <= 10000000000; i++) {
    calculatedText += 1;
  }

  await redisClient.set(CACHE_KEY, JSON.stringify(calculatedText), {
    EX: CACHE_TTL_SECONDS,
  });

  return res.status(200).json({
    status: "success",
    source: "computed",
    data: calculatedText,
  });
});

const POSTS_API_URL = "https://jsonplaceholder.typicode.com/posts";
const POSTS_CACHE_KEY = "posts:all";
const POSTS_CACHE_TTL_SECONDS = 120;

// GET /posts -> fetches data from an external API, cached in Redis
app.get("/posts", async (_req, res) => {
  try {
    const cached = await redisClient.get(POSTS_CACHE_KEY);
    if (cached !== null) {
      return res.status(200).json({
        status: "success",
        source: "cache",
        data: JSON.parse(cached),
      });
    }

    const response = await fetch(POSTS_API_URL);
    if (!response.ok) {
      return res.status(502).json({
        status: "error",
        message: `External API failed with status ${response.status}`,
      });
    }
    const posts = await response.json();

    await redisClient.set(POSTS_CACHE_KEY, JSON.stringify(posts), {
      EX: POSTS_CACHE_TTL_SECONDS,
    });

    return res.status(200).json({
      status: "success",
      source: "api",
      data: posts,
    });
  } catch (err) {
    return res.status(500).json({ status: "error", message: err.message });
  }
});

await connectRedis();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
