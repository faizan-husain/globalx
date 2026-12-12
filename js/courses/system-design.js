window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["system-design"] = {
  "id": "system-design",
  "title": "Distributed Systems & System Design",
  "icon": "fa-network-wired",
  "description": "Architect planet-scale systems from fundamentals to FAANG-grade designs: capacity math, CAP/PACELC, consistent hashing, consensus, caching, queues, sharding, and 12 real-world system blueprints.",
  "modules": [
    {
      "id": "sd-01",
      "unit": "Core Architecture & Scale Math",
      "title": "Latency Numbers, Bandwidth & Back-of-the-Envelope Math",
      "duration": "14 min",
      "intro": "Capacity estimation catches impossible designs in 60 seconds before drawing complex architectures: know whether a feature needs 1 machine or 100.",
      "sections": [
        {
          "heading": "Order-of-Magnitude Constants Every Architect Knows",
          "body": "RAM reads take ~100ns, NVMe SSD reads ~100us, intra-DC network round trips ~0.5ms, SSD random seeks beat HDD by 100x, and cross-continent packet trips cost 50-150ms. Converting Daily Active Users (DAU) cleanly to average and 3-5x peak QPS grounds storage, cache, and network sizing.",
          "points": [
            {
              "label": "86,400 ~ 10^5 Rule",
              "desc": "100 million daily events = ~1,150 average QPS (~3,500-5,000 peak QPS)."
            },
            {
              "label": "Memory Math",
              "desc": "10 KB * 1M cached hot items = 10 GB RAM (fits effortlessly on one modern Redis box)."
            },
            {
              "label": "Bandwidth Bottlenecks",
              "desc": "Video/file uploads quickly saturate NIC throughput long before CPU maxes out."
            }
          ],
          "codeTitle": "capacity_calc.py",
          "codeLang": "python",
          "code": "def estimate_qps(dau: int, reqs_per_user: int, peak_mult: float = 3.0):\n    avg = (dau * reqs_per_user) / 86400.0\n    return round(avg, 1), round(avg * peak_mult, 1)\n\nprint(\"10M DAU x 20 reqs:\", estimate_qps(10_000_000, 20))",
          "note": "Never waste 15 minutes doing exact multiplications in interviews; round aggressively to powers of 10 and double-check units (Bytes vs Bits!)."
        }
      ],
      "quiz": {
        "question": "Roughly how many average queries per second (QPS) equal 86.4 million requests per day?",
        "options": [
          "100 QPS",
          "1,000 QPS (with peak traffic typically 2x-5x higher)",
          "100,000 QPS"
        ],
        "answer": 1,
        "explanation": "Dividing 86.4 million by 86,400 seconds per day yields 1,000 average QPS."
      }
    },
    {
      "id": "sd-02",
      "unit": "Core Architecture & Scale Math",
      "title": "Scalability: Vertical, Horizontal, Stateless & Tail Latency",
      "duration": "15 min",
      "intro": "Average response latency hides the worst user experience; distributed fan-out amplifies tail latency exponentially.",
      "sections": [
        {
          "heading": "Stateless Tiers & The Tail-at-Scale Problem",
          "body": "Store session and app state externally (Redis/DB) so HTTP/gRPC workers remain stateless behind load balancers and scale cleanly. Remember: if one user page fetches 20 microservice calls in parallel and each call has 1% slow p99 latency, 1 - 0.99^20 = ~18% of full page loads will hit slow tail latency!",
          "points": [
            {
              "label": "Stateless App Nodes",
              "desc": "Any server handles any request seamlessly after instance replacement."
            },
            {
              "label": "Hedged Requests",
              "desc": "Send a backup read to a second replica if primary response passes p95 threshold."
            },
            {
              "label": "Backpressure",
              "desc": "Reject excess traffic fast at edges (HTTP 429/503) rather than queuing into death spirals."
            }
          ],
          "codeTitle": "tail_prob.py",
          "codeLang": "python",
          "code": "def prob_any_slow(fanout: int, p_slow: float = 0.01) -> float:\n    return 1.0 - (1.0 - p_slow) ** fanout\n\nprint(\"20-call fanout slow %:\", round(100 * prob_any_slow(20), 1))  # 18.2%",
          "note": "Eliminate unbounded memory queues inside app servers; bounded queues + fast fail keep healthy requests moving.",
          "diagram": {
            "title": "Fan-Out Tail Latency Amplification (P(at least 1 slow) = 1 - 0.99^N)",
            "kind": "Reliability Curve",
            "type": "curve",
            "xLabel": "Downstream Parallel Service Fan-Out N (1 to 100 calls)",
            "yLabel": "% Requests Hitting p99 Slow Tail",
            "series": [
              {
                "label": "Page Hitting >=1 p99 Lag (%)",
                "color": "#F87171",
                "points": [
                  [
                    1,
                    1
                  ],
                  [
                    10,
                    10
                  ],
                  [
                    20,
                    18
                  ],
                  [
                    50,
                    39
                  ],
                  [
                    100,
                    63
                  ]
                ]
              },
              {
                "label": "With Hedged Backup Reads (%)",
                "color": "#34D399",
                "points": [
                  [
                    1,
                    0.2
                  ],
                  [
                    20,
                    2
                  ],
                  [
                    50,
                    5
                  ],
                  [
                    100,
                    9
                  ]
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "If one API calls 20 microservices in parallel, each with a 99th-percentile slow rate of 1%, roughly what % of parent API calls suffer a slow dependency?",
        "options": [
          "1%",
          "~18.2% because 1 - 0.99^20 compounds across independent fan-out",
          "0.05%"
        ],
        "answer": 1,
        "explanation": "Fan-out systems run as slow as their slowest dependency, amplifying tail probability rapidly."
      }
    },
    {
      "id": "sd-03",
      "unit": "Core Architecture & Scale Math",
      "title": "Load Balancing: L4 vs L7, Algorithms & Health Checks",
      "duration": "14 min",
      "intro": "Load balancers distribute connections cleanly, insulate backend failures, and enforce TLS and routing policies.",
      "sections": [
        {
          "heading": "Consistent Routing vs Least Connections & Slow-Start",
          "body": "Round-robin fails when request weights vary wildly (a slow export clogs one unlucky worker) or caches warm unevenly. Least-connections adapts to actual server load, consistent hashing maximizes cache hits per backend shard, and slow-start gently ramps traffic onto freshly booted cold nodes.",
          "points": [
            {
              "label": "L4 NLB vs L7 ALB",
              "desc": "L4 forwards raw TCP packets with ultra-low latency; L7 inspects HTTP paths, headers, and gRPC streams."
            },
            {
              "label": "EWMA / Power of Two Choices",
              "desc": "Pick two random nodes and dispatch to whichever has fewer active requests—avoids herd-effect bottlenecks."
            },
            {
              "label": "Active + Passive Checks",
              "desc": "Combine periodic /ready polls with passive outlier ejection after consecutive 502s."
            }
          ],
          "codeTitle": "p2c_balancer.py",
          "codeLang": "python",
          "code": "import random\n\ndef pick_server(servers: list[dict]) -> dict:\n    a, b = random.sample(servers, 2)\n    return a if a[\"active_reqs\"] <= b[\"active_reqs\"] else b",
          "note": "Power-of-Two-Choices matches near-optimal global load balance with O(1) scheduling work and zero central locking."
        }
      ],
      "quiz": {
        "question": "When should you pick a Layer 7 Load Balancer over Layer 4?",
        "options": [
          "Never",
          "When routing depends on HTTP URL paths, host headers, cookies, gRPC multiplexes, or WebSocket termination",
          "When handling raw UDP gaming packets"
        ],
        "answer": 1,
        "explanation": "L7 balancers parse application protocols (HTTP/2, headers, paths) to make smart routing and rate-limit decisions."
      }
    },
    {
      "id": "sd-04",
      "unit": "Core Architecture & Scale Math",
      "title": "Networking & APIs: REST, gRPC, GraphQL & WebSockets",
      "duration": "15 min",
      "intro": "Choosing wire protocols balances public browser ergonomics against internal RPC throughput and real-time push needs.",
      "sections": [
        {
          "heading": "Internal Binary RPC vs Public HTTP & Bidirectional Push",
          "body": "Use REST/OpenAPI + JSON for public developer ecosystems and CDN HTTP caching; use gRPC (HTTP/2 multiplexing + compact Protobuf binary schemas) between internal microservices for strong contracts and lower CPU serialization cost; use SSE for 1-way AI streams or WebSockets for 2-way gaming/chat.",
          "points": [
            {
              "label": "gRPC Deadlines",
              "desc": "Propagate remaining request deadline budgets across downstream RPC hops so timeouts abort stale work everywhere."
            },
            {
              "label": "SSE vs WebSocket",
              "desc": "Server-Sent Events run effortlessly over standard HTTP/2 proxies for server-to-client streams."
            },
            {
              "label": "GraphQL Guardrails",
              "desc": "Prevent deep nested N+1 DB bombs with Dataloader batching and query complexity limits."
            }
          ],
          "codeTitle": "order_service.proto",
          "codeLang": "protobuf",
          "code": "syntax = \"proto3\";\nservice OrderService {\n  rpc GetOrder (GetOrderReq) returns (OrderResp);\n}\nmessage GetOrderReq { string order_id = 1; }",
          "note": "Never omit timeouts/deadlines on internal microservice RPCs—one hung downstream service will leak threads/connections upstream across the entire company."
        }
      ],
      "quiz": {
        "question": "Why propagate gRPC request deadlines across microservice call chains?",
        "options": [
          "Compresses JSON",
          "If the client already timed out 500ms ago, downstream DBs cancel wasted work immediately",
          "Disables HTTP/2"
        ],
        "answer": 1,
        "explanation": "End-to-end deadlines shed zombie requests automatically during partial brownouts."
      }
    },
    {
      "id": "sd-05",
      "unit": "Data, Caching & Storage Engines",
      "title": "SQL vs NoSQL, LSM-Trees vs B-Trees & Storage Engines",
      "duration": "15 min",
      "intro": "Database performance profiles stem directly from their on-disk storage data structures: B-Trees optimize reads while LSM-Trees optimize write ingestion.",
      "sections": [
        {
          "heading": "B-Tree In-Place Pages vs Append-Only LSM-Trees",
          "body": "PostgreSQL/InnoDB B-Trees update sorted 8-16 KB pages in place (delivering predictable fast point/range reads and ACID joins), whereas Cassandra/RocksDB LSM-Trees buffer writes sequentially in an in-memory Memtable + WAL and flush sorted immutable SSTables for huge write throughput.",
          "points": [
            {
              "label": "Write Amplification",
              "desc": "LSM background compaction rewrites SSTables periodically, occasionally spiking disk I/O unless throttled."
            },
            {
              "label": "Bloom Filters",
              "desc": "LSM engines check tiny in-memory Bloom filters to skip scanning SSTables that definitely lack a key."
            },
            {
              "label": "Access Pattern First",
              "desc": "Start with relational SQL unless proven write volume or multi-region availability demands specialized wide-column/KV stores."
            }
          ],
          "note": "Do not jump to NoSQL because 'it scales'—modern Postgres handles tens of thousands of QPS easily with proper indexing, pooling, and read replicas.",
          "table": {
            "headers": [
              "Dimension",
              "B-Tree (PostgreSQL, MySQL)",
              "LSM-Tree (RocksDB, Cassandra)"
            ],
            "rows": [
              [
                "On-Disk Structure",
                "Mutable fixed 8-16 KB sorted pages",
                "Immutable sorted SSTables + Memtable + WAL"
              ],
              [
                "Write Pattern",
                "Random in-place B-Tree page updates",
                "Fast sequential append-only writes"
              ],
              [
                "Read Efficiency",
                "Consistent O(log N) lookup + fast ranges",
                "Checks Memtable → Bloom Filters → L0..Ln SSTables"
              ],
              [
                "Background Cost",
                "Minimal write amplification; MVCC vacuum",
                "Compaction I/O spikes if unthrottled"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why do LSM-Tree storage engines (Cassandra, RocksDB) sustain much higher write throughput than B-Trees?",
        "options": [
          "They skip persistence",
          "Writes append sequentially into Memtable + WAL instead of performing random in-place disk page seeks",
          "They ban indexes"
        ],
        "answer": 1,
        "explanation": "Sequential appends saturate storage bandwidth cleanly while compaction merges files asynchronously in the background."
      }
    },
    {
      "id": "sd-06",
      "unit": "Data, Caching & Storage Engines",
      "title": "Caching Strategies: Cache-Aside, Stampedes & Eviction",
      "duration": "16 min",
      "intro": "Caches absorb 90%+ of read traffic when warm—and cause sudden catastrophic database crashes if stampedes strike cold keys simultaneously.",
      "sections": [
        {
          "heading": "Cache-Aside, Write-Through & Defeating Thundering Herds",
          "body": "In Cache-Aside, reads check Redis first and populate on miss with a TTL. If a viral hot key expires under 10,000 RPS, every worker misses concurrently and slams the DB (cache stampede). Mitigate using singleflight request coalescing, jittered TTLs, or probabilistic early refresh.",
          "points": [
            {
              "label": "Singleflight / Mutex",
              "desc": "Ensure only ONE worker queries the DB per missing key while concurrent callers await that single future."
            },
            {
              "label": "Cache Penetration",
              "desc": "Attacker queries nonexistent IDs (`id=-999`) bypassing cache every time—cache brief empty tombstones or guard with a Bloom filter."
            },
            {
              "label": "Random TTL Jitter",
              "desc": "Add +-15% jitter to TTLs so batch-warmed keys do not expire simultaneously."
            }
          ],
          "codeTitle": "cache_jitter.py",
          "codeLang": "python",
          "code": "import random\n\ndef ttl_with_jitter(base_sec: int = 300) -> int:\n    delta = int(base_sec * 0.15)\n    return base_sec + random.randint(-delta, delta)",
          "note": "Avoid Write-Behind caching unless occasional data loss on cache node crash before flush is explicitly acceptable.",
          "diagram": {
            "title": "Singleflight Coalescing Defeats Cache Stampedes",
            "kind": "Concurrency Graph",
            "type": "graph",
            "width": 680,
            "height": 210,
            "nodeRadius": 23,
            "nodes": [
              {
                "id": "C1",
                "x": 95,
                "y": 48,
                "label": "Req 1"
              },
              {
                "id": "C2",
                "x": 95,
                "y": 108,
                "label": "Req 2"
              },
              {
                "id": "C3",
                "x": 95,
                "y": 168,
                "label": "Req 3"
              },
              {
                "id": "SF",
                "x": 315,
                "y": 108,
                "label": "Coalesce",
                "sub": "1 In-Flight",
                "highlight": true
              },
              {
                "id": "DB",
                "x": 555,
                "y": 108,
                "label": "Postgres",
                "sub": "Single Query",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "C1",
                "to": "SF",
                "directed": true
              },
              {
                "from": "C2",
                "to": "SF",
                "directed": true
              },
              {
                "from": "C3",
                "to": "SF",
                "directed": true
              },
              {
                "from": "SF",
                "to": "DB",
                "weight": "1x",
                "directed": true,
                "highlight": true
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "How do you stop 5,000 concurrent requests from hammering PostgreSQL the instant a viral cache key expires?",
        "options": [
          "Set TTL to 1 second",
          "Use request coalescing (singleflight/lease lock) so only 1 miss queries the DB while others wait or serve stale",
          "Disable Redis eviction"
        ],
        "answer": 1,
        "explanation": "Singleflight deduplicates simultaneous cache-miss recomputation cleanly."
      }
    },
    {
      "id": "sd-07",
      "unit": "Data, Caching & Storage Engines",
      "title": "Consistent Hashing & Partitioning (Sharding) Strategies",
      "duration": "16 min",
      "intro": "Naively hashing `key % N` reshuffles nearly 100% of keys whenever a node joins or crashes; consistent hashing keeps data movement minimal.",
      "sections": [
        {
          "heading": "Hash Rings, Virtual Nodes & Hotspot Keys",
          "body": "Consistent hashing places nodes and keys on a 0..2^32 ring so adding or removing 1 of N nodes relocates only ~1/N keys. Adding 100-200 virtual nodes (vnodes) per physical server smooths uneven key distribution and matches heterogeneous hardware capacities.",
          "points": [
            {
              "label": "Range vs Hash Sharding",
              "desc": "Hash sharding spreads writes evenly but breaks fast range scans; range sharding risks hot-partition bottlenecks on sequential timestamps."
            },
            {
              "label": "Salted Celebrity Keys",
              "desc": "Append a random suffix `_0..9` to hyper-viral shard keys (Justin Bieber tweet / flash-sale SKU) to fan writes across 10 shards."
            },
            {
              "label": "Cross-Shard Joins",
              "desc": "Shard by tenant_id or user_id so user queries hit just 1 single shard locally."
            }
          ],
          "codeTitle": "consistent_ring.py",
          "codeLang": "python",
          "code": "import bisect, hashlib\n\nclass HashRing:\n    def __init__(self, nodes, vnodes=100):\n        self.ring, self.keys = {}, []\n        for n in nodes:\n            for v in range(vnodes):\n                h = int(hashlib.md5(f\"{n}#{v}\".encode()).hexdigest(), 16)\n                self.ring[h] = n\n                self.keys.append(h)\n        self.keys.sort()\n    def get_node(self, key: str) -> str:\n        h = int(hashlib.md5(key.encode()).hexdigest(), 16)\n        idx = bisect.bisect_right(self.keys, h) % len(self.keys)\n        return self.ring[self.keys[idx]]",
          "note": "Never shard purely because 'it sounds scalable'—exhaust indexing, caching, read replicas, and table partitioning first because sharding complicates cross-shard joins and transactions permanently.",
          "diagram": {
            "title": "Consistent Hashing Ring (Minimal Key Movement on Scale)",
            "kind": "Partition Topology",
            "type": "graph",
            "width": 680,
            "height": 220,
            "nodeRadius": 24,
            "nodes": [
              {
                "id": "K",
                "x": 115,
                "y": 110,
                "label": "hash(k)",
                "highlight": true
              },
              {
                "id": "N1",
                "x": 330,
                "y": 50,
                "label": "Shard A",
                "sub": "Ring 0°"
              },
              {
                "id": "N2",
                "x": 525,
                "y": 110,
                "label": "Shard B",
                "sub": "Clockwise Hit",
                "highlight": true
              },
              {
                "id": "N3",
                "x": 330,
                "y": 172,
                "label": "Shard C",
                "sub": "Ring 240°"
              }
            ],
            "edges": [
              {
                "from": "K",
                "to": "N1",
                "directed": true,
                "dashed": true
              },
              {
                "from": "N1",
                "to": "N2",
                "directed": true,
                "highlight": true
              },
              {
                "from": "N2",
                "to": "N3",
                "directed": true
              },
              {
                "from": "N3",
                "to": "N1",
                "directed": true
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why assign 100+ virtual nodes per physical server on a consistent hash ring?",
        "options": [
          "Speeds up MD5",
          "Prevents skewed data hotspots and balances load evenly when a physical server leaves or joins",
          "Eliminates replication"
        ],
        "answer": 1,
        "explanation": "Vnodes spread a physical host's ownership across many small slices around the ring, giving uniform statistical load balance."
      }
    },
    {
      "id": "sd-08",
      "unit": "Data, Caching & Storage Engines",
      "title": "Replication: Single-Leader, Multi-Leader & Leaderless",
      "duration": "15 min",
      "intro": "Replicating data improves read scale and survival yet creates unavoidable tradeoffs around lag, conflict resolution, and durability.",
      "sections": [
        {
          "heading": "Sync vs Async Lag & Dynamo Quorum Reads/Writes",
          "body": "Single-leader avoids write conflicts cleanly (Postgres/MySQL); multi-leader boosts regional write latency yet must merge concurrent edits with CRDTs or LWW; leaderless Dynamo-style rings (Cassandra) write/read quorums satisfying `W + R > N` so readers always observe the latest write.",
          "points": [
            {
              "label": "Read-Your-Own-Writes",
              "desc": "Route a user's reads to the primary leader for 5 seconds right after they update their profile."
            },
            {
              "label": "Monotonic Reads",
              "desc": "Pin a session to one consistent replica so users never see data jump backward in time."
            },
            {
              "label": "Quorum Math",
              "desc": "With N=3 replicas, setting W=2 and R=2 guarantees quorum intersection while surviving 1 failed node."
            }
          ],
          "codeTitle": "quorum_check.py",
          "codeLang": "python",
          "code": "def is_strong_quorum(n: int, w: int, r: int) -> bool:\n    return (w + r) > n\n\nprint(\"N=3, W=2, R=2:\", is_strong_quorum(3, 2, 2))  # True",
          "note": "Watch out for Last-Write-Wins (LWW) timestamps across machines—NTP clock skew silently drops real updates unless TrueTime/HLC clocks are used."
        }
      ],
      "quiz": {
        "question": "Why does `W + R > N` provide strong overlap guarantees in Dynamo-style leaderless storage?",
        "options": [
          "Encrypts WALs",
          "The write quorum and read quorum must share at least one node holding the latest written version",
          "Eliminates network hops"
        ],
        "answer": 1,
        "explanation": "By the pigeonhole principle, overlapping replica subsets ensure the reader sees the newest timestamped value."
      }
    },
    {
      "id": "sd-09",
      "unit": "Distributed Coordination & Reliability",
      "title": "CAP, PACELC & Strong vs Eventual Consistency",
      "duration": "15 min",
      "intro": "Network partitions WILL happen between nodes; systems must decide explicitly whether to stall writes or diverge during split links—and how to trade latency in normal operation.",
      "sections": [
        {
          "heading": "What CAP & PACELC Really State",
          "body": "CAP says during a Partition (P), choose Consistency (CP: refuse ambiguous writes rather than diverging—banking ledgers, etcd) or Availability (AP: keep accepting writes on both sides and reconcile later—shopping carts, social feeds). PACELC completes the picture: Else during normal partition-free operation, choose between Latency (L) and Consistency (C).",
          "points": [
            {
              "label": "Linearizability",
              "desc": "Strongest single-object freshness: once a write finishes, every subsequent read globally sees it."
            },
            {
              "label": "Causal Consistency",
              "desc": "Preserves cause-and-effect order (comment replies never appear before the post) at lower latency."
            },
            {
              "label": "Split-Brain Guard",
              "desc": "Never elect two independent leaders across a partition without fencing tokens."
            }
          ],
          "note": "A system CANNOT 'choose CA' in a distributed network—partitions are physical faults, not design options.",
          "table": {
            "headers": [
              "Database System",
              "On Partition (CAP)",
              "Normal Operation (PACELC)",
              "Consistency Model"
            ],
            "rows": [
              [
                "Spanner / etcd / ZooKeeper",
                "CP (Stall minority writes)",
                "EC (Wait for quorum commit)",
                "Linearizable / External Consistency"
              ],
              [
                "DynamoDB / Cassandra (tunable)",
                "AP (Accept writes on both sides)",
                "EL (Fast local ack)",
                "Eventual / Tunable Quorum"
              ],
              [
                "Postgres Synchronous HA",
                "CP (Block if quorum standby lost)",
                "EC (Synchronous standby flush)",
                "Strong single-leader ACID"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "What additional real-world tradeoff does PACELC capture beyond CAP?",
        "options": [
          "CPU vs GPU",
          "Even when NO network partition exists, replicating synchronously trades extra Latency against Consistency",
          "HTTP vs gRPC"
        ],
        "answer": 1,
        "explanation": "PACELC explains why AP and CP databases behave differently on everyday fast networks too."
      }
    },
    {
      "id": "sd-10",
      "unit": "Distributed Coordination & Reliability",
      "title": "Consensus: Raft, Paxos, Fencing Tokens & Distributed Locks",
      "duration": "16 min",
      "intro": "Distributed consensus agrees on a single ordered log across unreliable servers; distributed locks fail subtly without monotonic fencing tokens.",
      "sections": [
        {
          "heading": "Why Lease Locks Without Fencing Tokens Fail",
          "body": "If Worker A grabs a 10-second Redis lock, stalls for 15 seconds in a stop-the-world GC pause, the lock expires and Worker B writes cleanly—then Worker A wakes up and overwrites Worker B! Storage servers must validate strictly increasing fencing tokens from ZooKeeper/etcd consensus.",
          "points": [
            {
              "label": "Raft Quorum",
              "desc": "Leader appends log entries and commits once a majority (> N/2) acknowledge—survives (N-1)/2 crashes."
            },
            {
              "label": "Fencing Token",
              "desc": "Monotonically increasing epoch issued by consensus service; storage rejects stale tokens."
            },
            {
              "label": "Odd Cluster Sizes",
              "desc": "Use 3 or 5 Raft nodes (4 gives no extra fault tolerance over 3 while increasing quorum cost!)."
            }
          ],
          "codeTitle": "fenced_write.py",
          "codeLang": "python",
          "code": "class FencedStorage:\n    def __init__(self):\n        self.highest_token = 0\n        self.value = None\n    def write(self, token: int, data: str):\n        if token <= self.highest_token:\n            raise PermissionError(f\"Rejected stale lock token {token} <= {self.highest_token}\")\n        self.highest_token = token\n        self.value = data",
          "note": "Use Redis Redlock only for advisory efficiency dedup (avoiding duplicate cache fills), never for correctness-critical mutual exclusion like double-spending."
        }
      ],
      "quiz": {
        "question": "How do fencing tokens prevent a paused process holding an expired distributed lock from corrupting storage?",
        "options": [
          "Shorten TTLs",
          "The storage engine tracks the highest monotonically increasing token seen and rejects writes carrying older tokens",
          "Restart GC"
        ],
        "answer": 1,
        "explanation": "Because checking happens at the storage server itself, delayed stale network writes fail harmlessly."
      }
    },
    {
      "id": "sd-11",
      "unit": "Distributed Coordination & Reliability",
      "title": "Message Brokers: Kafka Partition Logs, Groups & Outbox",
      "duration": "16 min",
      "intro": "Distributed commit logs decouple high-throughput producers from diverse independent consumers with replayable event history.",
      "sections": [
        {
          "heading": "Kafka Partitions, Consumer Offsets & Transactional Outbox",
          "body": "Kafka guarantees strict FIFO ordering ONLY within a single partition (partition key = `user_id` or `order_id`), never globally across partitions. When updating Postgres AND emitting a Kafka event, avoid dual-write race bugs using the Transactional Outbox pattern.",
          "points": [
            {
              "label": "Dual-Write Bug",
              "desc": "Committing DB then calling Kafka risks crash in between—use one atomic DB transaction writing both row + `outbox` table."
            },
            {
              "label": "Consumer Groups",
              "desc": "Max active consumers per topic equals partition count; over-subscribing consumers stay idle."
            },
            {
              "label": "At-Least-Once + Idempotency",
              "desc": "Design consumers idempotently via `event_id` deduplication keys instead of chasing brittle distributed 2PC."
            }
          ],
          "codeTitle": "outbox_tx.sql",
          "codeLang": "sql",
          "code": "BEGIN;\n  INSERT INTO orders (id, total_cents) VALUES ($1, $2);\n  INSERT INTO outbox_events (id, aggregate_id, topic, payload)\n  VALUES ($3, $1, 'orders.created', $4);\nCOMMIT;\n-- Relay worker (Debezium/poller) publishes outbox rows safely to Kafka",
          "note": "Do not set Kafka partitions to 1,000 unnecessarily (slows leader failover) or 1 (caps consumer concurrency to 1 worker).",
          "diagram": {
            "title": "Transactional Outbox Eliminating Dual-Write Race Conditions",
            "kind": "Event Flow",
            "type": "flow",
            "steps": [
              {
                "label": "API Service",
                "sub": "Begin ACID Transaction"
              },
              {
                "label": "Write Row + Outbox",
                "sub": "Commit both atomically",
                "highlight": true
              },
              {
                "label": "CDC / Relay Worker",
                "sub": "Tail WAL / poll outbox"
              },
              {
                "label": "Kafka Topic Partition",
                "sub": "Idempotent consumer dedup"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "How does the Transactional Outbox pattern eliminate DB/Kafka dual-write inconsistency?",
        "options": [
          "Locks Kafka clusters",
          "Writes business row + event row atomically in the same local ACID DB transaction, then relays events out asynchronously",
          "Drops retries"
        ],
        "answer": 1,
        "explanation": "Either both state change and event persist together or both roll back cleanly."
      }
    },
    {
      "id": "sd-12",
      "unit": "Distributed Coordination & Reliability",
      "title": "Sagas, Idempotency Keys, Rate Limiters & Unique IDs",
      "duration": "15 min",
      "intro": "Without multi-DB two-phase locks, microservices coordinate multi-step workflows with Sagas, Snowflake IDs, and edge rate limiters.",
      "sections": [
        {
          "heading": "Distributed Building Blocks at Scale",
          "body": "Long transactions span services via Orchestrated Sagas firing explicit compensating actions (`refundPayment`, `releaseInventory`) on downstream failure. Generate sortable 64-bit Snowflake IDs (timestamp + datacenter/worker ID + sequence) without DB lock contention, and enforce Idempotency-Keys on payment APIs.",
          "points": [
            {
              "label": "Token Bucket vs Sliding Window",
              "desc": "Token Bucket permits controlled traffic bursts smoothly in O(1) Redis Lua scripts."
            },
            {
              "label": "UUIDv7 / Snowflake",
              "desc": "Time-ordered IDs keep Postgres B-Tree leaf inserts clustered sequentially instead of fragmenting index pages like random UUIDv4."
            },
            {
              "label": "Pivot Transaction",
              "desc": "Design Sagas so retriable steps finish after the single point-of-no-return."
            }
          ],
          "note": "UUIDv4 random primary keys hammer huge Postgres B-Tree buffer pools via random index page splits; prefer UUIDv7 or Snowflake.",
          "diagram": {
            "title": "64-Bit Snowflake Distributed ID Structure",
            "kind": "Bit Allocation",
            "type": "layers",
            "tiers": [
              {
                "name": "Sign (1 bit)",
                "items": [
                  "Always 0 (Positive 64-bit signed int)"
                ]
              },
              {
                "name": "Timestamp (41 bits)",
                "items": [
                  "Milliseconds since custom epoch (~69 years)"
                ]
              },
              {
                "name": "Node ID (10 bits)",
                "items": [
                  "5 bits Datacenter + 5 bits Worker (1,024 nodes)"
                ],
                "highlight": true
              },
              {
                "name": "Sequence (12 bits)",
                "items": [
                  "4,096 sequential IDs per ms per machine"
                ]
              }
            ]
          },
          "table": {
            "headers": [
              "ID Strategy",
              "Size",
              "B-Tree Insert Locality",
              "Coordination Required?"
            ],
            "rows": [
              [
                "Auto-Increment BIGINT",
                "64-bit",
                "Excellent (sequential tail)",
                "Single DB sequence bottleneck / exposes count"
              ],
              [
                "Random UUIDv4",
                "128-bit",
                "Poor (random index page splits)",
                "None"
              ],
              [
                "UUIDv7 / Snowflake",
                "128 / 64-bit",
                "Excellent (time-ordered prefix)",
                "None (UUIDv7) / Worker IDs (Snowflake)"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why do time-ordered IDs (Snowflake / UUIDv7) dramatically outperform random UUIDv4 as large SQL primary keys?",
        "options": [
          "UUIDv4 contains letters",
          "Sequential trailing timestamps append into hot rightmost B-Tree index pages rather than thrashing random cold disk pages",
          "Snowflakes disable locks"
        ],
        "answer": 1,
        "explanation": "Index locality keeps the active B-Tree working set compact inside RAM."
      }
    },
    {
      "id": "sd-13",
      "unit": "Real-World System Designs",
      "title": "Design URL Shortener & Global Redirect Service",
      "duration": "14 min",
      "intro": "A classic read-heavy distributed system teaching encoding math, cache absorption, and zero-collision counter generation.",
      "sections": [
        {
          "heading": "100:1 Read-Write Skew & Base62 Encoding",
          "body": "100M new URLs/month (~40 write QPS) versus 10B redirects/month (~4,000+ read QPS). Generate non-colliding short codes via pre-allocated ZooKeeper/DB ID ranges encoded in Base62 (62^7 = 3.5 trillion combinations!), serve 302 redirects (if analytics click tracking matters) from edge Redis + CDN caches.",
          "points": [
            {
              "label": "301 vs 302 Redirect",
              "desc": "301 caches permanently in browsers bypassing click analytics; 302/307 hits your server for telemetry."
            },
            {
              "label": "No Collision Retries",
              "desc": "Distributed range counters guarantee O(1) unique writes without checking Bloom filters or colliding MD5 slices."
            },
            {
              "label": "Abuse Guards",
              "desc": "Scan destination links against Safe Browsing lists and rate-limit creation IPs."
            }
          ],
          "codeTitle": "base62.py",
          "codeLang": "python",
          "code": "ALPHABET = \"0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ\"\n\ndef encode_base62(num: int) -> str:\n    if num == 0: return ALPHABET[0]\n    out = []\n    while num > 0:\n        num, rem = divmod(num, 62)\n        out.append(ALPHABET[rem])\n    return \"\".join(reversed(out))",
          "note": "Encrypt or XOR-scramble sequential IDs before Base62 encoding so competitors cannot trivially count daily signups by incrementing URLs."
        }
      ],
      "quiz": {
        "question": "When should a URL shortener return HTTP 302 instead of HTTP 301?",
        "options": [
          "To shrink URLs",
          "When per-click analytics tracking or destination URL editing is required so browsers do not permanently cache the target",
          "For shorter DNS"
        ],
        "answer": 1,
        "explanation": "301 Cached Permanently tells browsers to bypass the shortener entirely on future clicks."
      }
    },
    {
      "id": "sd-14",
      "unit": "Real-World System Designs",
      "title": "Design Distributed Rate Limiter & API Gateway",
      "duration": "14 min",
      "intro": "Every multi-tenant SaaS edge blocks DDoS floods, brute-force logins, and noisy tenants in under 2 milliseconds per request.",
      "sections": [
        {
          "heading": "Atomic Redis Lua Sliding Window Counter",
          "body": "Simple Redis GET-then-INCR fails race conditions under concurrent requests. Execute Token Bucket or Sliding Window Counter arithmetic atomically inside a single Redis Lua script, fail-open gracefully on brief Redis hiccups (unless auth-critical), and return standard `Retry-After` + `X-RateLimit-Remaining` headers.",
          "points": [
            {
              "label": "Local Token Leases",
              "desc": "Under 500k RPS, gateway nodes batch-fetch 100-token quotas from Redis periodically to cut Redis RTTs 100x."
            },
            {
              "label": "Multi-Tier Limits",
              "desc": "Combine per-IP, per-API-key, and per-route endpoint buckets."
            },
            {
              "label": "Fail-Open Default",
              "desc": "A Redis blip should NOT blackhole 100% of paying customer traffic when the API itself is healthy."
            }
          ],
          "codeTitle": "token_bucket.lua",
          "codeLang": "lua",
          "code": "-- KEYS[1]=bucket key, ARGV[1]=cap, ARGV[2]=rate/sec, ARGV[3]=now_ms\nlocal d = redis.call(\"HMGET\", KEYS[1], \"tokens\", \"ts\")\nlocal tokens = tonumber(d[1]) or tonumber(ARGV[1])\nlocal elapsed = math.max(0, (tonumber(ARGV[3]) - (tonumber(d[2]) or tonumber(ARGV[3]))) / 1000)\ntokens = math.min(tonumber(ARGV[1]), tokens + elapsed * tonumber(ARGV[2]))\nif tokens < 1 then return 0 end\nredis.call(\"HMSET\", KEYS[1], \"tokens\", tokens - 1, \"ts\", ARGV[3])\nreturn 1",
          "note": "Never use plain Naive Fixed Windows at minute boundaries—burst traffic at :59 and :01 allows 2x the intended burst rate."
        }
      ],
      "quiz": {
        "question": "Why execute rate-limit check-and-decrement logic inside a Redis Lua script?",
        "options": [
          "Lua draws UI",
          "Redis executes each Lua script atomically single-threaded, preventing concurrent check-then-update race conditions",
          "Lua skips keys"
        ],
        "answer": 1,
        "explanation": "Atomic read-compute-write in one server command removes TOCTOU overshoots cleanly."
      }
    },
    {
      "id": "sd-15",
      "unit": "Real-World System Designs",
      "title": "Design High-Concurrency Notification System",
      "duration": "15 min",
      "intro": "Notification engines fan out transactional OTPs, marketing digests, Push, SMS, and Email reliably without spamming users or dying on dead carriers.",
      "sections": [
        {
          "heading": "Priority Queues, User Preferences & Deduplication",
          "body": "Isolate latency-sensitive OTPs on dedicated high-priority queues so a 5-million newsletter campaign never delays password-reset codes. Apply preference checks, per-channel rate caps, vendor fallback (Twilio -> Vonage), and notification_id dedup before dispatch.",
          "points": [
            {
              "label": "Strict Lane Isolation",
              "desc": "Separate Critical Transactional (OTP/Fraud) from Bulk Marketing queues/workers completely."
            },
            {
              "label": "Vendor Circuit Breakers",
              "desc": "Route SMS/Email automatically to secondary providers when primary vendor 5xx spikes."
            },
            {
              "label": "Outbox Idempotency",
              "desc": "Track sent event IDs so queue retries never double-send annoying push alerts."
            }
          ],
          "note": "Maintain an immutable audit table storing exact delivery attempts, provider message IDs, and bounce callbacks for customer support.",
          "diagram": {
            "title": "Lane-Isolated Notification Dispatch Architecture",
            "kind": "Queue Topology",
            "type": "flow",
            "steps": [
              {
                "label": "Event Ingest",
                "sub": "Validate + Idempotency ID"
              },
              {
                "label": "Prefs & Rate Cap",
                "sub": "Opt-outs + Dedup window"
              },
              {
                "label": "Priority Queue Split",
                "sub": "OTP High vs Bulk Digests",
                "highlight": true
              },
              {
                "label": "Vendor Circuit Breaker",
                "sub": "Primary → Fallback + DLQ"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why isolate OTP security alerts from promotional marketing emails on completely separate queues and workers?",
        "options": [
          "Promos use larger fonts",
          "Bulk campaigns enqueue millions of slow messages that otherwise starve OTP delivery latency (head-of-line blocking)",
          "SES forbids both"
        ],
        "answer": 1,
        "explanation": "Queue isolation guarantees SLA protection for time-critical authentication flows."
      }
    },
    {
      "id": "sd-16",
      "unit": "Real-World System Designs",
      "title": "Design Real-Time Chat & Presence System (WhatsApp/Slack)",
      "duration": "16 min",
      "intro": "Supporting millions of concurrent WebSocket sockets, reliable offline sync, group fan-out, and presence without battery or server meltdown.",
      "sections": [
        {
          "heading": "Stateful Chat Gateways, Sequence IDs & Presence Heartbeats",
          "body": "Chat servers hold persistent WebSockets mapped in a fast Session Store (`user_id -> gateway_host`). Deliver messages ordered per conversation via server-assigned monotonic `seq_id` (plus client `client_msg_id` for retry dedup) and store multi-device history in partitioned time-ordered tables (Cassandra/ScyllaDB).",
          "points": [
            {
              "label": "Group Size Fan-Out",
              "desc": "Direct push works cleanly up to ~500-member Slack channels; huge broadcast channels switch to pull-on-scroll."
            },
            {
              "label": "Presence Debouncing",
              "desc": "Use 30s heartbeats + short TTL with graceful offline hysteresis to stop flapping green dots on flaky mobile LTE."
            },
            {
              "label": "Offline Sync Cursor",
              "desc": "On reconnect, clients request `messages WHERE conv_id = X AND seq > last_seen_seq`."
            }
          ],
          "codeTitle": "chat_msg.json",
          "codeLang": "json",
          "code": "{\n  \"conv_id\": \"c_8812\",\n  \"seq_id\": 49012,\n  \"client_msg_id\": \"0194b1a2-7c9e-7000-8a11-0f12\",\n  \"sender_id\": \"u_42\",\n  \"text\": \"Deploy verified!\"\n}",
          "note": "Never broadcast 'User Online!' updates simultaneously to 5,000 friends—push presence only to active visible UI friends or poll lazily when opening a chat."
        }
      ],
      "quiz": {
        "question": "Why include both a client-generated `client_msg_id` and a server-assigned monotonic `seq_id` on chat messages?",
        "options": [
          "For UI theme colors",
          "`client_msg_id` prevents duplicate sends on network retries, while server `seq_id` establishes consistent global message ordering across clients",
          "Disables TLS"
        ],
        "answer": 1,
        "explanation": "Two distinct IDs cleanly separate client retry idempotency from authoritative server conversation ordering."
      }
    },
    {
      "id": "sd-17",
      "unit": "Real-World System Designs",
      "title": "Design Personalized News Feed (Fan-Out on Write vs Read)",
      "duration": "15 min",
      "intro": "Social feeds solve the celebrity paradox: naive push slows posting when 50M followers exist, while naive pull melts read queries.",
      "sections": [
        {
          "heading": "Hybrid Fan-Out Architecture",
          "body": "For normal users (<10k followers), precompute and push post IDs asynchronously into followers' cached Redis feed lists on write (Fan-Out on Write -> sub-10ms feed reads!). For mega-celebrities (>100k followers), skip pre-pushing millions of entries and merge celebrity posts on read (Fan-Out on Read).",
          "points": [
            {
              "label": "Post IDs Only in Cache",
              "desc": "Cache lightweight `(post_id, author_id, score)` tuples and hydrate rich text/media separately so edits stay consistent."
            },
            {
              "label": "Cursor Pagination",
              "desc": "Use `(score, post_id)` keyset cursors instead of `OFFSET` to stop duplicate/skipped posts as new items arrive."
            },
            {
              "label": "Two-Stage Ranking",
              "desc": "Fetch top-500 candidate posts fast, then score via ML ranker for personalized top-20 page."
            }
          ],
          "codeTitle": "hybrid_fanout.py",
          "codeLang": "python",
          "code": "CELEBRITY_THRESHOLD = 10_000\n\ndef publish_post(author_id: str, post_id: str, follower_count: int, push_q, celeb_store):\n    if follower_count <= CELEBRITY_THRESHOLD:\n        push_q.enqueue(author_id, post_id)   # Fan-out on write\n    else:\n        celeb_store.append(author_id, post_id) # Merged dynamically on read",
          "note": "Do not store raw author usernames or avatar URLs inside every follower feed copy; store IDs and hydrate via a small shared user profile cache."
        }
      ],
      "quiz": {
        "question": "Why switch from Fan-Out-on-Write to Fan-Out-on-Read exclusively for mega-celebrity accounts?",
        "options": [
          "Celebrities use older phones",
          "Pushing one post synchronously/asynchronously into 50 million individual Redis feeds creates huge write amplification and lag",
          "Redis drops uppercase"
        ],
        "answer": 1,
        "explanation": "Hybrid fan-out preserves instant home feeds for normal connections while eliminating catastrophic celebrity write storms."
      }
    },
    {
      "id": "sd-18",
      "unit": "Real-World System Designs",
      "title": "Design Global File Storage & Sync (Dropbox / Google Drive)",
      "duration": "15 min",
      "intro": "Uploading a 5 GB file after editing 2 lines must transfer kilobytes, not 5 GB—achieved through content-addressed chunking and metadata separation.",
      "sections": [
        {
          "heading": "Block Chunking, Content Hashing & Metadata Sync",
          "body": "Split large files on the client into fixed or rolling-hash 4 MB chunks, SHA-256 hash each block, ask the server which hashes are missing, and upload ONLY modified blocks directly to S3 via presigned URLs. Keep relational ACID metadata (folders, permissions, ordered block manifests, version history) separate from raw binary blocks.",
          "points": [
            {
              "label": "Instant Deduplication",
              "desc": "Identical 100 MB assets uploaded by 1,000 users store blocks once in S3."
            },
            {
              "label": "Delta Uploads",
              "desc": "Editing 1 MB inside a 4 GB VM image re-uploads only the single dirty chunk."
            },
            {
              "label": "Long-Poll / SSE Sync",
              "desc": "Push real-time metadata delta notifications to online desktop clients."
            }
          ],
          "codeTitle": "chunk_manifest.json",
          "codeLang": "json",
          "code": "{\n  \"file_id\": \"f_901\",\n  \"version\": 14,\n  \"chunks\": [\"sha256:88a1...\", \"sha256:9f2c...\", \"sha256:1b44...\"]\n}",
          "note": "Never proxy multi-gigabyte file uploads through stateless REST API pods—use presigned S3 multipart uploads directly from client to object store."
        }
      ],
      "quiz": {
        "question": "How does block-level chunking + SHA-256 content addressing save massive bandwidth when syncing large edited files?",
        "options": [
          "Compresses zip headers",
          "Clients query existing block hashes and upload ONLY changed chunks instead of the whole file",
          "Disables versioning"
        ],
        "answer": 1,
        "explanation": "Content-addressed chunks give instant delta uploads, resumability, and global storage deduplication."
      }
    },
    {
      "id": "sd-19",
      "unit": "Real-World System Designs",
      "title": "Design Video Streaming Platform (YouTube / Netflix)",
      "duration": "15 min",
      "intro": "Global video platforms combine heavy asynchronous DAG transcoding pipelines with adaptive bitrate CDN delivery.",
      "sections": [
        {
          "heading": "Segmented ABR (HLS/DASH) & Multi-Tier CDNs",
          "body": "Never stream raw monolithic `.mp4` files. Transcode uploads asynchronously in parallel GOP chunks across multiple codecs (H.264, VP9, AV1) and resolutions (360p to 4K), slicing into 2-6 second segments indexed by HLS/DASH playlists so players switch bitrates mid-playback as user Wi-Fi fluctuates.",
          "points": [
            {
              "label": "Pre-Warm Edge POPs",
              "desc": "Push trending new releases to regional Open Connect / CDN edge appliances overnight."
            },
            {
              "label": "GOP Parallel Transcode",
              "desc": "Split 1-hour uploads into 2-minute GOP chunks encoded across 30 workers in parallel."
            },
            {
              "label": "Per-Title Encoding",
              "desc": "Allocate higher bitrates to fast sports motion and low bitrates to flat cartoons."
            }
          ],
          "codeTitle": "abr_manifest.m3u8",
          "codeLang": "text",
          "code": "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=800000,RESOLUTION=640x360\n360p/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080\n1080p/index.m3u8",
          "note": "Optimize storage costs by storing rare long-tail unpopular videos only in fewer master encodings, caching only hot bitrates globally."
        }
      ],
      "quiz": {
        "question": "Why slice videos into 2-6 second segmented chunks across multiple resolutions (HLS/DASH)?",
        "options": [
          "Improves audio pitch",
          "Players seamlessly switch bitrate up/down on segment boundaries as network bandwidth fluctuates without rebuffering",
          "Prevents CDNs caching"
        ],
        "answer": 1,
        "explanation": "Adaptive Bitrate Streaming keeps startup fast and minimizes mid-video stalls over variable mobile networks."
      }
    },
    {
      "id": "sd-20",
      "unit": "Real-World System Designs",
      "title": "Design Geospatial Dispatch Engine (Uber / DoorDash)",
      "duration": "16 min",
      "intro": "Matching moving drivers to nearby riders across entire cities requires spatial indexing that updates tens of thousands of locations per second.",
      "sections": [
        {
          "heading": "Geohash, QuadTree & Uber H3 Hexagonal Grids",
          "body": "Standard SQL `WHERE lat BETWEEN ... AND lng BETWEEN ...` breaks down at scale. Spatial indexes (H3 hexagons, S2 cells, Geohashes) map 2D coordinates onto 1D cell IDs stored in fast in-memory geospatial indices (Redis/custom cell servers) receiving 3-5 second driver GPS pings.",
          "points": [
            {
              "label": "H3 Hexagons",
              "desc": "Hexagons have uniform center-to-neighbor distances without the corner distortions of square grids."
            },
            {
              "label": "Atomic Driver Lock",
              "desc": "Assign a ride dispatch exclusively inside a short lease/state check so two riders never book the same car."
            },
            {
              "label": "ETA Routing Matrix",
              "desc": "Filter top-20 H3 nearby drivers first, then refine exact drive-time ETA via road-graph routing."
            }
          ],
          "codeTitle": "driver_ping.json",
          "codeLang": "json",
          "code": "{\n  \"driver_id\": \"d_519\",\n  \"h3_res8\": \"8828308281fffff\",\n  \"lat\": 37.7749,\n  \"lng\": -122.4194,\n  \"status\": \"AVAILABLE\"\n}",
          "note": "Driver GPS pings are high-churn ephemeral state—buffer history into cold S3/Parquet asynchronously rather than executing heavy Postgres UPDATEs every 3 seconds per car."
        }
      ],
      "quiz": {
        "question": "Why do geospatial dispatch systems prefer Uber H3 hexagonal cells over square grids?",
        "options": [
          "Squares forbid floating point",
          "Every neighboring hexagon shares an identical center-to-center distance, simplifying smooth radius search rings",
          "Hexagons compress PNGs"
        ],
        "answer": 1,
        "explanation": "Uniform neighbor geometry removes diagonal corner skew when querying expanding rings around a pickup point."
      }
    },
    {
      "id": "sd-21",
      "unit": "Real-World System Designs",
      "title": "Design Payment Ledger & Idempotent Checkout",
      "duration": "16 min",
      "intro": "Financial systems allow ZERO lost transactions, ZERO silent double charges, and ZERO mutable balance overwrites—everything builds on immutable double-entry ledgers.",
      "sections": [
        {
          "heading": "Double-Entry Accounting, Serializability & PSP Webhooks",
          "body": "Store every financial movement as balanced immutable Debit + Credit ledger entries summing strictly to zero (`sum(debits) == sum(credits)`). Wrap state transitions behind `Idempotency-Key` locks and SERIALIZABLE/row-locked DB transactions, and reconcile asynchronously with external Payment Service Provider settlement files.",
          "points": [
            {
              "label": "Integer Minor Units",
              "desc": "Store amounts in `cents` (`BIGINT`) + ISO currency code—NEVER float/double!"
            },
            {
              "label": "Immutable Ledger",
              "desc": "Correct mistakes via offsetting refund/adjustment entries, never `UPDATE` or `DELETE` posted lines."
            },
            {
              "label": "Async Reconciliation",
              "desc": "Nightly batch compares internal ledger records against Stripe/bank settlement reports to flag penny mismatches."
            }
          ],
          "codeTitle": "ledger_entry.sql",
          "codeLang": "sql",
          "code": "-- Every transfer records symmetric debit and credit rows atomically\nINSERT INTO ledger_entries (tx_id, account_id, delta_cents)\nVALUES ('tx_100', 'buyer_wallet', -5000),\n       ('tx_100', 'merchant_payable', +5000);",
          "note": "Always enforce `Idempotency-Key` tied to request payload hash—reusing the same key with a different dollar amount must fail HTTP 422."
        }
      ],
      "quiz": {
        "question": "Why must financial systems forbid `UPDATE` on historical balance rows and use append-only double-entry ledgers instead?",
        "options": [
          "Updates are deprecated SQL",
          "Append-only debit/credit entries guarantee full auditability, non-repudiation, and exact balance verification at any point in time",
          "LEDGER disables RAM"
        ],
        "answer": 1,
        "explanation": "Every dollar has an immutable trail explaining exactly how balances reached their state."
      }
    },
    {
      "id": "sd-22",
      "unit": "Real-World System Designs",
      "title": "Design Distributed Search Engine & Typeahead Autocomplete",
      "duration": "15 min",
      "intro": "Returning ranked autocomplete suggestions in <50ms per keystroke and full-text hits across billions of pages requires inverted indexes and prefix tries.",
      "sections": [
        {
          "heading": "Inverted Indexes, Scatter-Gather & Top-K Prefix Tries",
          "body": "Full-text engines tokenize, normalize, and store inverted indexes (`term -> sorted docID posting lists`) ranked by BM25 across sharded index nodes (Scatter-Gather). Typeahead autocomplete precomputes top-10 weighted completions directly at each Trie prefix node so lookups finish in O(len(prefix)) RAM!",
          "points": [
            {
              "label": "Debounce + Client Cache",
              "desc": "Debounce typing 150ms and cache recent prefix responses locally to slash QPS."
            },
            {
              "label": "Async Index Refresh",
              "desc": "Update Trie weights via daily/hourly log aggregation streams rather than blocking writes per keystroke."
            },
            {
              "label": "Hybrid Filtering",
              "desc": "Combine inverted term intersections + numeric metadata skip lists cleanly."
            }
          ],
          "codeTitle": "trie_topk.py",
          "codeLang": "python",
          "code": "class TypeaheadTrie:\n    def __init__(self):\n        self.root = {\"children\": {}, \"top\": []}\n    def query(self, prefix: str) -> list[str]:\n        node = self.root\n        for ch in prefix.lower():\n            node = node[\"children\"].get(ch)\n            if not node:\n                return []\n        return node[\"top\"]",
          "note": "Never traverse an entire 100k-child subtree at query time during autocomplete—pre-store top 10 completions inside every prefix node offline."
        }
      ],
      "quiz": {
        "question": "Why store the precomputed top-K terms directly at each Trie prefix node in a fast typeahead engine?",
        "options": [
          "Saves offline cron",
          "Eliminates walking deep subtrees on every keystroke, guaranteeing O(prefix_length) constant-time read latency",
          "Compresses UTF-8"
        ],
        "answer": 1,
        "explanation": "Precomputing popular completions shifts subtree sorting from user keystroke path into offline batch builders."
      }
    },
    {
      "id": "sd-23",
      "unit": "Real-World System Designs",
      "title": "Design Real-Time Analytics & ClickHouse Metrics Pipeline",
      "duration": "15 min",
      "intro": "Ingesting 1 million events per second and powering sub-second dashboard rollups demands streaming ingestion, hyperloglog sketches, and columnar storage.",
      "sections": [
        {
          "heading": "Streaming Aggregation, Columnar Stores & Approximate Sketches",
          "body": "Buffer raw clicks/logs through Kafka into Flink/columnar OLAP engines (ClickHouse/Druid/Pinot) sorted by `(tenant_id, metric, timestamp)`. Compute exact counts via pre-aggregated materialized views and count unique visitors across billions of events in kilobytes using HyperLogLog.",
          "points": [
            {
              "label": "Time-Window Rollups",
              "desc": "Downsample raw 1s events into 1m and 1h summary tables after 7 days to slash storage 100x."
            },
            {
              "label": "HyperLogLog (HLL)",
              "desc": "Estimates billion-scale unique cardinality with ~1% error using just a few KB of memory."
            },
            {
              "label": "Pre-Aggregated Views",
              "desc": "Dashboards query compact materialized rollups rather than scanning raw event logs on load."
            }
          ],
          "codeTitle": "rollup_mv.sql",
          "codeLang": "sql",
          "code": "CREATE MATERIALIZED VIEW metrics_1m ENGINE = SummingMergeTree()\nORDER BY (tenant_id, endpoint, minute) AS\nSELECT tenant_id, endpoint, toStartOfMinute(ts) AS minute, count() AS hits\nFROM raw_events GROUP BY tenant_id, endpoint, minute;",
          "note": "Columnar OLAP databases hate thousands of tiny single-row INSERTs—always micro-batch inserts in chunks of 1,000-50,000 rows."
        }
      ],
      "quiz": {
        "question": "Why use HyperLogLog instead of an exact `COUNT(DISTINCT user_id)` HashSet across 1 billion streaming events?",
        "options": [
          "SQL lacks DISTINCT",
          "Tracking a billion exact IDs takes tens of GB of RAM per window, whereas HLL tracks ~1%-accurate uniques in ~1.5-12 KB",
          "HLL disables joins"
        ],
        "answer": 1,
        "explanation": "Probabilistic sketches merge cleanly across parallel workers and fit inside cache easily."
      }
    },
    {
      "id": "sd-24",
      "unit": "Real-World System Designs",
      "title": "Design Collaborative Real-Time Document Editor (CRDTs/OT)",
      "duration": "15 min",
      "intro": "Multiple offline or concurrent users typing on the same paragraph simultaneously must converge mathematically onto identical document text.",
      "sections": [
        {
          "heading": "CRDTs vs Operational Transformation (OT)",
          "body": "Operational Transformation (OT, Google Docs) routes character edits through a central authoritative server transforming concurrent index offsets. CRDTs (Conflict-free Replicated Data Types, Figma/Yjs) attach unique fractional/Lamport identifiers to elements so concurrent edits commute cleanly even peer-to-peer or offline.",
          "points": [
            {
              "label": "State Vectors",
              "desc": "Compact vector clocks track which peer edits a client has seen for fast delta sync on reconnect."
            },
            {
              "label": "Presence Channel",
              "desc": "Broadcast ephemeral colored cursor positions over unreliable WebSocket messages without persisting cursor history in DB."
            },
            {
              "label": "Snapshot + Op Log",
              "desc": "Compact thousands of character ops periodically into immutable document snapshots."
            }
          ],
          "note": "Garbage-collect tombstones carefully only once all offline clients or snapshots compact past older sequence epochs.",
          "table": {
            "headers": [
              "Sync Model",
              "Conflict Resolution",
              "Offline Support",
              "Memory Footprint"
            ],
            "rows": [
              [
                "Operational Transformation (OT)",
                "Central server transforms concurrent indices",
                "Hard (needs complex server rebase)",
                "Compact document array"
              ],
              [
                "CRDT (Yjs / Automerge)",
                "Deterministic commutative element IDs",
                "Native multi-master & offline",
                "Higher tombstone metadata overhead"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "What mathematical guarantee defines a Conflict-free Replicated Data Type (CRDT)?",
        "options": [
          "Zero RAM use",
          "Any replicas receiving the same set of updates in any order converge deterministically to the exact same state",
          "Single-writer lock"
        ],
        "answer": 1,
        "explanation": "Commutative, associative, idempotent merge rules make central conflict coordination optional."
      }
    },
    {
      "id": "sd-25",
      "unit": "Real-World System Designs",
      "title": "Design Distributed Task Scheduler & Cron Platform",
      "duration": "14 min",
      "intro": "Executing millions of delayed webhooks and scheduled jobs reliably requires partitioning time buckets and leasing safely.",
      "sections": [
        {
          "heading": "Polling Buckets, Timing Wheels & Worker Leases",
          "body": "Instead of running `SELECT * FROM jobs WHERE run_at <= NOW()` scanning huge tables on one thread, bucket future jobs into minute/hour time partitions or Redis ZSETs by epoch timestamp, partition queues across coordinator workers, and protect execution via DB status transitions (`PENDING -> RUNNING` with lease expiry).",
          "points": [
            {
              "label": "Minute Partitions",
              "desc": "Partition schedule tables by `minute_bucket` so each poll reads only the active small slice."
            },
            {
              "label": "Lease Reclaim",
              "desc": "A watchdog re-queues jobs stuck in `RUNNING` past heartbeat expiry when a worker dies."
            },
            {
              "label": "Skip-Locked Fetch",
              "desc": "Use PostgreSQL `FOR UPDATE SKIP LOCKED` on moderate-scale queues to eliminate worker lock contention cleanly."
            }
          ],
          "codeTitle": "claim_job.sql",
          "codeLang": "sql",
          "code": "UPDATE jobs\nSET status = 'RUNNING', lease_until = NOW() + INTERVAL '5 minutes'\nWHERE id = (\n  SELECT id FROM jobs\n  WHERE status = 'PENDING' AND run_at <= NOW()\n  ORDER BY run_at LIMIT 1\n  FOR UPDATE SKIP LOCKED\n)\nRETURNING *;",
          "note": "Never mix sub-second real-time webhooks with bloated multi-hour batch jobs in the exact same unprioritized worker queue."
        }
      ],
      "quiz": {
        "question": "What does `FOR UPDATE SKIP LOCKED` achieve when 20 workers poll a Postgres job table concurrently?",
        "options": [
          "Deletes jobs",
          "Workers immediately skip rows currently locked by sibling workers instead of blocking sequentially on locks",
          "Sorts alphabetically"
        ],
        "answer": 1,
        "explanation": "Skipping locked rows turns Postgres queues into fast contention-free concurrent dispensers."
      }
    },
    {
      "id": "sd-26",
      "unit": "Real-World System Designs",
      "title": "Design Large-Scale Web Crawler & Dedup Pipeline",
      "duration": "14 min",
      "intro": "Crawling billions of pages safely balances politeness per host, spider-trap avoidance, and low-RAM URL deduplication.",
      "sections": [
        {
          "heading": "Front/Back Politeness Queues & Bloom Filters",
          "body": "Never hammer one small site with 1,000 concurrent threads—partition the URL Frontier into per-domain Back Queues enforcing `robots.txt` crawl-delays and host locks, while Priority Front Queues balance freshness. Deduplicate billions of seen URLs with RocksDB/Bloom filters and catch near-duplicate content via SimHash.",
          "points": [
            {
              "label": "Host Politeness",
              "desc": "One worker pulls only 1 URL per host every N seconds across back queues."
            },
            {
              "label": "Spider Traps",
              "desc": "Cap URL depth, query parameters, and calendar loops to defeat infinite auto-generated links."
            },
            {
              "label": "DNS Cache",
              "desc": "Run a local async DNS cache so millions of URLs do not overwhelm upstream resolvers."
            }
          ],
          "codeTitle": "simhash_dist.py",
          "codeLang": "python",
          "code": "def hamming_dist(h1: int, h2: int) -> int:\n    return (h1 ^ h2).bit_count()\n\n# Small Hamming distance (e.g. <= 3 on 64-bit SimHash) detects near-duplicate HTML pages",
          "note": "Always fetch and honor `robots.txt` cleanly with cached TTL and an honest User-Agent contact URL."
        }
      ],
      "quiz": {
        "question": "Why does a scalable web crawler split its URL Frontier into Front (priority) and Back (per-host) queues?",
        "options": [
          "To skip HTML parsing",
          "Enforces strict per-domain rate politeness regardless of how high-priority URLs are scheduled",
          "Compresses images"
        ],
        "answer": 1,
        "explanation": "Per-host queues guarantee only one slow polite request hits a single origin server at a time."
      }
    },
    {
      "id": "sd-27",
      "unit": "Distributed Coordination & Reliability",
      "title": "Circuit Breakers, Bulkheads & Adaptive Load Shedding",
      "duration": "15 min",
      "intro": "Retries during an outage create thundering retry storms (metastable failures) unless bounded with backoff, jitter, and fast circuit tripping.",
      "sections": [
        {
          "heading": "Stopping Retry Storms & Cascading Failures",
          "body": "If Database A slows down and three upstream API layers each retry 3 times immediately, load multiplies 3x3x3 = 27x at the exact worst moment! Protect every boundary with timeouts, Exponential Backoff + Full Jitter, Circuit Breakers (Closed -> Open -> Half-Open), Thread/Semaphore Bulkheads, and strict server-side Retry Budgets.",
          "points": [
            {
              "label": "Bulkhead Isolation",
              "desc": "Give slow optional recommendations a bounded pool of 20 sockets so outages never starve checkout threads."
            },
            {
              "label": "Priority Shedding",
              "desc": "Under extreme overload, shed analytics/background traffic first while keeping checkout requests flowing."
            },
            {
              "label": "Retry Budget",
              "desc": "Cap total retries below ~10% of active throughput."
            }
          ],
          "codeTitle": "backoff_jitter.py",
          "codeLang": "python",
          "code": "import random\n\ndef full_jitter_delay(attempt: int, base: float = 0.1, cap: float = 10.0) -> float:\n    ceil = min(cap, base * (2 ** attempt))\n    return random.uniform(0.0, ceil)",
          "note": "Never retry 4xx client errors (400, 401, 403, 404) or non-idempotent requests lacking an Idempotency-Key."
        }
      ],
      "quiz": {
        "question": "Why add random Full Jitter to exponential backoff retries?",
        "options": [
          "Randomizes payloads",
          "Spreads synchronized retry waves smoothly over time instead of hammering recovering servers in lockstep spikes",
          "Shortens HTTP headers"
        ],
        "answer": 1,
        "explanation": "Deterministic 2s, 4s, 8s retries across 10,000 clients create repeating synchronized traffic walls."
      }
    },
    {
      "id": "sd-28",
      "unit": "Distributed Coordination & Reliability",
      "title": "Event Sourcing, CQRS & Change Data Capture (CDC)",
      "duration": "15 min",
      "intro": "Separating write-optimized transactional logs from read-optimized materialized projections unlocks extreme query flexibility and auditability.",
      "sections": [
        {
          "heading": "Command Query Responsibility Segregation (CQRS)",
          "body": "Write commands validate invariants against normalized relational state (or an append-only event stream), while asynchronous CDC consumers project specialized read views into Elasticsearch (search), Redis (hot profiles), and ClickHouse (analytics).",
          "points": [
            {
              "label": "When NOT to Event-Source",
              "desc": "Do not wrap simple CRUD tables in full Event Sourcing prematurely—schema evolution and replay migrations add heavy cognitive cost."
            },
            {
              "label": "CQRS + CDC Sweet Spot",
              "desc": "Keep Postgres clean as source of truth and tail WAL CDC updates to sync search/analytics asynchronously."
            },
            {
              "label": "Read-After-Write UX",
              "desc": "Update client optimistic cache immediately when eventual read views lag by 50ms."
            }
          ],
          "note": "Always version event schemas carefully using Protobuf/Avro/JSON backward compatibility rules so old projections never break.",
          "diagram": {
            "title": "CQRS + Change Data Capture (CDC) Projection Pipeline",
            "kind": "Data Architecture",
            "type": "flow",
            "steps": [
              {
                "label": "Command API",
                "sub": "Validate business rules"
              },
              {
                "label": "ACID Write DB",
                "sub": "Normalized source of truth",
                "highlight": true
              },
              {
                "label": "Debezium WAL Stream",
                "sub": "Zero dual-write locks"
              },
              {
                "label": "Kafka Event Bus",
                "sub": "Ordered entity partitions"
              },
              {
                "label": "Read Projections",
                "sub": "Search / Redis / ClickHouse"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What common headache does tailing Postgres WAL via CDC (CQRS projection) solve cleanly?",
        "options": [
          "Eliminates TLS",
          "Keeps Postgres as a simple ACID write truth while syncing specialized Search/OLAP read models reliably without dual writes",
          "Removes primary keys"
        ],
        "answer": 1,
        "explanation": "The WAL log cleanly drives asynchronous eventual projections into search and cache systems."
      }
    },
    {
      "id": "sd-29",
      "unit": "Distributed Coordination & Reliability",
      "title": "Service Discovery, Sidecars & Zero-Downtime Upgrades",
      "duration": "14 min",
      "intro": "Dynamic autoscaling clusters change node IPs continuously; traffic planes must discover healthy peers within seconds.",
      "sections": [
        {
          "heading": "Client-Side Discovery, Service Mesh & Connection Pools",
          "body": "In HTTP/2 and gRPC, opening one long-lived TCP connection to a DNS L4 VIP sends every subsequent stream to ONE lucky pod unless L7 multiplexing (Envoy sidecar or gRPC client-side resolver + xDS) balances per-RPC across backend pod endpoints!",
          "points": [
            {
              "label": "HTTP/2 Pinning Trap",
              "desc": "Persistent HTTP/2 TCP streams ignore round-robin DNS after initial handshake unless rotated or L7-balanced."
            },
            {
              "label": "Max Connection Age",
              "desc": "Set gRPC `max_connection_age` (e.g. 5m) so clients periodically rebalance across newly scaled pods."
            },
            {
              "label": "Graceful Draining",
              "desc": "Emit HTTP/2 `GOAWAY` frames cleanly before shutting down workers."
            }
          ],
          "note": "Watch out for uneven CPU on gRPC microservices behind standard Kubernetes ClusterIP—headless DNS + client load balancing or Envoy solves it immediately.",
          "diagram": {
            "title": "HTTP/2 L4 Connection Pinning vs L7 Envoy Per-RPC Load Balancing",
            "kind": "Mesh Topology",
            "type": "graph",
            "width": 680,
            "height": 215,
            "nodeRadius": 23,
            "nodes": [
              {
                "id": "CLI",
                "x": 85,
                "y": 108,
                "label": "Caller",
                "sub": "HTTP/2",
                "highlight": true
              },
              {
                "id": "L7",
                "x": 280,
                "y": 108,
                "label": "Envoy",
                "sub": "L7 Proxy",
                "highlight": true
              },
              {
                "id": "P1",
                "x": 530,
                "y": 46,
                "label": "Pod 1",
                "highlight": true
              },
              {
                "id": "P2",
                "x": 530,
                "y": 108,
                "label": "Pod 2",
                "highlight": true
              },
              {
                "id": "P3",
                "x": 530,
                "y": 170,
                "label": "Pod 3",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "CLI",
                "to": "L7",
                "weight": "1 TCP",
                "directed": true,
                "highlight": true
              },
              {
                "from": "L7",
                "to": "P1",
                "weight": "RPC 1",
                "directed": true,
                "highlight": true
              },
              {
                "from": "L7",
                "to": "P2",
                "weight": "RPC 2",
                "directed": true,
                "highlight": true
              },
              {
                "from": "L7",
                "to": "P3",
                "weight": "RPC 3",
                "directed": true,
                "highlight": true
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why can HTTP/2 or gRPC microservices overload a single pod behind a simple L4 TCP load balancer?",
        "options": [
          "gRPC disables threads",
          "HTTP/2 multiplexes hundreds of concurrent RPCs down one long-lived TCP connection instead of opening new round-robin sockets",
          "JSON blocks TCP"
        ],
        "answer": 1,
        "explanation": "Once L4 picks a single TCP backend, every multiplexed L7 RPC stays pinned there until balanced at L7 or rotated."
      }
    },
    {
      "id": "sd-30",
      "unit": "Real-World System Designs",
      "title": "Design Global CDN & Edge Cache Invalidation",
      "duration": "14 min",
      "intro": "Serving static bundles and dynamic HTML globally relies on hierarchical Edge/Mid-Tier Origin Shield caching and fast tag purges.",
      "sections": [
        {
          "heading": "Origin Shielding, Surrogate Keys & Cache-Busting",
          "body": "Without an Origin Shield tier, cache misses across 200 global Edge POPs hit your origin DB 200 times instead of once. Pair immutable hashed asset URLs (`app.8a2f.js` cached 1 year) with Surrogate-Key tag invalidation (`product:42`) for instant API/page purges across POPs.",
          "points": [
            {
              "label": "Collapsed Forwarding",
              "desc": "Coalesce simultaneous cache misses at the Edge POP before touching origin."
            },
            {
              "label": "Origin Shield",
              "desc": "Insert one shared regional mid-tier cache layer between 200 Edge POPs and origin servers."
            },
            {
              "label": "Vary Header Hygiene",
              "desc": "Never `Vary: User-Agent`—thousands of browser UA variations shatter cache hit ratio down to <5%."
            }
          ],
          "codeTitle": "cdn_headers.txt",
          "codeLang": "text",
          "code": "Cache-Control: public, max-age=60, s-maxage=3600, stale-while-revalidate=300\nSurrogate-Key: category-ai course-sd",
          "note": "Keep `Cache-Control` private/no-store strictly enforced on authenticated user-specific JSON endpoints so shared proxies never cache private responses."
        }
      ],
      "quiz": {
        "question": "Why does `Vary: User-Agent` destroy CDN cache hit ratios?",
        "options": [
          "Browsers ignore Vary",
          "Thousands of distinct OS/browser version strings create thousands of duplicate unshared cache keys for identical content",
          "Breaks TLS"
        ],
        "answer": 1,
        "explanation": "Normalize only minimal needed keys (`Accept-Encoding`) in Vary headers."
      }
    },
    {
      "id": "sd-31",
      "unit": "Real-World System Designs",
      "title": "Design High-Throughput AI Inference & RAG Platform",
      "duration": "15 min",
      "intro": "Designing modern AI backends fuses classic distributed systems (queues, caching, quotas) with GPU VRAM scheduling and streaming token delivery.",
      "sections": [
        {
          "heading": "KV Prefix Affinity Routing & Async Token Streaming",
          "body": "Standard random load balancing sends multi-turn chat turns to different vLLM GPU replicas, invalidating warm prompt KV caches on every turn! Route requests with session/prefix-aware consistent hashing onto warm GPU workers while enforcing token-per-minute quotas and semantic fallback tiers.",
          "points": [
            {
              "label": "Prefix-Aware Routing",
              "desc": "Hash `(system_prompt + conversation_id)` to send follow-up chat turns to the GPU node already holding its KV prefix."
            },
            {
              "label": "Separate Prefill & Decode",
              "desc": "Disaggregate compute-heavy prefill GPUs from memory-bandwidth decode GPUs at massive cluster scale."
            },
            {
              "label": "Token Rate Limits",
              "desc": "Count estimated input + max output tokens alongside raw RPM."
            }
          ],
          "note": "Never buffer an entire 800-token LLM completion before responding to the user—stream tokens via SSE immediately so perceived Time-to-First-Token stays under 500ms.",
          "diagram": {
            "title": "Prefix-Aware LLM Serving & Hybrid Retrieval Architecture",
            "kind": "AI Infrastructure",
            "type": "layers",
            "tiers": [
              {
                "name": "Edge / Stream UI",
                "items": [
                  "SSE Token Stream",
                  "Cancellation Handle",
                  "Client Auth"
                ]
              },
              {
                "name": "AI Gateway",
                "items": [
                  "TPM + Cost Rate Limits",
                  "Secret & PII Guardrails",
                  "Tenant ACL Check"
                ],
                "highlight": true
              },
              {
                "name": "Prefix-Hashed Router",
                "items": [
                  "Consistent Hash(Prefix)",
                  "Semantic Cache Check",
                  "Fallback Routing"
                ]
              },
              {
                "name": "GPU Serving Pool",
                "items": [
                  "vLLM PagedAttention KV",
                  "Continuous Batching",
                  "Hybrid Vector + BM25 Index"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why route multi-turn chat or agent requests using consistent hashing on conversation/prefix keys onto LLM GPU workers?",
        "options": [
          "Saves GPU power cords",
          "Preserves warm GPU HBM KV-cache blocks from earlier turns, slashing Time-to-First-Token dramatically",
          "Removes tokenization"
        ],
        "answer": 1,
        "explanation": "Reusing computed KV states avoids re-running expensive prompt prefill on every turn."
      }
    },
    {
      "id": "sd-32",
      "unit": "Real-World System Designs",
      "title": "Design Multi-Tenant Webhook Delivery Engine",
      "duration": "14 min",
      "intro": "Delivering outgoing SaaS webhooks safely must absorb slow customer endpoints without starving healthy tenants or opening SSRF holes.",
      "sections": [
        {
          "heading": "Tenant Fairness, HMAC Signing & Dead Endpoint Suspension",
          "body": "One tenant's broken server timing out in 30 seconds will fill global worker pools unless per-tenant concurrency queues isolate traffic. Sign every webhook with timestamped HMAC-SHA256 headers against replay attacks, block private/internal SSRF IPs, and auto-pause endpoints failing 5 days straight.",
          "points": [
            {
              "label": "Tenant Concurrency Caps",
              "desc": "Cap active in-flight HTTP deliveries per tenant_id (e.g., max 20 sockets)."
            },
            {
              "label": "Timestamped HMAC",
              "desc": "Sign `t=<unix_ts>.<raw_body>` so receivers reject replays older than 5 minutes."
            },
            {
              "label": "Strict 5s Delivery Timeout",
              "desc": "Force customer receivers to acknowledge quickly with 202 Accepted and process work on their own queues."
            }
          ],
          "codeTitle": "webhook_sig.py",
          "codeLang": "python",
          "code": "import hmac, hashlib, time\n\ndef build_sig_header(secret: bytes, body: bytes) -> str:\n    ts = int(time.time())\n    signed = f\"{ts}.\".encode() + body\n    digest = hmac.new(secret, signed, hashlib.sha256).hexdigest()\n    return f\"t={ts},v1={digest}\"",
          "note": "Monitor per-tenant delivery queues independently so one enterprise tenant receiving 100k events/sec uses dedicated lanes or token pacing."
        }
      ],
      "quiz": {
        "question": "Why include a Unix timestamp inside the signed HMAC payload of outgoing webhooks?",
        "options": [
          "Shows local timezone",
          "Lets receivers reject old intercepted requests outside a tight 5-minute replay window",
          "Compresses JSON"
        ],
        "answer": 1,
        "explanation": "Checking signature validity AND recent timestamp freshness blocks replay attacks."
      }
    },
    {
      "id": "sd-33",
      "unit": "Distributed Coordination & Reliability",
      "title": "Architectural Decision Framework & Tradeoff Synthesis",
      "duration": "15 min",
      "intro": "System design has no silver bullets—senior engineers justify every component choice with clear constraints, scale numbers, and failure modes.",
      "sections": [
        {
          "heading": "Four-Step Production Architecture Process",
          "body": "Every strong design clarifies (1) functional & scale constraints (QPS, latency SLA, consistency needs, read/write ratio), (2) core API & data schema boundaries, (3) clean simplest baseline first before scaling bottlenecks incrementally, and (4) single-point-of-failure elimination & observability.",
          "points": [
            {
              "label": "Don't Over-Engineer Early",
              "desc": "Start with well-indexed Postgres + Redis before adding Kafka, multi-region CRDTs, and 12 microservices."
            },
            {
              "label": "Follow Data Lifecycle",
              "desc": "Trace writes, reads, cache invalidation, and failure recovery end-to-end."
            },
            {
              "label": "Name Every Tradeoff",
              "desc": "State explicitly what you gain and what complexity/cost each extra box introduces."
            }
          ],
          "note": "Simplicity scales faster than accidental complexity: every network hop or distributed queue you omit is one fewer page at 3 AM.",
          "diagram": {
            "title": "Five-Step Production Architecture Design Process",
            "kind": "Methodology",
            "type": "flow",
            "steps": [
              {
                "label": "1. Clarify Scale",
                "sub": "QPS, SLA & consistency"
              },
              {
                "label": "2. API & Schema",
                "sub": "Contracts + shard keys"
              },
              {
                "label": "3. Clean Baseline",
                "sub": "Simplest end-to-end path",
                "highlight": true
              },
              {
                "label": "4. Scale Bottlenecks",
                "sub": "Replicas, cache, queues"
              },
              {
                "label": "5. Harden Failures",
                "sub": "Retries, DLQ, observability"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "In system design, what should always drive adding caches, read replicas, Kafka, or sharding?",
        "options": [
          "Drawing as many icons as possible",
          "Identified capacity math bottlenecks, SLA targets, or fault-isolation requirements backed by clear tradeoffs",
          "Personal favorite frameworks"
        ],
        "answer": 1,
        "explanation": "Every architectural complexity needs concrete justification in QPS, latency, availability, or durability constraints."
      }
    },
    {
      "id": "sd-34",
      "unit": "Real-World System Designs",
      "title": "Capstone Deep Dive: Multi-Region SaaS Architecture Review",
      "duration": "16 min",
      "intro": "Combine all distributed primitives—routing, sharding, replication, caching, queues, rate limits, and observability—into one coherent global design.",
      "sections": [
        {
          "heading": "Home-Region Pinning for Global SaaS Scale",
          "body": "When serving customers across North America, Europe, and APAC, full multi-master writes everywhere create cross-ocean consensus latency and conflicts. Instead, route users via a tiny global directory to their pinned Home Region (full local low-latency ACID DB + Redis + Kafka), replicating disaster-recovery snapshots cross-region.",
          "points": [
            {
              "label": "Cell-Based Architecture",
              "desc": "Partition tenants into isolated regional Cells (e.g., 50k tenants/cell) so a bad deployment or noisy DB blasts at most one cell."
            },
            {
              "label": "Global Edge Router",
              "desc": "Maps tenant subdomain/JWT claim to regional Cell endpoint effortlessly."
            },
            {
              "label": "Blast Radius Containment",
              "desc": "Cells remove scaling cliffs cleanly—scale to 10x customers by stamping out identical tested Cells."
            }
          ],
          "note": "Cell-based architecture is how Slack, Shopify, and AWS scale reliably—never let one global table grow infinitely across every tenant.",
          "diagram": {
            "title": "Cell-Based Global Multi-Region SaaS Architecture",
            "kind": "Global Topology",
            "type": "layers",
            "tiers": [
              {
                "name": "Global Edge Router",
                "items": [
                  "Anycast GeoDNS",
                  "Tenant Cell Directory Lookup",
                  "Edge WAF / TLS"
                ]
              },
              {
                "name": "US-Cell-01 (<=50k)",
                "items": [
                  "Stateless API + Redis",
                  "Primary Multi-AZ Postgres",
                  "Dedicated Kafka Cluster"
                ],
                "highlight": true
              },
              {
                "name": "EU-Cell-01 (GDPR)",
                "items": [
                  "Sovereign Frankfurt Stack",
                  "Isolated KMS Keys",
                  "Strict Data Residency"
                ]
              },
              {
                "name": "Disaster Recovery",
                "items": [
                  "Cross-Region Encrypted WAL Snapshots",
                  "Immutable Audit Vault"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why do mega-scale SaaS platforms adopt Cell-Based Architecture instead of sharing one giant global cluster?",
        "options": [
          "Cells ignore auth",
          "Limits blast radius of outages/bad deploys to a single cell and scales horizontally by stamping identical tested units",
          "Cells avoid backups"
        ],
        "answer": 1,
        "explanation": "Bounded fault isolation plus linear repeatable capacity makes cell architectures vastly easier to reason about and operate."
      }
    }
  ]
};
