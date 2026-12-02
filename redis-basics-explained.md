# Redis Basics, Explained Simply (with Netflix examples)

Each keyword from the **Redis Basics** section of `redis-keywords.md` is explained in simple English. Every example uses one running scenario: **a streaming website like Netflix**, so you can see how Redis is used in a real software system.

**The setup used in all examples:**
- A user opens the Netflix home page.
- The **frontend** (browser or app) sends a request to the **backend server**.
- The backend gets data (movie list, movie details, user profile) from a **database**, such as MySQL or Cassandra.
- Redis is placed **between the backend and the database**.

```
User (browser/app) -> Backend Server -> Redis -> Database
```

**Topics covered:**
1. [Redis](#1-redis)
2. [Cache](#2-cache)
3. [Key-Value Store](#3-key-value-store)
4. [RAM / In-Memory Storage](#4-ram--in-memory-storage)
5. [Cache Hit](#5-cache-hit)
6. [Cache Miss](#6-cache-miss)
7. [TTL (Time To Live)](#7-ttl-time-to-live)
8. [Single-Threaded Command Execution](#8-single-threaded-command-execution)

---

## 1. Redis

**What is it?**
Redis stands for **RE**mote **DI**ctionary **S**erver. It is an open-source tool that stores data in memory (RAM), so reading and writing is extremely fast. Mostly it is used as a **cache**, but it can also be used for sessions, rate limiting, queues, leaderboards and more.

**The problem it solves (Netflix example):**
The Netflix home page shows "Trending Now". This list is the **same for millions of users**. Without Redis, every user who opens the home page makes the backend run a query on the database:

```sql
SELECT * FROM movies ORDER BY views DESC LIMIT 20;
```

If 5 million users open the app in the evening, the database receives 5 million identical heavy queries. It becomes slow, or even crashes.

**With Redis:**
The backend runs the query **once**, stores the result in Redis, and the next 4,999,999 users get the "Trending Now" list straight from Redis in about 1 ms. The database barely does any work.

Hinglish me: Trending list sabke liye same hai, to har user ke liye database se baar-baar nikalne ka koi matlab nahi. Ek baar nikalo, Redis me rakh do, baaki sab Redis se lo.

**In our project:**
```js
const redisClient = createClient({ url: "redis://localhost:6379" });
await redisClient.connect();
```
Our Express app connects to a Redis server on port 6379, like Netflix's backend would.

---

## 2. Cache

**What is it?**
A cache is a **fast, temporary storage** that keeps a **copy** of data that is requested often, so the system doesn't have to fetch it from the slow original source (database or external API) every time.

**Why do we need it?**
- Faster responses (the page loads quickly).
- Less load on the database.
- Lower cost (fewer database reads or paid API calls).

**Netflix example:**
Netflix has a **movie details page** (title, description, cast, rating, trailer URL). This data changes rarely, but millions of people open it.
- Without cache: every page open means a database query.
- With cache: the first request loads the details from the database and saves them in the cache. Every following request reads from the cache.

The data in the cache is only a **copy**. The real data is still in the database. If someone updates the movie's rating in the database but the cache still has the old rating, the cached copy is called **stale data**.

Hinglish me: Cache ek copy hai. Asli data database me hi hota hai, cache me sirf uski fast access wali copy rakhte hain.

**In our project:**
Our `/posts` route is like Netflix calling an external API for the movie list. The first time it calls the API. After that it keeps the result in Redis, so the next requests do not call the API again.

---

## 3. Key-Value Store

**What is it?**
A key-value store saves data as pairs: a **key** (a unique name) and a **value** (the data). You give the key, you get the value. It works like a JavaScript object or a dictionary.

**Why is it fast?**
There is no table scanning or complex query. Redis goes directly to the exact key.

**Netflix example:**
What would Netflix store in Redis?

```
KEY                          VALUE
movie:101                 -> {"title": "Stranger Things", "rating": 8.7, "year": 2016}
user:42:profile           -> {"name": "Rishabh", "plan": "Premium", "language": "English"}
trending:india            -> ["movie:101", "movie:205", "movie:310", ...]
session:abc123            -> {"userId": 42, "loggedInAt": "2026-12-02T10:00:00Z"}
```

When the backend needs the details of movie 101, it does not search anything. It asks Redis for the key `movie:101` and gets the data back.

**Naming tip:** use a pattern like `entity:id` (`movie:101`, `user:42:profile`). This keeps keys organised and avoids clashes between different types of data.

Hinglish me: Key ek unique naam hai, value uske andar ka data. Key dene par value seedha mil jaati hai, search nahi karna padta.

**In our project:**
```js
await redisClient.set("posts:all", JSON.stringify(posts)); // key = "posts:all"
const data = await redisClient.get("posts:all");           // fetch by key
```
Redis stores strings, so we convert objects with `JSON.stringify` before saving and `JSON.parse` after reading.

---

## 4. RAM / In-Memory Storage

**What is it?**
RAM (Random Access Memory) is the computer's fast, short-term working memory. "In-memory storage" means the data is kept in RAM instead of on the hard disk or SSD.

**RAM vs Disk:**

| | RAM | Disk (SSD/HDD) |
|---|---|---|
| Speed | Extremely fast (microseconds) | Slower (milliseconds) |
| Size | Small and expensive (e.g. 16-64 GB) | Large and cheap (e.g. 1 TB+) |
| After restart | Data is lost (volatile) | Data stays |

**Netflix example:**
Netflix's database (on disk) holds **all** data: millions of users, every movie, every viewing history entry. It is huge, so it lives on disk, and reads take longer.

Redis holds only the **hot data**: the data many users need right now, like trending movies, popular movie details and active login sessions. This small set fits in RAM, so reads are almost instant.

**Why it matters for Redis:**
- Redis is fast because the data is in RAM.
- RAM is limited, so you cannot keep everything in Redis. You choose what to cache, and old or unused keys are removed (called **eviction**, covered later).
- If the Redis server restarts, RAM data can be lost. For this, Redis offers **persistence** (RDB, AOF), covered later. This is also why Redis is usually a **cache in front of a database**, and not the only place where important data is stored.

Hinglish me: Poora Netflix ka data RAM me nahi aa sakta, wo database me rehta hai. Redis me sirf wo data rakhte hain jo abhi sabse zyada use ho raha hai.

---

## 5. Cache Hit

**What is it?**
A cache hit happens when the requested data **is found in the cache**. The cache answers directly and the database is not touched.

**Why is it good?**
- Very fast response (around 1 ms).
- Zero load on the database.

**Netflix example:**
A user opens the home page at 9 PM. The backend asks Redis for `trending:india`. Redis already has it (some earlier user triggered the loading). The backend returns the list immediately.

```
User -> Backend -> Redis (has trending:india) -> Backend -> User
                    ^ cache HIT, database not used
```

**Cache hit ratio** = hits / (hits + misses). If 99 out of 100 requests are hits, the hit ratio is 99%. A high ratio means the cache is doing its job. Netflix-scale systems aim for very high hit ratios for popular content.

**In our project:**
```js
const cached = await redisClient.get("posts:all");
if (cached !== null) {
  return res.json({ source: "cache", data: JSON.parse(cached) }); // HIT
}
```
When you call `/posts` again within 120 seconds, you get `source: "cache"`.

---

## 6. Cache Miss

**What is it?**
A cache miss happens when the requested data **is not in the cache**. The backend must fetch it from the database (or API) and normally **stores it in the cache** for the next request.

**When does a miss happen?**
- First request ever (cache is empty).
- The key **expired** (TTL finished).
- The key was **deleted** (for example, after an update) or **evicted** because Redis memory was full.

**Netflix example:**
A new series "Season 3 Trailer" just launched. Nobody has opened its details page yet.

1. User A opens the page. The backend asks Redis for `movie:777`. Redis does not have it, so this is a **cache miss**.
2. The backend queries the database, gets the movie details.
3. The backend **saves** them in Redis under `movie:777`.
4. The backend responds to User A (slower, since it used the database).
5. User B opens the same page. Redis has `movie:777`, so this is a **cache hit** and it is fast.

```
User A -> Backend -> Redis (miss) -> Database -> Backend saves to Redis -> User A
User B -> Backend -> Redis (hit)  -> User B
```

**In our project:**
```js
const response = await fetch(POSTS_API_URL);          // MISS: call the real API
const posts = await response.json();
await redisClient.set("posts:all", JSON.stringify(posts), { EX: 120 }); // fill cache
return res.json({ source: "api", data: posts });
```
The first `/posts` call returns `source: "api"`, which is a miss.

**Hit vs Miss at a glance:**

| | Cache Hit | Cache Miss |
|---|---|---|
| Data in cache? | Yes | No |
| Speed | Very fast | Slower (goes to the source) |
| Database/API load | None | One call |

---

## 7. TTL (Time To Live)

**What is it?**
TTL is the **number of seconds a key stays in Redis**. After that time, Redis **deletes the key automatically**.

**Why do we need it?**
- It stops cached data from staying forever and going **stale**.
- It frees memory automatically.
- It is the simplest way to keep the cache reasonably fresh.

**Netflix example:**
Netflix caches the "Trending Now" list. The trending list changes through the day as people watch different shows.
- If Netflix sets **no TTL**, users could see yesterday's trending list forever.
- If Netflix sets **TTL = 10 minutes**, the key expires after 10 minutes. The next request is a cache miss, the backend loads the fresh trending list from the database and caches it again.

Different data needs different TTL:

| Data | Changes how often | Suitable TTL |
|---|---|---|
| Trending Now list | Every few minutes | 5-10 minutes |
| Movie details (title, cast) | Rarely | Hours or a day |
| Login session | Fixed login period | e.g. 30 minutes, renewed on activity |
| OTP for login | Very short life | 60 seconds |

**Trade-off:** short TTL = fresher data but more database load. Long TTL = less load but staler data.

**In our project:**
```js
await redisClient.set("posts:all", JSON.stringify(posts), { EX: 120 }); // lives 120 seconds
```
`EX: 120` means the key expires after 120 seconds.

**Useful commands:**
```
SET key value EX 60    -> set with a 60 second TTL
TTL key                -> seconds left (-1 = no expiry, -2 = key does not exist)
EXPIRE key 30          -> add or change a TTL on an existing key
PERSIST key            -> remove the TTL
```

---

## 8. Single-Threaded Command Execution

**What is it?**
Redis executes commands **one at a time on a single main thread**. While one command is running, the others wait in a queue. Because of this, every command is **atomic**: it finishes fully before the next one starts.

**Is it slow then?**
No. Each command works in memory and takes microseconds, so Redis can handle **hundreds of thousands of commands per second**. It also uses **I/O multiplexing**, which lets it handle thousands of client connections without blocking on any one of them.

**Netflix example (benefit: safe counters):**
Netflix shows a "views" or "likes" count on a title. Imagine 10,000 users click "Like" on a popular show at the same moment. The backend runs `INCR likes:movie:101` for each click.

Since Redis runs commands one by one, the counter ends up **exactly +10,000**. No two updates can overlap and overwrite each other. This is why Redis is used for counters, rate limits and similar things, with no race conditions.

**Netflix example (the catch: slow commands block everyone):**
Suppose a developer runs `KEYS *` on a Redis holding 50 million keys to "see what's there". This one command takes a few seconds, and during that time **every other request to Redis waits**: login sessions, home page cache, everything. Users see the app hang.

This is why:
- Use `SCAN` instead of `KEYS *` in production.
- Keep values **small** (no giant 50 MB values).
- Avoid slow commands on large data.

**Note on our Express project:**
Node.js is also single-threaded. Our `/slow` route has a loop of 10 billion iterations, and while it runs, **no other request** is served by our server. It is the same "one slow task blocks everyone" problem, only in Node instead of Redis. It is like one heavy request freezing Netflix's backend instance for all users.

---

## Quick Revision Table

| Keyword | One-line meaning | Netflix example |
|---|---|---|
| Redis | Fast in-memory data store, mostly used as a cache | Stores the trending list so the database is not queried millions of times |
| Cache | Fast temporary copy of data | Copy of movie details kept for quick reads |
| Key-Value Store | Data stored as key -> value | `movie:101` -> movie details |
| RAM / In-memory | Fast but limited and volatile memory | Only hot data (trending, sessions) is kept in RAM |
| Cache Hit | Data found in cache | `trending:india` already in Redis |
| Cache Miss | Data not in cache, so fetch from source and fill the cache | First user to open a new show's page |
| TTL | Auto-expiry time of a key | Trending list expires every 10 minutes |
| Single-threaded | One command at a time, so atomic and safe, but slow commands block all | Like counter stays exact; `KEYS *` can freeze everything |

## Possible Interview Questions (Basics)

1. What is Redis and why is it fast?
2. What is the difference between a cache hit and a cache miss?
3. What is TTL and why should we set one on cached keys?
4. Why is Redis single-threaded, and how can it still be fast?
5. What happens to data in Redis if the server restarts?
6. What is the difference between Redis and a normal database?
7. Why is `KEYS *` dangerous in production?
