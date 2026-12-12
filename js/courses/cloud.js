window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["cloud"] = {
  "id": "cloud",
  "title": "Cloud Computing & DevOps Architecture",
  "icon": "fa-cloud",
  "description": "Master Linux, networking, IAM security, compute primitives, storage, Docker, Kubernetes, Terraform IaC, CI/CD, observability, and zero-downtime cloud architectures.",
  "modules": [
    {
      "id": "cl-01",
      "unit": "Cloud & Networking Foundations",
      "title": "Shared Responsibility, Regions & Availability Zones",
      "duration": "14 min",
      "intro": "Cloud elasticity comes with clear operational boundaries: cloud providers secure the physical fabric while engineering teams secure workloads, identities, and data.",
      "sections": [
        {
          "heading": "Fault Isolation Across Regions, AZs & Edge POPs",
          "body": "An Availability Zone (AZ) is one or more discrete data centers with independent power, cooling, and networking linked via sub-2ms low-latency fiber. A Region contains 3+ AZs separated geographically; multi-AZ active-active survives data-center fire, while multi-region survives regional disasters.",
          "points": [
            {
              "label": "IaaS vs PaaS vs Serverless",
              "desc": "Shifting up the stack trades OS patching control for lower operational toil."
            },
            {
              "label": "Data Residency",
              "desc": "GDPR/HIPAA rules pin data strictly inside designated regions and KMS boundaries."
            },
            {
              "label": "AZ-Aware Traffic",
              "desc": "Keep chatty RPC/cache calls within the same AZ to eliminate cross-AZ bandwidth charges."
            }
          ],
          "codeTitle": "verify_az_spread.sh",
          "codeLang": "bash",
          "code": "# Check node zone spread and list active Availability Zones\naws ec2 describe-availability-zones --query \"AvailabilityZones[*].[ZoneName,State]\" --output table\nkubectl get nodes -L topology.kubernetes.io/zone",
          "note": "Cross-AZ data transfer silently inflates cloud bills on high-throughput Kafka and microservice clusters unless zone-aware routing is enabled.",
          "table": {
            "headers": [
              "Cloud Tier",
              "Provider Owns",
              "Engineering Team Owns",
              "Typical Stack"
            ],
            "rows": [
              [
                "IaaS",
                "Hardware, Hypervisor, Networking",
                "Guest OS patches, Runtime, App, Data",
                "EC2 / Compute Engine VMs"
              ],
              [
                "Containers / CaaS",
                "Cluster Fabric & Managed Nodes",
                "Docker images, Pod specs, Mesh, Data",
                "EKS / GKE / ECS Fargate"
              ],
              [
                "PaaS / Serverless",
                "OS, Scaling, Runtime Patching",
                "Function handlers, IAM perms, Schema",
                "Cloud Run / AWS Lambda"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "What failure does deploying across multiple Availability Zones within one Region protect against?",
        "options": [
          "Human DROP TABLE mistakes",
          "Power, cooling, or network outage in an entire single data-center facility",
          "SQL injection"
        ],
        "answer": 1,
        "explanation": "AZs isolate physical facility faults while maintaining low-latency synchronous or semi-synchronous links."
      }
    },
    {
      "id": "cl-02",
      "unit": "Cloud & Networking Foundations",
      "title": "Linux Internals: Processes, Namespaces & Cgroups",
      "duration": "15 min",
      "intro": "Every cloud VM, container, and serverless worker runs on Linux primitives controlling process isolation, memory limits, and I/O scheduling.",
      "sections": [
        {
          "heading": "What Containers Actually Are Under the Hood",
          "body": "Containers are not lightweight VMs—they are ordinary Linux processes constrained by kernel Namespaces (hiding PIDs, network stacks, mounts, and users) and Cgroups v2 (capping CPU shares and RSS memory ceilings so OOM killer targets the container instead of crashing the node).",
          "points": [
            {
              "label": "PID / Net / Mount Namespaces",
              "desc": "Each container sees its own eth0 interface, loopback, and PID 1."
            },
            {
              "label": "Cgroups OOM Kill",
              "desc": "Allocating past memory.max triggers SIGKILL (exit code 137)."
            },
            {
              "label": "File Descriptors",
              "desc": "High-concurrency proxies must raise ulimit -n above default 1024."
            }
          ],
          "codeTitle": "sys_inspect.sh",
          "codeLang": "bash",
          "code": "ss -tulnp            # Listening TCP/UDP sockets and owning PIDs\nulimit -n            # Max open file descriptors\ndmesg -T | grep -i oom",
          "note": "Exit code 137 inside Kubernetes almost always points to Cgroup OOMKill—never raise replicas before checking container memory limits."
        }
      ],
      "quiz": {
        "question": "Which Linux kernel mechanisms provide container isolation and CPU/memory enforcement respectively?",
        "options": [
          "Systemd and bash",
          "Namespaces (isolation) and Cgroups (resource caps)",
          "Swap and cron"
        ],
        "answer": 1,
        "explanation": "Namespaces restrict what a process can see; control groups limit what hardware resources it can consume."
      }
    },
    {
      "id": "cl-03",
      "unit": "Cloud & Networking Foundations",
      "title": "VPCs, Subnets, CIDR Math & NAT Gateways",
      "duration": "15 min",
      "intro": "Virtual Private Clouds isolate cloud workloads into private RFC 1918 IPv4/IPv6 ranges partitioned into public and private subnets.",
      "sections": [
        {
          "heading": "Route Tables, IGW & Public vs Private Tiers",
          "body": "A subnet becomes public strictly when its route table sends 0.0.0.0/0 to an Internet Gateway (IGW). Application servers and databases live in private subnets without public IPs, reaching external registries outbound via NAT Gateway or VPC Endpoints.",
          "points": [
            {
              "label": "CIDR Sizing",
              "desc": "/16 gives 65,536 IPs for a VPC; /24 gives 256 IPs (~251 usable after cloud reservations)."
            },
            {
              "label": "VPC Endpoints / PrivateLink",
              "desc": "Route S3/ECR traffic directly over internal backbone, avoiding expensive NAT Gateway per-GB fees."
            },
            {
              "label": "Zero Peering Overlap",
              "desc": "Allocate non-overlapping CIDRs across prod/staging/partner VPCs from day one."
            }
          ],
          "codeTitle": "vpc_cli_audit.sh",
          "codeLang": "bash",
          "code": "# Verify private route tables point to NAT / Gateway Endpoint (no direct IGW route)\naws ec2 describe-route-tables --filters \"Name=vpc-id,Values=vpc-0a1b2c3d\" \\\n  --query \"RouteTables[*].{ID:RouteTableId,Routes:Routes[*].[DestinationCidrBlock,GatewayId,NatGatewayId]}\"",
          "note": "Pulling multi-gigabyte ML Docker images through a NAT Gateway instead of a VPC Gateway Endpoint drains budget needlessly.",
          "diagram": {
            "title": "Production VPC Isolation (Public Ingress vs Private Workloads)",
            "kind": "VPC Topology",
            "type": "layers",
            "tiers": [
              {
                "name": "Internet / Edge",
                "items": [
                  "DNS Route53",
                  "Internet Gateway (IGW)",
                  "WAF / Shield"
                ]
              },
              {
                "name": "Public Subnets (/24)",
                "items": [
                  "Application Load Balancer",
                  "NAT Gateway (Outbound Only)"
                ]
              },
              {
                "name": "Private App Subnets",
                "items": [
                  "Kubernetes / API Nodes",
                  "Worker Queues"
                ],
                "highlight": true
              },
              {
                "name": "Isolated Data Subnets",
                "items": [
                  "Multi-AZ Postgres",
                  "Redis Cluster",
                  "S3 VPC Endpoint"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What defines a subnet as 'public' inside a cloud VPC?",
        "options": [
          "Its CIDR starts with 192",
          "Its route table has a default 0.0.0.0/0 route to an Internet Gateway",
          "It uses IPv6"
        ],
        "answer": 1,
        "explanation": "Cloud route tables dictate whether packets exit through an IGW or stay internal/NATed."
      }
    },
    {
      "id": "cl-04",
      "unit": "Cloud & Networking Foundations",
      "title": "Security Groups, NACLs, Firewalls & Zero-Trust Mesh",
      "duration": "14 min",
      "intro": "Defense-in-depth networking filters packet flows at host, subnet, and identity-verified mTLS layers.",
      "sections": [
        {
          "heading": "Stateful Security Groups vs Stateless NACLs",
          "body": "Security Groups act as stateful instance-level allowlists (if inbound port 443 is permitted, return response traffic is allowed automatically). Network ACLs filter at subnet boundaries statelessly—requiring explicit ephemeral outbound rules (1024-65535)—useful primarily for broad DENY blocks.",
          "points": [
            {
              "label": "SG Chaining",
              "desc": "Allow DB port 5432 inbound ONLY from the backend Security Group ID rather than broad CIDRs."
            },
            {
              "label": "Default Deny",
              "desc": "Never open SSH (22) or DB ports to 0.0.0.0/0; use SSM Session Manager or bastion VPN."
            },
            {
              "label": "mTLS Workload Identity",
              "desc": "Authenticate service-to-service traffic with short-lived SPIFFE/X.509 certificates regardless of IP."
            }
          ],
          "codeTitle": "zero_trust_sg.tf",
          "codeLang": "hcl",
          "code": "resource \"aws_vpc_security_group_ingress_rule\" \"db_from_app\" {\n  security_group_id            = aws_security_group.postgres.id\n  referenced_security_group_id = aws_security_group.api.id\n  from_port                    = 5432\n  to_port                      = 5432\n  ip_protocol                  = \"tcp\"\n}",
          "note": "Referencing Security Group IDs dynamically handles auto-scaling pods and instances without rewriting firewall IPs.",
          "table": {
            "headers": [
              "Control",
              "Evaluation Scope",
              "Stateful?",
              "Supports Explicit Deny?"
            ],
            "rows": [
              [
                "Security Group",
                "ENI / Instance / Pod level",
                "Yes (return traffic auto-allowed)",
                "No (Allowlist rules only)"
              ],
              [
                "Network ACL",
                "Subnet boundary ingress/egress",
                "No (must allow ephemeral 1024-65535)",
                "Yes (ordered rule numbers)"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "How do Security Groups differ from Network ACLs?",
        "options": [
          "NACLs inspect HTTP JSON",
          "Security Groups are stateful (allow-only); NACLs are stateless and allow explicit deny rules",
          "Security Groups block internal IPs"
        ],
        "answer": 1,
        "explanation": "Stateful rules automatically permit return packets for allowed inbound connections."
      }
    },
    {
      "id": "cl-05",
      "unit": "Cloud & Networking Foundations",
      "title": "DNS Routing, Anycast CDNs & TLS Termination",
      "duration": "14 min",
      "intro": "Global traffic routing steers users to the lowest-latency healthy edge POP and terminates encrypted TLS close to the browser.",
      "sections": [
        {
          "heading": "Latency Routing, TTLs & Edge Caching",
          "body": "Anycast announces identical edge IP prefixes from dozens of global POPs so BGP routes visitors to the nearest POP cleanly. During migrations, lower DNS TTLs (e.g., 60s) days in advance because resolvers cache stale records until TTL expiration.",
          "points": [
            {
              "label": "ALBs vs NLBs",
              "desc": "Application Load Balancers inspect L7 HTTP paths/headers; NLBs forward ultra-fast L4 TCP at millions of RPS."
            },
            {
              "label": "TLS Offloading",
              "desc": "Terminate public TLS at the CDN/ALB using managed ACME certificates and auto-renewal."
            },
            {
              "label": "Stale-While-Revalidate",
              "desc": "Serve cached edge HTML instantaneously while refreshing upstream asynchronously."
            }
          ],
          "codeTitle": "dig_trace.sh",
          "codeLang": "bash",
          "code": "dig +short A api.globalx.example\nopenssl s_client -connect api.globalx.example:443 -servername api.globalx.example </dev/null 2>/dev/null | openssl x509 -noout -dates",
          "note": "Always automate TLS certificate rotation; expired leaf certificates remain one of the most avoidable P0 outages."
        }
      ],
      "quiz": {
        "question": "Why lower DNS TTL from 24 hours down to 60 seconds 24+ hours BEFORE cutting over a production load balancer?",
        "options": [
          "To encrypt A records",
          "So resolvers drop the old cached 24h TTL before cutover, making failover propagate within ~1 minute",
          "To bypass TLS"
        ],
        "answer": 1,
        "explanation": "Lowering TTL at the last second still leaves recursive resolvers honoring the previous long TTL."
      }
    },
    {
      "id": "cl-06",
      "unit": "Security, IAM & Storage",
      "title": "IAM Policies, AssumeRole, OIDC & Least Privilege",
      "duration": "15 min",
      "intro": "Identity is the new cloud perimeter; short-lived federated tokens eliminate the catastrophic risk of static long-lived API keys.",
      "sections": [
        {
          "heading": "Role Assumption & Short-Lived Federation",
          "body": "Never paste static IAM user access keys into GitHub Secrets or CI runners. Configure OIDC trust policies so CI pipelines exchange short-lived signed JWTs directly for scoped STS tokens, and remember explicit Deny always overrides any Allow in IAM evaluation.",
          "points": [
            {
              "label": "Evaluation Order",
              "desc": "Explicit Deny > Permission Boundary/SCP > Explicit Allow > Default Deny."
            },
            {
              "label": "Resource Scoping",
              "desc": "Pin Resource ARNs and Condition keys rather than writing Action: '*' on '*'."
            },
            {
              "label": "OIDC CI Federation",
              "desc": "Zero static secrets stored in build runners."
            }
          ],
          "codeTitle": "least_priv_iam.json",
          "codeLang": "json",
          "code": "{\n  \"Version\": \"2012-10-17\",\n  \"Statement\": [{\n    \"Effect\": \"Allow\",\n    \"Action\": [\"s3:GetObject\", \"s3:PutObject\"],\n    \"Resource\": \"arn:aws:s3:::globalx-artifacts/builds/*\"\n  }]\n}",
          "note": "Enforce Service Control Policies (SCPs) at the Organization root blocking root-user usage, public S3 ACLs, and CloudTrail tampering.",
          "diagram": {
            "title": "Keyless CI/CD Federation via OIDC -> Short-Lived STS Credentials",
            "kind": "IAM Auth Flow",
            "type": "flow",
            "steps": [
              {
                "label": "CI Job Starts",
                "sub": "Signed OIDC JWT minted"
              },
              {
                "label": "Verify Claims",
                "sub": "repo + env:prod checked",
                "highlight": true
              },
              {
                "label": "STS AssumeRole",
                "sub": "15-min temporary token"
              },
              {
                "label": "Deploy Scoped",
                "sub": "Zero static secrets stored"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What happens when an IAM entity matches both an Allow policy and an Explicit Deny policy for the same action?",
        "options": [
          "The newer policy wins",
          "Explicit Deny always wins and blocks the request",
          "It prompts MFA"
        ],
        "answer": 1,
        "explanation": "Cloud IAM engines evaluate explicit denials with absolute precedence over all allow statements."
      }
    },
    {
      "id": "cl-07",
      "unit": "Security, IAM & Storage",
      "title": "Object, Block & File Storage Architecture (S3, EBS, EFS)",
      "duration": "14 min",
      "intro": "Matching access patterns to storage semantics optimizes cost, durability, and IOPS throughput.",
      "sections": [
        {
          "heading": "Choosing the Right Storage Primitive",
          "body": "Object storage (S3/GCS/R2) scales infinitely with 11-nines durability over HTTP, ideal for media, backups, and Parquet data lakes. Block storage (EBS/PD) attaches raw POSIX disk volumes to single instances for low-latency transactional databases.",
          "points": [
            {
              "label": "Presigned URLs",
              "desc": "Let browsers upload multi-GB files directly to S3 without proxying bytes through API servers."
            },
            {
              "label": "Lifecycle Policies",
              "desc": "Automatically transition cold logs to Glacier/Archive tiers after 30-90 days."
            },
            {
              "label": "Shared NFS (EFS)",
              "desc": "Supports concurrent ReadWriteMany mounts across pods with slightly higher latency."
            }
          ],
          "codeTitle": "s3_lifecycle.json",
          "codeLang": "json",
          "code": "{\n  \"Rules\": [{\n    \"ID\": \"archive-old-logs\",\n    \"Status\": \"Enabled\",\n    \"Filter\": { \"Prefix\": \"logs/\" },\n    \"Transitions\": [{ \"Days\": 30, \"StorageClass\": \"STANDARD_IA\" }],\n    \"Expiration\": { \"Days\": 365 }\n  }]\n}",
          "note": "Enable S3 Object Versioning and Block Public Access at the account level on critical asset buckets.",
          "table": {
            "headers": [
              "Storage Type",
              "Interface",
              "Scaling & Attach",
              "Best Workload Fit"
            ],
            "rows": [
              [
                "Object (S3 / GCS)",
                "HTTPS REST API",
                "Virtually unlimited, global regions",
                "Media uploads, static sites, Parquet lakes, backups"
              ],
              [
                "Block (EBS / PD)",
                "Raw NVMe / POSIX",
                "Single AZ attached volume",
                "Relational DBs, Kafka broker disks, boot volumes"
              ],
              [
                "File (EFS / Filestore)",
                "NFS v4 shared mount",
                "Multi-AZ ReadWriteMany pods",
                "Legacy shared CMS files, ML shared datasets"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "How should web apps let users upload 2 GB video files without saturating backend API memory?",
        "options": [
          "Base64-encode inside JSON POST",
          "Generate a short-lived Presigned PUT URL so the client uploads straight to Object Storage",
          "Store blobs in Redis"
        ],
        "answer": 1,
        "explanation": "Presigned uploads bypass app servers completely while retaining strict server-authorized size/type/prefix rules."
      }
    },
    {
      "id": "cl-08",
      "unit": "Security, IAM & Storage",
      "title": "KMS Encryption, Envelope Keys & Secrets Managers",
      "duration": "14 min",
      "intro": "Encrypting data at rest and rotating database credentials automatically limits blast radius if disks or logs are compromised.",
      "sections": [
        {
          "heading": "Envelope Encryption & Secret Rotation",
          "body": "Never send gigabytes of data directly to a hardware KMS over network calls. Envelope encryption generates a fast local Data Encryption Key (DEK) to encrypt the payload, encrypts the DEK itself with a master KMS Customer Managed Key (CMK), and stores the wrapped DEK alongside ciphertext.",
          "points": [
            {
              "label": "CMK Key Policies",
              "desc": "Separate duties so DBAs manage RDS instances while security owns KMS decrypt grants."
            },
            {
              "label": "Zero Repo Secrets",
              "desc": "Inject DB passwords and API keys at runtime from Vault/Secrets Manager, rotated every 30 days."
            },
            {
              "label": "In-Transit TLS 1.3",
              "desc": "Enforce encrypted connections even between internal microservices and managed databases."
            }
          ],
          "note": "Never bake secrets into Docker image ENV instructions or layers—they live permanently in image manifest history.",
          "diagram": {
            "title": "Cloud KMS Envelope Encryption Workflow",
            "kind": "Crypto Flow",
            "type": "flow",
            "steps": [
              {
                "label": "KMS Master CMK",
                "sub": "GenerateDataKey (HSM)"
              },
              {
                "label": "Plaintext DEK",
                "sub": "256-bit key held in RAM",
                "highlight": true
              },
              {
                "label": "AES-256-GCM Local",
                "sub": "Encrypt multi-GB payload fast"
              },
              {
                "label": "Zero RAM + Persist",
                "sub": "Store Ciphertext + Wrapped DEK"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why does envelope encryption wrap a local Data Encryption Key (DEK) with a KMS key instead of sending whole files to KMS?",
        "options": [
          "KMS lacks AES",
          "Avoids 4 KB payload limits and network bottlenecks while keeping master key roots safely inside HSMs",
          "Removes IV nonces"
        ],
        "answer": 1,
        "explanation": "Bulk AES encryption stays local at RAM speed while KMS only touches tiny 256-bit DEKs."
      }
    },
    {
      "id": "cl-09",
      "unit": "Security, IAM & Storage",
      "title": "Managed Databases, Read Replicas & Backups",
      "duration": "15 min",
      "intro": "Cloud relational databases offload failovers, backups, and minor patching while demanding careful sizing of connection pools and storage IOPS.",
      "sections": [
        {
          "heading": "Multi-AZ Failover vs Read Replicas & Point-in-Time Recovery",
          "body": "Synchronous Multi-AZ standbys guarantee zero data loss on host failure (failover via DNS update in ~30-60s). Asynchronous read replicas scale read-heavy analytics horizontally, accepting slight replication lag—never read just-written orders from a lagging replica.",
          "points": [
            {
              "label": "Connection Pooling",
              "desc": "Use PgBouncer / RDS Proxy in front of Serverless/autoscaling APIs so connection spikes do not exhaust Postgres RAM."
            },
            {
              "label": "WAL PITR",
              "desc": "Automated snapshots + continuous WAL archiving allow restoring down to any exact second."
            },
            {
              "label": "Tested Restores",
              "desc": "Run automated monthly restore drills; an untested backup is an unverified assumption."
            }
          ],
          "codeTitle": "rds_guardrails.sql",
          "codeLang": "sql",
          "code": "SET statement_timeout = '5s';\nSET lock_timeout = '2s';\n-- Prevent runaway analytical scans or DDL locks from starving OLTP traffic",
          "note": "During schema migrations, set tight lock_timeout so ALTER TABLE waits fail fast rather than queuing hundreds of writes behind them."
        }
      ],
      "quiz": {
        "question": "Why place PgBouncer or RDS Proxy between Lambda functions and Postgres?",
        "options": [
          "To convert SQL to Mongo",
          "Serverless concurrency spikes open hundreds of TCP connections that otherwise overwhelm Postgres per-process memory",
          "To disable WAL logs"
        ],
        "answer": 1,
        "explanation": "Connection poolers multiplex thousands of short client sockets onto dozens of warm backend Postgres connections."
      }
    },
    {
      "id": "cl-10",
      "unit": "Security, IAM & Storage",
      "title": "Cloud Compliance, Audit Trails & FinOps Cost Controls",
      "duration": "14 min",
      "intro": "Governance automation prevents runaway spend shocks and leaves immutable forensic trails of every API call.",
      "sections": [
        {
          "heading": "CloudTrail, Resource Tagging & Unit Economics",
          "body": "CloudTrail logs every control-plane API call (who created IAM roles, modified security groups, or deleted buckets). Strict cost allocation tags (team, env, service) let teams track cost per 1,000 requests and trigger Slack budget alerts before billing spikes compound.",
          "points": [
            {
              "label": "Budget Anomaly Alerts",
              "desc": "Configure automated alerts on 20% daily spend deviations to catch NAT loops or misconfigured autoscalers."
            },
            {
              "label": "Right-Sizing & Spot",
              "desc": "Use Graviton ARM instances (~20-40% cheaper) and Spot nodes for fault-tolerant batch/worker pools."
            },
            {
              "label": "Immutable Audit S3",
              "desc": "Stream CloudTrail logs to a separate centralized security account with Object Lock."
            }
          ],
          "codeTitle": "tag_policy.tf",
          "codeLang": "hcl",
          "code": "locals {\n  common_tags = {\n    Service     = \"globalx-api\"\n    Environment = var.env\n    Owner       = \"platform-eng\"\n    CostCenter  = \"core-saas\"\n  }\n}",
          "note": "Never leave orphan unattached EBS volumes, idle NAT Gateways, or forgotten GPU dev boxes running overnight without auto-shutdown schedules."
        }
      ],
      "quiz": {
        "question": "Why centralize CloudTrail logs in a locked dedicated Security AWS/GCP account?",
        "options": [
          "To speed up builds",
          "So even an attacker compromising a workload account cannot delete or rewrite audit history",
          "To compress YAML"
        ],
        "answer": 1,
        "explanation": "Cross-account write-once storage protects forensic integrity during incident response."
      }
    },
    {
      "id": "cl-11",
      "unit": "Compute, Docker & Orchestration",
      "title": "Compute Primitives: VMs, Spot, Containers & Serverless",
      "duration": "14 min",
      "intro": "Choosing the right compute abstraction balances cold-start latency, GPU/RAM ratios, utilization, and operational complexity.",
      "sections": [
        {
          "heading": "Matching Workloads to Execution Tiers",
          "body": "Always-on high-throughput APIs cost far less on long-running containers or Reserved/Savings-Plan VMs than per-millisecond Serverless Lambdas. Serverless shines for spiky webhooks, async cron triggers, and unpredictable intermittent bursts.",
          "points": [
            {
              "label": "Spot / Preemptible VMs",
              "desc": "Save 60-80% on stateless batch queues and CI runners by handling 2-minute eviction notices cleanly."
            },
            {
              "label": "Autoscaling Groups",
              "desc": "Scale horizontally on CPU/request queue depth rather than vertically rebooting giant boxes."
            },
            {
              "label": "Zero Cold-Start Paths",
              "desc": "Keep latency-sensitive checkout APIs warm on container orchestrators."
            }
          ],
          "codeTitle": "ec2_compute_cli.sh",
          "codeLang": "bash",
          "code": "# Check current Spot interruption rates and Graviton ARM instance pricing\naws ec2 describe-spot-price-history --instance-types c7g.large \\\n  --product-descriptions \"Linux/UNIX\" --max-items 5",
          "note": "Benchmark total monthly cost across Lambda vs Fargate/ECS vs Kubernetes before migrating steady high-RPS APIs to serverless.",
          "table": {
            "headers": [
              "Compute Option",
              "Cold Start",
              "Pricing Model",
              "Best Production Role"
            ],
            "rows": [
              [
                "Reserved / Savings VMs",
                "None (always on)",
                "Up to 45-60% fixed commit discount",
                "Steady-state core APIs & databases"
              ],
              [
                "Spot / Preemptible Nodes",
                "1-2m node spin",
                "60-80% discount (2m eviction notice)",
                "Stateless queues, CI workers, batch ETL"
              ],
              [
                "Managed Containers (EKS/ECS)",
                "Seconds",
                "vCPU + Memory per running task",
                "Microservices needing custom runtimes/gRPC"
              ],
              [
                "Serverless Functions",
                "50ms - 800ms",
                "Per invocation + GB-second",
                "Spiky webhooks, cron triggers, async glues"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "What workload pattern is Spot / Preemptible compute BEST suited for?",
        "options": [
          "Single-node primary PostgreSQL",
          "Fault-tolerant stateless workers, CI builds, and checkpointable batch jobs",
          "Critical payment master ledger"
        ],
        "answer": 1,
        "explanation": "Spot capacity can be reclaimed on short notice, so stateless/idempotent queue consumers safely capture the steep discount."
      }
    },
    {
      "id": "cl-12",
      "unit": "Compute, Docker & Orchestration",
      "title": "Docker Architecture, Layer Caching & Multi-Stage Builds",
      "duration": "15 min",
      "intro": "Bloated container images waste registry bandwidth, slow autoscaling pod pulls, and pack unnecessary compilers with CVEs into production.",
      "sections": [
        {
          "heading": "Slim Distroless Images & Optimal Layer Order",
          "body": "Docker caches image layers top-down; place OS dependencies and lockfile installs BEFORE copying application source code so code edits skip slow dependency reinstalls. Multi-stage builds compile binaries/assets in stage 1 and copy only runtime artifacts into a minimal non-root final stage.",
          "points": [
            {
              "label": ".dockerignore",
              "desc": "Exclude .git, node_modules, caches, and .env files from build context uploads."
            },
            {
              "label": "Non-Root USER",
              "desc": "Always drop root privileges inside final runtime containers."
            },
            {
              "label": "Multi-Stage Size Cut",
              "desc": "Go/Rust/Node images shrink from ~1 GB SDKs down to 20-100 MB minimal images."
            }
          ],
          "codeTitle": "Dockerfile",
          "codeLang": "dockerfile",
          "code": "FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM node:22-alpine\nWORKDIR /app\nUSER node\nCOPY --from=builder --chown=node:node /app/dist ./dist\nCOPY --from=builder --chown=node:node /app/node_modules ./node_modules\nCMD [\"node\", \"dist/server.js\"]",
          "note": "Never copy `.env` or SSH keys into early Dockerfile stages and delete them later—prior layers still persist inside the image tarballs."
        }
      ],
      "quiz": {
        "question": "Why copy package.json and run npm ci BEFORE copying full source code in a Dockerfile?",
        "options": [
          "Docker forbids copying folders first",
          "Editing application code will reuse the cached dependency layer instead of re-downloading packages",
          "It shrinks RAM"
        ],
        "answer": 1,
        "explanation": "Ordering slowly changing layers (OS deps -> package manifests) ahead of fast-changing source maximizes CI build cache hits."
      }
    },
    {
      "id": "cl-13",
      "unit": "Compute, Docker & Orchestration",
      "title": "Container Registries, Image Signing & Vulnerability Scans",
      "duration": "14 min",
      "intro": "Supply-chain security ensures production clusters run ONLY cryptographically verified, patched images built cleanly from trusted CI.",
      "sections": [
        {
          "heading": "Immutable Digests, SBOMs & Trivy/Cosign",
          "body": "Mutable tags like `:latest` or `:v1` silently drift between deployments and break rollback guarantees. Deploy using immutable SHA-256 image digests, generate Software Bills of Materials (SBOM), scan base layers with Trivy/Grype in CI, and sign images with Sigstore Cosign.",
          "points": [
            {
              "label": "Pin Base Digests",
              "desc": "Track exact digests rather than floating ':latest' tags in production manifests."
            },
            {
              "label": "Zero-Shell Distroless",
              "desc": "Eliminating curl/sh/apt inside prod containers blocks post-exploit attacker living-off-the-land."
            },
            {
              "label": "Admission Policies",
              "desc": "Verify image signatures right before Kubernetes schedules a pod."
            }
          ],
          "codeTitle": "scan_sign.sh",
          "codeLang": "bash",
          "code": "trivy image --severity CRITICAL,HIGH --exit-code 1 ghcr.io/globalx/api@sha256:abc123\ncosign verify ghcr.io/globalx/api@sha256:abc123",
          "note": "Automated weekly base-image rebuilds pick up upstream OpenSSL/glibc CVE patches even when application code didn't change."
        }
      ],
      "quiz": {
        "question": "Why deploy Kubernetes pods using immutable SHA-256 digests instead of ':latest' tags?",
        "options": [
          "Digests run faster CPUs",
          "Tags can be overwritten silently, causing nodes to run mismatched builds and breaking deterministic rollbacks",
          "Tags ignore TLS"
        ],
        "answer": 1,
        "explanation": "Cryptographic digests pin exact immutable filesystem contents forever."
      }
    },
    {
      "id": "cl-14",
      "unit": "Compute, Docker & Orchestration",
      "title": "Kubernetes Core: Pods, Deployments & Control Plane",
      "duration": "16 min",
      "intro": "Kubernetes is a declarative control loop continuously reconciling actual cluster state toward your desired YAML specifications.",
      "sections": [
        {
          "heading": "Control Plane Architecture & Reconciliation",
          "body": "The API Server validates desired specs stored in etcd; the Scheduler binds unscheduled Pods to healthy worker nodes based on resource requests and affinities; kubelet on each node drives container runtime execution and reports health back.",
          "points": [
            {
              "label": "Declarative State",
              "desc": "You declare 'replicas: 4'; Deployment + ReplicaSet controllers continuously replace crashed Pods."
            },
            {
              "label": "Immutable Pods",
              "desc": "Pods are cattle, not pets—never SSH in to patch state; replace the deployment image cleanly."
            },
            {
              "label": "etcd Consensus",
              "desc": "Cluster state consistency relies on Raft quorum across odd numbers (3 or 5) of control-plane nodes."
            }
          ],
          "codeTitle": "deployment.yaml",
          "codeLang": "yaml",
          "code": "apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: globalx-api\nspec:\n  replicas: 3\n  selector:\n    matchLabels: { app: globalx-api }\n  template:\n    metadata:\n      labels: { app: globalx-api }\n    spec:\n      containers:\n        - name: api\n          image: ghcr.io/globalx/api:v1.4.2\n          ports: [{ containerPort: 8080 }]",
          "note": "Never create bare standalone Pods directly in production—always wrap workloads in Deployments, StatefulSets, or Jobs.",
          "diagram": {
            "title": "Kubernetes Control Plane & Worker Reconciliation Loop",
            "kind": "Cluster Architecture",
            "type": "layers",
            "tiers": [
              {
                "name": "Control Plane",
                "items": [
                  "kube-apiserver",
                  "etcd Consensus Store",
                  "Scheduler & Controllers"
                ],
                "highlight": true
              },
              {
                "name": "Ingress & Service Plane",
                "items": [
                  "Gateway / Ingress Controller",
                  "CoreDNS",
                  "kube-proxy / Cilium eBPF"
                ]
              },
              {
                "name": "Worker Nodes",
                "items": [
                  "kubelet Daemon",
                  "containerd Runtime",
                  "Application Pods (Non-Root)"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Which Kubernetes component stores the cluster's authoritative desired and current state?",
        "options": [
          "kube-proxy",
          "etcd via kube-apiserver",
          "coredns"
        ],
        "answer": 1,
        "explanation": "All controllers read and write cluster objects exclusively through the API server backed by etcd."
      }
    },
    {
      "id": "cl-15",
      "unit": "Compute, Docker & Orchestration",
      "title": "Kubernetes Networking: Services, Ingress & Gateway API",
      "duration": "15 min",
      "intro": "Pods get ephemeral IPs on every restart; Kubernetes Services and Ingress provide stable DNS discovery and L7 HTTP routing.",
      "sections": [
        {
          "heading": "ClusterIP, LoadBalancer & Gateway Routing",
          "body": "A ClusterIP Service assigns one stable virtual IP backed dynamically by healthy endpoints matching its label selector, resolved automatically by CoreDNS (<svc>.<ns>.svc.cluster.local). Gateway API and Ingress controllers route external HTTPS hostnames and paths into internal ClusterIP services.",
          "points": [
            {
              "label": "ClusterIP",
              "desc": "Internal-only stable virtual IP + DNS for microservice-to-microservice calls."
            },
            {
              "label": "NetworkPolicies",
              "desc": "By default K8s lets every pod talk to every pod—add NetworkPolicies to isolate namespaces."
            },
            {
              "label": "Headless Services",
              "desc": "ClusterIP: None returns direct pod A records for stateful Raft/Kafka peer discovery."
            }
          ],
          "codeTitle": "service_gateway.yaml",
          "codeLang": "yaml",
          "code": "apiVersion: v1\nkind: Service\nmetadata:\n  name: globalx-api\nspec:\n  type: ClusterIP\n  selector: { app: globalx-api }\n  ports:\n    - port: 80\n      targetPort: 8080",
          "note": "Verify pods pass readiness probes before blaming Services—Kubernetes automatically pulls failing pods out of Service endpoint slices.",
          "diagram": {
            "title": "Kubernetes Packet Path: External HTTPS to Ephemeral Pods",
            "kind": "Service Routing",
            "type": "flow",
            "steps": [
              {
                "label": "Cloud L7 ALB / TLS",
                "sub": "Terminate HTTPS edge"
              },
              {
                "label": "Ingress / Gateway",
                "sub": "Host + Path route match"
              },
              {
                "label": "ClusterIP Service",
                "sub": "Stable DNS + Virtual IP",
                "highlight": true
              },
              {
                "label": "Ready Pod Endpoints",
                "sub": "Excludes failing /ready pods"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why don't microservices talk directly to each other using Pod IP addresses?",
        "options": [
          "Pod IPs block TCP",
          "Pods are ephemeral and get new IPs whenever rescheduled or autoscaled; Services give stable DNS",
          "Services encrypt HTTP"
        ],
        "answer": 1,
        "explanation": "Service names stay constant while kube-proxy/Cilium updates backing pod endpoints transparently."
      }
    },
    {
      "id": "cl-16",
      "unit": "Compute, Docker & Orchestration",
      "title": "Probes, Resource Requests/Limits & HPA Autoscaling",
      "duration": "16 min",
      "intro": "Misconfigured health probes and missing CPU/memory requests are the leading causes of cascading Kubernetes outages.",
      "sections": [
        {
          "heading": "Startup, Readiness & Liveness Probes",
          "body": "Readiness stops sending traffic during GC pauses or cold startup until healthy; Liveness kills stuck deadlocked containers (never tie Liveness to external DB availability or DB blips will reboot your entire API fleet simultaneously!).",
          "points": [
            {
              "label": "Requests vs Limits",
              "desc": "Scheduler places pods using Requests; set Memory Request == Limit for guaranteed QoS, and omit harsh CPU Limits when noisy-neighbor isn't an issue to stop CFS throttling."
            },
            {
              "label": "PodDisruptionBudget",
              "desc": "Guarantee minAvailable replicas remain online during node upgrades."
            },
            {
              "label": "HPA + KEDA",
              "desc": "Autoscale pods based on CPU, RPS, or Kafka/SQS queue depth."
            }
          ],
          "codeTitle": "probes.yaml",
          "codeLang": "yaml",
          "code": "resources:\n  requests: { cpu: \"250m\", memory: \"512Mi\" }\n  limits:   { memory: \"512Mi\" }\nreadinessProbe:\n  httpGet: { path: /ready, port: 8080 }\n  periodSeconds: 5\nlivenessProbe:\n  httpGet: { path: /live, port: 8080 }\n  periodSeconds: 15",
          "note": "Never check downstream Postgres/Redis inside /live (livenessProbe); keep /live checking internal process health and check dependencies inside /ready."
        }
      ],
      "quiz": {
        "question": "What goes wrong if your Kubernetes livenessProbe queries PostgreSQL?",
        "options": [
          "Pods gain extra CPU",
          "A brief 10-second DB failover kills and reboot-loops every healthy API pod simultaneously",
          "Probes turn off DNS"
        ],
        "answer": 1,
        "explanation": "Liveness should restart deadlocked app processes; readiness should pause traffic when dependencies degrade."
      }
    },
    {
      "id": "cl-17",
      "unit": "Compute, Docker & Orchestration",
      "title": "StatefulSets, Helm Charts & Kustomize",
      "duration": "15 min",
      "intro": "Stateful workloads require stable network identities and persistent volumes, while YAML configuration requires clean environment parameterization.",
      "sections": [
        {
          "heading": "Ordered Identity & Packaging Hygiene",
          "body": "Unlike Deployments, StatefulSets assign deterministic ordinal hostnames (db-0, db-1) bound to dedicated PersistentVolumeClaims so restarts reattach to the exact same storage. Kustomize overlays cleanly patch base manifests across dev/staging/prod without template explosion.",
          "points": [
            {
              "label": "StatefulSets",
              "desc": "Ideal for Zookeeper, etcd, Kafka, and single-region clustered stores."
            },
            {
              "label": "Managed vs Self-Hosted",
              "desc": "Prefer cloud-managed RDS/Redis unless team size justifies dedicated DBA/SRE paging."
            },
            {
              "label": "Kustomize vs Helm",
              "desc": "Use Helm for installing third-party charts (Prometheus/Nginx) and Kustomize for first-party service overlays."
            }
          ],
          "codeTitle": "kustomization.yaml",
          "codeLang": "yaml",
          "code": "apiVersion: kustomize.config.k8s.io/v1beta1\nkind: Kustomization\nresources: [../../base]\nimages:\n  - name: ghcr.io/globalx/api\n    newTag: v1.4.2",
          "note": "Check `helm template` or `kubectl diff` in CI pull requests so engineers see rendered YAML changes before apply."
        }
      ],
      "quiz": {
        "question": "How does a StatefulSet maintain identity across pod restarts unlike a Deployment?",
        "options": [
          "It freezes CPU",
          "It gives each pod a sticky ordinal name (app-0, app-1) paired with its own dedicated PVC storage claim",
          "It disables Readiness"
        ],
        "answer": 1,
        "explanation": "Deterministic ordinal naming and per-replica PersistentVolumeClaims preserve identity and disk attachment."
      }
    },
    {
      "id": "cl-18",
      "unit": "Infrastructure as Code & CI/CD",
      "title": "Terraform Core: State, Providers, Modules & Locking",
      "duration": "15 min",
      "intro": "ClickOps consoles drift silently and break disaster recovery; Infrastructure as Code versions cloud topology like software.",
      "sections": [
        {
          "heading": "Remote State Locking & Plan-Before-Apply",
          "body": "Terraform compares declarative HCL code against a state file mapping config to real cloud resource IDs. Store state in encrypted remote object storage with locking so two teammates never apply conflicting changes simultaneously.",
          "points": [
            {
              "label": "terraform plan",
              "desc": "Always inspect planned creates, updates, and scary red `-/+` force-replacements before applying."
            },
            {
              "label": "Reusable Modules",
              "desc": "Encapsulate company-approved VPC, ECS, and RDS security defaults into versioned modules."
            },
            {
              "label": "prevent_destroy",
              "desc": "Guard production databases and S3 buckets against accidental deletion."
            }
          ],
          "codeTitle": "backend.tf",
          "codeLang": "hcl",
          "code": "terraform {\n  required_version = \">= 1.9.0\"\n  backend \"s3\" {\n    bucket       = \"globalx-tf-state\"\n    key          = \"prod/network/terraform.tfstate\"\n    region       = \"us-east-1\"\n    encrypt      = true\n    use_lockfile = true\n  }\n}",
          "note": "Never edit Terraform state manually or keep `.tfstate` in git (it often contains plaintext sensitive outputs and causes merge corruption)."
        }
      ],
      "quiz": {
        "question": "What risk does remote Terraform state locking eliminate?",
        "options": [
          "DNS latency",
          "Concurrent terraform apply runs racing and corrupting cloud state",
          "Docker layer bloat"
        ],
        "answer": 1,
        "explanation": "State locking serializes mutations so only one pipeline modifies infrastructure at a time."
      }
    },
    {
      "id": "cl-19",
      "unit": "Infrastructure as Code & CI/CD",
      "title": "Drift Detection, Secrets in IaC & Environment Promotion",
      "duration": "14 min",
      "intro": "Keeping staging and production in sync requires disciplined state boundaries and zero console hotfixes.",
      "sections": [
        {
          "heading": "Directory Separation vs Workspaces & Ephemeral Inputs",
          "body": "Isolate prod, staging, and blast-radius layers (network, data, compute) into separate state files so a buggy microservice deploy never puts production databases or VPC routing at risk during `plan`.",
          "points": [
            {
              "label": "Layer State Split",
              "desc": "Separate foundational VPC/KMS state from frequently deployed app services."
            },
            {
              "label": "Scheduled Drift Check",
              "desc": "Run daily read-only `terraform plan -detailed-exitcode` jobs alerting on manual console drift."
            },
            {
              "label": "No Hardcoded Passwords",
              "desc": "Read secrets via Secrets Manager data sources or external dynamic providers instead of tfvars."
            }
          ],
          "codeTitle": "drift_check.sh",
          "codeLang": "bash",
          "code": "terraform init -input=false\nterraform plan -detailed-exitcode -input=false\n# Exit 0 = clean, Exit 1 = error, Exit 2 = drift detected",
          "note": "If an engineer makes an emergency console fix at 3 AM, immediately capture it back into Terraform (`terraform import` or HCL update) the next morning."
        }
      ],
      "quiz": {
        "question": "Why split Terraform state into separate VPC/Database/App state files instead of one giant root state?",
        "options": [
          "HCL forbids >50 lines",
          "Limits blast radius, speeds up plans, and prevents app teams from accidentally touching core networking/DBs",
          "Saves S3 bytes"
        ],
        "answer": 1,
        "explanation": "Modular state boundaries enforce team ownership and dramatically shorten plan execution."
      }
    },
    {
      "id": "cl-20",
      "unit": "Infrastructure as Code & CI/CD",
      "title": "CI/CD Pipelines: Caching, Artifact Promotion & Gates",
      "duration": "15 min",
      "intro": "Continuous Delivery builds every artifact ONCE, signs it, verifies it automatically, and promotes that identical artifact across environments.",
      "sections": [
        {
          "heading": "Build Once, Deploy Everywhere",
          "body": "Rebuilding Docker images per environment risks pulling unpinned upstream packages so production differs from what passed staging tests. Build one immutable artifact at commit merge, configure runtime behavior via environment ConfigMaps/Secrets, and promote by digest.",
          "points": [
            {
              "label": "Fast PR Feedback",
              "desc": "Run lint, typecheck, and unit tests in parallel in <5 minutes."
            },
            {
              "label": "Pinned Actions",
              "desc": "Pin third-party GitHub Actions to full commit SHAs to block supply-chain tag hijacking."
            },
            {
              "label": "Artifact Attestation",
              "desc": "Attach SLSA build provenance and SBOM reports to release artifacts."
            }
          ],
          "codeTitle": "ci_promote.yaml",
          "codeLang": "yaml",
          "code": "jobs:\n  verify:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@b4ffde65f46336ab88eb53be808477a3936bae11\n      - run: npm ci && npm test\n      - run: docker build --tag ghcr.io/globalx/app:${{ github.sha }} .",
          "note": "Require branch protection checks + code review before main merges, and keep CI pipelines strictly deterministic.",
          "diagram": {
            "title": "Build-Once Immutable CI/CD Artifact Promotion",
            "kind": "Release Pipeline",
            "type": "flow",
            "steps": [
              {
                "label": "PR Checks",
                "sub": "Lint + Unit Tests"
              },
              {
                "label": "Build & Sign Digest",
                "sub": "Trivy + SBOM + Cosign",
                "highlight": true
              },
              {
                "label": "Deploy Staging",
                "sub": "Verify exact SHA digest"
              },
              {
                "label": "Canary → Prod",
                "sub": "Same digest, new Env"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why should CI build one immutable image for staging and production instead of rebuilding separately for production?",
        "options": [
          "Docker forbids two builds",
          "Rebuilding can pull altered upstream dependencies, meaning production was never actually tested in staging",
          "Staging ignores tags"
        ],
        "answer": 1,
        "explanation": "Promoting an identical immutable artifact guarantees parity between tested staging code and production."
      }
    },
    {
      "id": "cl-21",
      "unit": "Infrastructure as Code & CI/CD",
      "title": "GitOps (ArgoCD / Flux), Blue-Green & Canary Rollouts",
      "duration": "15 min",
      "intro": "Progressive delivery detects faulty releases on 5% traffic automatically and shifts traffic back before customers notice.",
      "sections": [
        {
          "heading": "Pull-Based GitOps & Progressive Traffic Shifting",
          "body": "Instead of pushing `kubectl apply` from CI with cluster-admin tokens, GitOps controllers (ArgoCD/Flux) inside the cluster reconcile desired Helm/Kustomize state from a signed Git config repo. Pair with Argo Rollouts for automated metric-gated canary promotion.",
          "points": [
            {
              "label": "Rolling Update",
              "desc": "Replaces pods gradually; ensure backward-compatible schemas and zero-downtime graceful shutdown."
            },
            {
              "label": "Blue-Green",
              "desc": "Runs identical new environment side-by-side for instant router swap and instant fallback."
            },
            {
              "label": "Automated Canary",
              "desc": "Shift 5% -> 25% -> 100%, auto-aborting if p99 latency or HTTP 5xx spikes."
            }
          ],
          "codeTitle": "canary_steps.yaml",
          "codeLang": "yaml",
          "code": "strategy:\n  canary:\n    steps:\n      - setWeight: 5\n      - pause: { duration: 5m }\n      - setWeight: 25\n      - pause: { duration: 10m }",
          "note": "Never bake non-backward-compatible DB column drops into a rolling or canary release—old and new app code always run concurrently during overlap."
        }
      ],
      "quiz": {
        "question": "Why must database migrations be backward-compatible during Blue-Green or Canary rollouts?",
        "options": [
          "SQL lacks transactions",
          "Old v1 and new v2 app replicas both query the shared database concurrently during rollout or rollback",
          "Canaries skip DNS"
        ],
        "answer": 1,
        "explanation": "Using expand-and-contract migrations ensures dropping/renaming columns waits until zero old replicas run."
      }
    },
    {
      "id": "cl-22",
      "unit": "Infrastructure as Code & CI/CD",
      "title": "Zero-Downtime Migrations & Graceful Shutdown",
      "duration": "15 min",
      "intro": "Dropping live user TCP sockets mid-request during Kubernetes deploys causes sporadic 502 spikes unless drain orchestration matches load balancer timing.",
      "sections": [
        {
          "heading": "SIGTERM Propagation, preStop & Connection Draining",
          "body": "When Kubernetes deletes a Pod, updating kube-proxy iptables/endpoints happens in parallel with sending SIGTERM to PID 1. Adding a tiny `preStop: sleep 5` lets ingress stop sending new requests BEFORE the HTTP server stops accepting connections and finishes in-flight requests.",
          "points": [
            {
              "label": "Exec Form CMD",
              "desc": "Use JSON array CMD [\"node\", \"server.js\"] so signals reach your process instead of swallowed by `/bin/sh`."
            },
            {
              "label": "In-Flight Drain",
              "desc": "Call server.close() on SIGTERM and wait for open DB queries to complete before process exit."
            },
            {
              "label": "Expand-and-Contract",
              "desc": "Add nullable column -> dual write -> backfill -> switch reads -> drop old column in next release."
            }
          ],
          "codeTitle": "prestop.yaml",
          "codeLang": "yaml",
          "code": "lifecycle:\n  preStop:\n    exec:\n      command: [\"/bin/sh\", \"-c\", \"sleep 5\"]\nterminationGracePeriodSeconds: 30",
          "note": "Ensure terminationGracePeriodSeconds exceeds preStop sleep + maximum single request duration so Kubernetes waits before firing SIGKILL."
        }
      ],
      "quiz": {
        "question": "Why does adding a 5-second preStop hook prevent 502 errors during rolling pod replacements?",
        "options": [
          "It speeds up JVM JIT",
          "It gives load balancers time to remove the dying Pod IP from routing pools before the app stops listening",
          "It clears Redis"
        ],
        "answer": 1,
        "explanation": "Because endpoint removal and SIGTERM race asynchronously in Kubernetes, a brief grace pause eliminates in-flight new SYN arrival races."
      }
    },
    {
      "id": "cl-23",
      "unit": "Observability & Reliability",
      "title": "The Three Pillars: Structured Logs, Metrics & Traces",
      "duration": "15 min",
      "intro": "Telemetry answers three distinct questions: Metrics spot anomalies cheaply, Traces pinpoint which service/span lagged, and Logs explain why.",
      "sections": [
        {
          "heading": "High-Cardinality Traps & OpenTelemetry Unified Context",
          "body": "Prometheus time-series metrics explode in RAM if you attach high-cardinality labels like `user_id` or `request_id` (keep IDs inside logs and trace attributes, never Prometheus metric labels!). OpenTelemetry links logs, spans, and metrics via a unified trace_id.",
          "points": [
            {
              "label": "RED Method",
              "desc": "Monitor Request Rate, Error Rate, and Duration histograms for every service endpoint."
            },
            {
              "label": "Log Discipline",
              "desc": "Emit single-line JSON logs with trace_id, level, latency_ms, and clean error codes—never secrets."
            },
            {
              "label": "Tail-Based Sampling",
              "desc": "Keep 100% of error and slow traces while sampling 1-5% of routine fast 200 OK requests."
            }
          ],
          "codeTitle": "json_log.py",
          "codeLang": "python",
          "code": "import json, logging\n\ndef log_event(level: str, event: str, trace_id: str, **fields):\n    print(json.dumps({\"level\": level, \"event\": event, \"trace_id\": trace_id, **fields}))",
          "note": "Never average latency percentiles across endpoints—aggregate histograms (`histogram_quantile(0.99, ...)`) properly in PromQL."
        }
      ],
      "quiz": {
        "question": "Why must you NEVER put unbounded user_id or email values into Prometheus metric labels?",
        "options": [
          "Prometheus lacks UTF-8",
          "Each unique label combination allocates a new time series, causing memory cardinality explosion",
          "Logs break JSON"
        ],
        "answer": 1,
        "explanation": "Metrics require low-cardinality bounded dimensions (endpoint, status_code, region); put user/order IDs in logs and traces."
      }
    },
    {
      "id": "cl-24",
      "unit": "Observability & Reliability",
      "title": "SLIs, SLOs, Error Budgets & Burn-Rate Alerting",
      "duration": "15 min",
      "intro": "100% uptime is both financially impossible and mathematically prevents velocity; SLOs turn reliability into an engineering budget.",
      "sections": [
        {
          "heading": "Four Nines, Error Budgets & Actionable Paging",
          "body": "99.9% monthly availability leaves 43.2 minutes of permitted bad minutes (your Error Budget). Alert on-call engineers when error budget burn rate spikes rapidly (e.g., burning 2% of the entire month's budget within 1 hour), eliminating noisy CPU/disk false-alarm pages.",
          "points": [
            {
              "label": "SLI vs SLO vs SLA",
              "desc": "SLI is the measurement, SLO is the internal target, SLA is the external customer refund contract."
            },
            {
              "label": "Multi-Window Burn Alerts",
              "desc": "Page only on fast sustained SLO consumption; log low-urgency slow burns to Slack tickets."
            },
            {
              "label": "Policy Freeze",
              "desc": "When error budget hits zero, pause risky features and focus purely on stability fixes."
            }
          ],
          "note": "Every page waking an engineer at 2 AM must be urgent, actionable, and linked straight to a concrete troubleshooting runbook.",
          "table": {
            "headers": [
              "Target SLO",
              "Monthly Error Budget (30d)",
              "Yearly Unplanned Budget",
              "Operational Implication"
            ],
            "rows": [
              [
                "99.9% (Three Nines)",
                "43.2 minutes",
                "8.76 hours",
                "Standard B2B SaaS; permits automated rolling deploys"
              ],
              [
                "99.95%",
                "21.6 minutes",
                "4.38 hours",
                "Requires multi-AZ failover + fast canary rollback"
              ],
              [
                "99.99% (Four Nines)",
                "4.3 minutes",
                "52.6 minutes",
                "Multi-region redundancy & automated zero-touch mitigation"
              ]
            ]
          },
          "diagram": {
            "title": "SLO Burn-Rate Paging Thresholds",
            "kind": "Alert Flow",
            "type": "flow",
            "steps": [
              {
                "label": "SLI Ratio",
                "sub": "Good / Valid requests"
              },
              {
                "label": "1h + 5m Burn >= 14.4x",
                "sub": "2% monthly budget in 1h",
                "highlight": true
              },
              {
                "label": "Page On-Call",
                "sub": "Actionable runbook link"
              },
              {
                "label": "Budget Exhausted?",
                "sub": "Freeze risky releases"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What happens under healthy SRE governance when a service exhausts its monthly Error Budget?",
        "options": [
          "Delete monitoring alerts",
          "Feature launches pause and engineering sprints shift to reliability, rollback hardening, and tech debt",
          "Double instance sizes blindly"
        ],
        "answer": 1,
        "explanation": "Error budgets align product velocity and reliability incentives quantitatively without endless arguments."
      }
    },
    {
      "id": "cl-25",
      "unit": "Observability & Reliability",
      "title": "Incident Response, Blameless Postmortems & Chaos Tests",
      "duration": "14 min",
      "intro": "Failures are inevitable in distributed systems; elite orgs shrink Mean Time to Recovery (MTTR) and fix systemic root causes without blame.",
      "sections": [
        {
          "heading": "ICS Incident Roles & Fault Injection",
          "body": "During a major outage, assign clear roles: Incident Commander (coordinates, does NOT debug code directly), Comms Lead (updates customer status page every 15-30m), and Ops/Debuggers. Afterward, conduct blameless postmortems fixing missing guardrails, alerts, and tests.",
          "points": [
            {
              "label": "Mitigate First, Root Cause Later",
              "desc": "Roll back, fail over, or shed load immediately to restore customers before dissecting logs."
            },
            {
              "label": "Blameless Culture",
              "desc": "Assume engineers acted reasonably with available tools; fix systems that made single-click outages possible."
            },
            {
              "label": "GameDays",
              "desc": "Inject packet loss, AZ termination, and replica kills in staging/controlled prod to verify recovery automation."
            }
          ],
          "codeTitle": "postmortem_template.md",
          "codeLang": "markdown",
          "code": "## Incident Summary & Customer Impact\n- Duration / SLO burn:\n- Detection gap (why didn't alerts catch it sooner?):\n- Root causes (systemic):\n- Action items (with owner + due date):",
          "note": "Measure how fast a brand-new engineer can find logs, dashboard, and rollback runbook during an incident—complexity kills MTTR."
        }
      ],
      "quiz": {
        "question": "What is the top priority during an active customer-facing P0 outage?",
        "options": [
          "Attach a debugger for 2 hours to find exact root line",
          "Restore service cleanly via rollback, failover, or feature flags as fast as possible",
          "Write a blog post"
        ],
        "answer": 1,
        "explanation": "Mitigation restores users fast; detailed forensic postmortems happen after traffic stabilizes."
      }
    },
    {
      "id": "cl-26",
      "unit": "Production Cloud Architecture",
      "title": "Multi-Region Active-Active, Failover & Disaster Recovery",
      "duration": "15 min",
      "intro": "Designing for business continuity balances Recovery Time Objective (RTO) and Recovery Point Objective (RPO) against replication complexity.",
      "sections": [
        {
          "heading": "RPO vs RTO & Cross-Region Consistency",
          "body": "Backup-and-restore offers hours RTO at low cost; Pilot Light keeps a minimal DB replica synced; Multi-Region Active-Active gives near-zero RTO globally at huge cost and split-brain conflict-resolution complexity.",
          "points": [
            {
              "label": "RPO vs RTO",
              "desc": "RPO = maximum acceptable lost seconds of writes; RTO = maximum acceptable recovery outage duration."
            },
            {
              "label": "Route53 Health Failover",
              "desc": "Automate DNS weight shifts or Global Accelerator rerouting away from dead regions."
            },
            {
              "label": "Read-Local, Write-Home",
              "desc": "Avoid distributed multi-master deadlocks by pinning user writes to a home region while replicating read views globally."
            }
          ],
          "note": "If your authentication identity provider or Terraform control plane lives only in us-east-1, your regional failover strategy is broken when us-east-1 goes down.",
          "table": {
            "headers": [
              "DR Strategy",
              "Typical RPO (Data Loss)",
              "Typical RTO (Recovery)",
              "Relative Cost"
            ],
            "rows": [
              [
                "Backup & Restore",
                "Hours (last snapshot)",
                "Hours (provision infra + restore)",
                "$ Low"
              ],
              [
                "Pilot Light",
                "Minutes (async WAL ship)",
                "15-30 min (scale up idle compute)",
                "$$ Moderate"
              ],
              [
                "Warm Standby",
                "Seconds - Minutes",
                "1-5 minutes",
                "$$$ High"
              ],
              [
                "Multi-Region Active-Active",
                "~0 seconds",
                "<60 seconds (DNS/Anycast reroute)",
                "$$$$ Highest + complex conflicts"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "What does Recovery Point Objective (RPO = 5 minutes) specify?",
        "options": [
          "Max CPU temperature",
          "Maximum tolerable duration of recent data loss measured backward from the disaster event",
          "How long deploys take"
        ],
        "answer": 1,
        "explanation": "RPO bounds acceptable data loss; RTO bounds acceptable downtime duration to resume service."
      }
    },
    {
      "id": "cl-27",
      "unit": "Production Cloud Architecture",
      "title": "Event-Driven Serverless, Queues & Dead-Letter Queues",
      "duration": "14 min",
      "intro": "Decoupling asynchronous tasks via managed queues absorbs 100x burst spikes without overloading relational databases.",
      "sections": [
        {
          "heading": "Visibility Timeouts, Retries & DLQ Poison Pills",
          "body": "Workers lease a message for a visibility timeout, process it idempotently, and delete it. Messages that throw repeatedly move after maxReceiveCount to a Dead-Letter Queue (DLQ) so one malformed 'poison pill' event never stalls healthy queue throughput.",
          "points": [
            {
              "label": "Batch Partial Failures",
              "desc": "Report per-message item failures back to SQS/EventBridge so 9 healthy items in a batch aren't retried."
            },
            {
              "label": "DLQ Redrive Alerts",
              "desc": "Alert immediately whenever any event lands in a critical DLQ and fix/replay cleanly."
            },
            {
              "label": "FIFO vs Standard",
              "desc": "Use Standard queues for massive throughput + idempotent handlers; FIFO only where strict key ordering is mandatory."
            }
          ],
          "codeTitle": "sqs_partial_batch.py",
          "codeLang": "python",
          "code": "def lambda_handler(event, context):\n    failures = []\n    for rec in event[\"Records\"]:\n        try:\n            process(rec[\"body\"])\n        except Exception:\n            failures.append({\"itemIdentifier\": rec[\"messageId\"]})\n    return {\"batchItemFailures\": failures}",
          "note": "Set Queue Visibility Timeout at least 6x longer than worker/Lambda function timeout to stop premature duplicate processing."
        }
      ],
      "quiz": {
        "question": "What purpose does a Dead-Letter Queue (DLQ) serve?",
        "options": [
          "Deletes unused containers",
          "Quarantines repeated failing messages so they stop blocking healthy workers and remain inspectable for replay",
          "Compresses logs"
        ],
        "answer": 1,
        "explanation": "Quarantining poison-pill events protects queue throughput while preserving exact payloads for debugging."
      }
    },
    {
      "id": "cl-28",
      "unit": "Production Cloud Architecture",
      "title": "Data Lakes, Warehouses, CDC & Iceberg Open Formats",
      "duration": "15 min",
      "intro": "Analytical pipelines decouple cheap object-lake storage from elastic query compute using open ACID table formats.",
      "sections": [
        {
          "heading": "CDC Streaming, Parquet & Apache Iceberg",
          "body": "Running heavy GROUP BY analytics directly on production Postgres starves OLTP customer requests. Capture DB changes asynchronously via Debezium Change Data Capture (CDC) into Parquet/Apache Iceberg tables on S3, providing ACID snapshots and time-travel queries without vendor lock-in.",
          "points": [
            {
              "label": "Columnar Parquet",
              "desc": "Compresses columns individually and skips unread columns during analytical scans."
            },
            {
              "label": "Partition Compaction",
              "desc": "Compact thousands of tiny streaming JSON/Parquet files periodically into 128-512 MB files."
            },
            {
              "label": "Zero-ETL / Medallion",
              "desc": "Organize Bronze (raw immutable), Silver (cleaned conformed), Gold (business aggregates)."
            }
          ],
          "codeTitle": "iceberg_partition.sql",
          "codeLang": "sql",
          "code": "CREATE TABLE analytics.events (\n  event_id STRING,\n  tenant_id STRING,\n  created_at TIMESTAMP\n)\nPARTITIONED BY (days(created_at), bucket(16, tenant_id));",
          "note": "Partitioning by user_id directly creates millions of tiny directories; use Iceberg hidden bucketing + daily partitions."
        }
      ],
      "quiz": {
        "question": "Why use Debezium CDC streaming instead of running hourly SELECT * dumps on production Postgres?",
        "options": [
          "SQL disables JSON",
          "CDC tails the WAL log incrementally without heavy table locks or full scans on live customer queries",
          "WAL files are plaintext"
        ],
        "answer": 1,
        "explanation": "Reading the append-only replication log captures inserts/updates/deletes cleanly with minimal production impact."
      }
    },
    {
      "id": "cl-29",
      "unit": "Production Cloud Architecture",
      "title": "Edge Computing, Workers & Global State Patterns",
      "duration": "14 min",
      "intro": "Edge V8 isolates eliminate cold starts and execute personalization, auth checks, and routing milliseconds away from every user.",
      "sections": [
        {
          "heading": "Edge Compute Constraints & Hybrid State",
          "body": "Edge Workers (Cloudflare Workers, Fastly Compute, Lambda@Edge) boot in single-digit milliseconds near users, yet querying a faraway database in Virginia adds 150ms round trips on every request. Co-locate read replicas, signed JWTs, or global KV caches right at the edge.",
          "points": [
            {
              "label": "Edge Auth Verification",
              "desc": "Verify stateless EdDSA/RS256 JWTs and rate limits at edge POPs before hitting origin servers."
            },
            {
              "label": "DDoS & WAF Shielding",
              "desc": "Drop bad bots and flood requests at the anycast perimeter."
            },
            {
              "label": "Watch Waterfall Queries",
              "desc": "Avoid multiple sequential DB queries from an edge worker across the ocean."
            }
          ],
          "codeTitle": "edge_ratelimit.js",
          "codeLang": "javascript",
          "code": "export default {\n  async fetch(request, env) {\n    const country = request.cf?.country || \"US\";\n    const resp = await fetch(request);\n    const out = new Response(resp.body, resp);\n    out.headers.set(\"X-Edge-Country\", country);\n    return out;\n  }\n};",
          "note": "Never put write-heavy serial transactions in edge code far from the primary write database—every DB round trip crosses continental RTT."
        }
      ],
      "quiz": {
        "question": "Why can putting an API at the Edge actually SLOW DOWN requests if the database lives in one region?",
        "options": [
          "V8 isolates lack async",
          "Chained queries back-and-forth across long WAN distances multiply network round trips compared to co-located API + DB",
          "Edge bans HTTPS"
        ],
        "answer": 1,
        "explanation": "Co-locate chatty DB-querying APIs next to the database; put read-cached, routing, and stateless auth logic at the edge."
      }
    },
    {
      "id": "cl-30",
      "unit": "Production Cloud Architecture",
      "title": "GPU Cloud Engineering & Distributed Training Infra",
      "duration": "15 min",
      "intro": "Running AI/ML in the cloud shifts bottlenecks to PCIe/NVLink GPU interconnects, VRAM pools, and model-weight loading latency.",
      "sections": [
        {
          "heading": "Cold Model Pulls, MIG Slices & Scale-to-Zero Traps",
          "body": "Pulling a 40 GB LLM Docker image across container registries takes minutes during autoscaling! Mount weights from fast NVMe host caches or regional S3 streams (e.g., Run:ai/Tensorizer), share smaller GPUs via MIG/time-slicing, and right-size batch concurrency.",
          "points": [
            {
              "label": "Bake Code, Stream Weights",
              "desc": "Keep container images lean (<2 GB) and mount cached safetensors over parallel NVMe/network streams."
            },
            {
              "label": "Queue-Based GPU Scaling",
              "desc": "Autoscale GPU replicas on KV-cache usage and pending request queue depth, not CPU%."
            },
            {
              "label": "Spot Fallbacks",
              "desc": "Pair On-Demand baseline GPU capacity with Spot overflow replicas."
            }
          ],
          "codeTitle": "gpu_probe.yaml",
          "codeLang": "yaml",
          "code": "startupProbe:\n  httpGet: { path: /health, port: 8000 }\n  failureThreshold: 60\n  periodSeconds: 5   # Allow up to 5 min for weight load into GPU VRAM before Liveness starts",
          "note": "CPU utilization stays near zero during CUDA GPU inference, so CPU-based HPA never scales GPU pods properly."
        }
      ],
      "quiz": {
        "question": "Why use startupProbe with a generous failureThreshold on LLM inference pods?",
        "options": [
          "To shrink weights",
          "Loading tens of gigabytes of weights into VRAM takes time, during which livenessProbe would otherwise prematurely kill the pod",
          "GPUs ignore HTTP"
        ],
        "answer": 1,
        "explanation": "Startup probes suspend readiness and liveness checks cleanly until heavy model initialization finishes."
      }
    },
    {
      "id": "cl-31",
      "unit": "Production Cloud Architecture",
      "title": "Multi-Tenant SaaS Isolation & Cost Attribution",
      "duration": "14 min",
      "intro": "B2B SaaS platforms balance operational density against enterprise security guarantees across Pool, Bridge, and Silo tenant models.",
      "sections": [
        {
          "heading": "Pool vs Bridge vs Silo Tenancy Models",
          "body": "Most SaaS products start in Pool mode (shared clusters + Postgres Row-Level Security enforcing tenant_id predicates at the DB engine level) and offer Enterprise Silo deployments (dedicated DBs or VPCs) at premium tiers while tagging metered tenant usage for margin analysis.",
          "points": [
            {
              "label": "Postgres RLS",
              "desc": "Enforce tenant isolation inside the database engine as a safety net even if an app endpoint forgets a WHERE clause."
            },
            {
              "label": "Noisy Neighbor Caps",
              "desc": "Apply per-tenant queue lanes and token buckets so one tenant bulk import cannot starve others."
            },
            {
              "label": "Per-Tenant Margin Tracking",
              "desc": "Measure compute, storage, and LLM tokens per tenant_id cleanly."
            }
          ],
          "codeTitle": "rls_policy.sql",
          "codeLang": "sql",
          "code": "ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;\nCREATE POLICY tenant_isolation ON invoices\n  USING (tenant_id = current_setting('app.current_tenant')::uuid);",
          "note": "Always set `app.current_tenant` inside a transaction-scoped `SET LOCAL` when using pooled connections so state never leaks to the next user!"
        }
      ],
      "quiz": {
        "question": "Why use transaction-scoped SET LOCAL instead of session-level SET for Postgres RLS behind PgBouncer?",
        "options": [
          "Session SET is invalid SQL",
          "Transaction pooling reuses backend connections across different users; session variables would leak across tenants",
          "Local SET disables indexes"
        ],
        "answer": 1,
        "explanation": "SET LOCAL resets automatically when the transaction commits or rolls back."
      }
    },
    {
      "id": "cl-32",
      "unit": "Production Cloud Architecture",
      "title": "Capstone Blueprint: Resilient Multi-Tier Cloud Platform",
      "duration": "15 min",
      "intro": "Bring VPC isolation, OIDC CI/CD, Terraform IaC, Kubernetes progressive delivery, managed storage, and SLO telemetry into one production architecture.",
      "sections": [
        {
          "heading": "Well-Architected SaaS Reference Blueprint",
          "body": "GlobalX's reference SaaS topology serves static edges over CDN + WAF, routes HTTPS through multi-AZ Gateway APIs into auto-scaled non-root distroless pods inside private subnets, pools connections into Multi-AZ Postgres + Redis, streams telemetry to OpenTelemetry, and promotes signed immutable builds via GitOps.",
          "points": [
            {
              "label": "Security",
              "desc": "OIDC CI federation, KMS envelope keys, least-privilege IAM, private DBs, immutable audits."
            },
            {
              "label": "Reliability",
              "desc": "Multi-AZ compute/data, graceful preStop drain, DLQs, SLO burn-rate paging."
            },
            {
              "label": "Velocity & FinOps",
              "desc": "Modular Terraform, Argo Rollouts canaries, Graviton + Spot workers, tagged cost dashboards."
            }
          ],
          "note": "Review Well-Architected checklists before every major tier launch—reversing public subnets or overlapping CIDRs post-launch costs 10x more than building cleanly once.",
          "diagram": {
            "title": "Reference Multi-Tier Enterprise Cloud SaaS Topology",
            "kind": "Production Blueprint",
            "type": "layers",
            "tiers": [
              {
                "name": "Global Edge",
                "items": [
                  "Anycast CDN + WAF",
                  "TLS 1.3 Offload",
                  "DDoS Rate Shielding"
                ]
              },
              {
                "name": "Multi-AZ Ingress",
                "items": [
                  "ALB / Gateway API",
                  "OIDC Auth Middleware",
                  "OpenTelemetry Tracing"
                ]
              },
              {
                "name": "Private Compute",
                "items": [
                  "Distroless Non-Root Pods",
                  "HPA + PreStop Drain",
                  "Spot Async DLQ Workers"
                ],
                "highlight": true
              },
              {
                "name": "Stateful & Audit",
                "items": [
                  "PgBouncer → Multi-AZ Postgres",
                  "S3 + KMS Envelope Keys",
                  "Immutable Cross-Account CloudTrail"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Which set of practices best eliminates single points of failure across a cloud SaaS stack?",
        "options": [
          "Putting DB, NAT, and API all inside one subnet",
          "Multi-AZ placement, connection pooling, graceful pod drains, DLQs, and tested PITR backups",
          "Disabling readiness checks"
        ],
        "answer": 1,
        "explanation": "Layered fault isolation at network, compute, queue, and storage tiers ensures resilient operation."
      }
    }
  ]
};
