# Redis & Caching Keywords

Keywords related to Redis and caching, taken from `Hello everyone.md` (Distributed Caching video notes).

## Redis Basics
- Redis
- Cache
- Key-value store
- RAM / in-memory storage
- Cache hit
- Cache miss
- TTL (Time To Live)
- Single-threaded command execution

## Caching Patterns
- Cache-Aside (Lazy Loading)
- Read-Through
- Write-Through
- Write-Behind (Write-Back)
- Write-Around

## Distributed Cache
- Distributed cache
- Local cache
- Shared cache
- Single point of failure
- Horizontal scaling
- Load balancer

## Replication & High Availability
- Replication
- Primary (Master) node
- Replica
- Asynchronous replication
- Redis Sentinel
- Automatic failover

## Sharding
- Sharding
- Hash modulo (hash of key mod N)
- Consistent hashing
- Hash ring
- Virtual nodes
- Memcached

## Leaderless / Quorum
- Leaderless
- Quorum
- Dynamo-style systems
- Cassandra
- Riak
- N, W, R (w + r > n)
- Read repair
- Hinted handoff

## Redis Cluster
- Redis Cluster
- Hash slots (16,384)
- CRC16
- Master nodes
- Replicas
- MOVED redirect
- ASK redirect
- Smart clients (slot map caching)
- Cluster bus
- Gossip protocol
- Resharding
- MGET
- Hash tags (`{user:123}`)
- AWS ElastiCache

## Production Problems & Solutions
- Stale data
- Cache invalidation (delete cache on write)
- Cache stampede / Thundering herd
- Locking
- Request coalescing
- Cache penetration
- Null value caching
- Bloom filter
- Cache avalanche
- TTL jitter
- Hot keys
- Big keys

---

# Additional Interview Keywords

These are not in `Hello everyone.md`. They are added because they are commonly asked in Redis and system design interviews.

## Data Structures & Commands
- Strings, Lists, Sets, Sorted Sets (ZSET), Hashes
- Bitmaps, HyperLogLog, Geospatial indexes, Streams
- `SET`, `GET`, `DEL`, `EXPIRE`, `TTL`
- `SET NX EX` (atomic set-if-not-exists with expiry)
- `INCR` / `DECR` (atomic counters)
- `SCAN` vs `KEYS` (never use `KEYS` in production)
- Pipelining
- Transactions (`MULTI` / `EXEC` / `WATCH`)
- Lua scripting (atomic operations)

## Eviction & Memory
- Eviction policies: `LRU`, `LFU`, `allkeys-lru`, `volatile-lru`, `noeviction`
- `maxmemory`
- Memory fragmentation
- Lazy expiry vs active expiry
- Key expiration

## Persistence
- RDB (snapshotting)
- AOF (Append Only File)
- `fsync` policies (`always`, `everysec`, `no`)
- Hybrid persistence (RDB + AOF)
- Durability vs performance trade-off

## Concurrency & Architecture
- Single-threaded event loop
- I/O multiplexing
- Atomic operations
- Race conditions
- Connection pooling

## Distributed Systems Concepts
- CAP theorem
- Consistency models: strong, eventual
- Split brain
- Network partition
- Failover
- Replication lag
- `WAIT` command (synchronous replication)
- Raft / Paxos (consensus, for contrast)
- Idempotency
- Redlock (distributed locking, and its criticisms)

## Common Use Cases
- Session store
- Rate limiting (fixed window, sliding window, token bucket)
- Leaderboard (Sorted Sets)
- Distributed lock
- Pub/Sub
- Message queue (Streams, Lists)
- Counters (likes, views)
- Full-page and API response caching
- Geospatial lookup

## Caching Strategy & Metrics
- Cache hit ratio
- Cache warming (pre-loading)
- Cache invalidation strategies
- Stale-While-Revalidate
- Serialization (JSON, MessagePack)
- Key naming conventions (`entity:id`)
- Latency (p50, p99)
- Throughput (ops/sec)

## Comparisons
- Redis vs Memcached
- Redis vs a database
- Sentinel vs Cluster
- RDB vs AOF
- Write-Through vs Write-Behind
