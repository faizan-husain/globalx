window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["agentic-ai"] = {
  "id": "agentic-ai",
  "title": "Agentic AI Engineering",
  "icon": "fa-robot",
  "description": "Architect reliable autonomous agents from scratch: structured outputs, tool calling, planning loops, MCP servers, context engineering, multi-agent coordination, and evals.",
  "modules": [
    {
      "id": "ag-01",
      "unit": "Agent Foundations",
      "title": "Workflows vs Autonomous Agents: When to Choose Which",
      "duration": "14 min",
      "intro": "The best AI engineers reach for deterministic code and structured workflows first, adding autonomous agent loops only where paths cannot be hardcoded.",
      "sections": [
        {
          "heading": "Control Loops & Latency/Reliability Budgets",
          "body": "A single LLM call has predictable latency and cost. Agent loops let a model inspect observations, pick tools, and decide when to stop—powerful for open-ended coding or research, but each turn compounds error probability, latency, and token cost.",
          "points": [
            {
              "label": "Deterministic Workflow",
              "desc": "Fixed graph (router, prompt chain, parallelization) for repeatable tasks."
            },
            {
              "label": "Autonomous Agent",
              "desc": "Dynamic loop warranted when step count and recovery depend on environment feedback."
            },
            {
              "label": "Hard Step Budget",
              "desc": "Always enforce max_turns and max_tokens so runaway loops terminate cleanly."
            }
          ],
          "note": "If you already know the exact sequence of 4 steps every ticket follows, using an autonomous loop only adds latency and non-determinism.",
          "table": {
            "headers": [
              "Pattern",
              "Control Flow",
              "Latency & Cost",
              "Ideal Use Case"
            ],
            "rows": [
              [
                "Single Call / Classifier",
                "Deterministic",
                "Lowest (~300ms)",
                "Ticket routing, extraction, moderation"
              ],
              [
                "Prompt Chaining Workflow",
                "Fixed DAG in code",
                "Predictable",
                "Structured multi-step content or ETL pipelines"
              ],
              [
                "Evaluator-Optimizer",
                "Bounded verify loop",
                "Moderate",
                "Code generation with automated unit tests"
              ],
              [
                "Autonomous Agent Loop",
                "Dynamic tool selection",
                "Variable",
                "Open-ended debugging, repo refactors, research"
              ]
            ]
          },
          "diagram": {
            "title": "Choosing Architecture Control Autonomy",
            "kind": "Decision Path",
            "type": "flow",
            "steps": [
              {
                "label": "Steps Fixed?",
                "sub": "Write deterministic code"
              },
              {
                "label": "Needs Verifier?",
                "sub": "Add Evaluator-Optimizer"
              },
              {
                "label": "Dynamic Discovery?",
                "sub": "Bounded Agent Loop",
                "highlight": true
              },
              {
                "label": "Enforce Budgets",
                "sub": "max_turns + cost_cap"
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "When should you prefer a fixed workflow over an open-ended autonomous agent loop?",
        "options": [
          "When step count is unknown",
          "When the task path is known and deterministic reliability/cost matter most",
          "When tools require internet access"
        ],
        "answer": 1,
        "explanation": "Predictable multi-step tasks run faster, cheaper, and more reliably as explicit code pipelines around focused LLM calls."
      }
    },
    {
      "id": "ag-02",
      "unit": "Agent Foundations",
      "title": "Anatomy of the Agent Runtime Loop",
      "duration": "14 min",
      "intro": "Every production agent framework reduces to a stateful while-loop coordinating messages, model inference, tool execution, and termination conditions.",
      "sections": [
        {
          "heading": "The Core Observe-Think-Act State Machine",
          "body": "Understanding the bare 30-line agent loop demystifies complex frameworks. At each tick, the runtime appends observations, calls the model with tool schemas, checks stop_reason, executes requested tool calls, validates outputs, and enforces timeouts.",
          "points": [
            {
              "label": "Transcript State",
              "desc": "Ordered append-only list of system prompt, user turn, assistant tool_calls, and tool results."
            },
            {
              "label": "Stop Reasons",
              "desc": "Distinguish normal text completion, tool_use request, max_tokens truncation, and guardrail refusal."
            },
            {
              "label": "Trace IDs",
              "desc": "Tag every loop iteration and tool invocation with correlation IDs for debugging."
            }
          ],
          "codeTitle": "agent_loop.py",
          "codeLang": "python",
          "code": "def run_agent(llm, tools, messages, max_steps=10):\n    for step in range(max_steps):\n        resp = llm.chat(messages, tools=list(tools.schemas()))\n        messages.append(resp.message)\n        if not resp.tool_calls:\n            return resp.text\n        for call in resp.tool_calls:\n            result = tools.execute(call.name, call.args)\n            messages.append({\"role\": \"tool\", \"tool_call_id\": call.id, \"content\": result})\n    raise RuntimeError(\"Agent exceeded max_steps budget\")",
          "note": "Always pair every assistant tool_call ID with a matching tool result message; missing pairs crash most model provider APIs.",
          "diagram": {
            "title": "Autonomous Agent Observe-Think-Act Runtime Loop",
            "kind": "Runtime Loop",
            "type": "flow",
            "steps": [
              {
                "label": "Context Prefix",
                "sub": "System + Tool Schemas"
              },
              {
                "label": "Model Inference",
                "sub": "Emit text OR tool_calls",
                "highlight": true
              },
              {
                "label": "Tool Runtime",
                "sub": "Validate + Sandbox exec"
              },
              {
                "label": "Append Observation",
                "sub": "Pair matching tool_call_id"
              }
            ],
            "loopBack": "Continue until stop_reason == end_turn or max_steps hit"
          }
        }
      ],
      "quiz": {
        "question": "What signals the core agent loop to exit normally and return to the user?",
        "options": [
          "HTTP 500 error",
          "The model responds without requesting further tool calls",
          "Step equals 1"
        ],
        "answer": 1,
        "explanation": "When stop_reason indicates end_turn with zero pending tool_calls, the model has finished gathering context and produced its final answer."
      }
    },
    {
      "id": "ag-03",
      "unit": "Agent Foundations",
      "title": "Prompt Engineering vs Context Engineering",
      "duration": "15 min",
      "intro": "Agent reliability depends less on clever phrasing and more on context engineering: curating every token visible in the context window at each step.",
      "sections": [
        {
          "heading": "Curating High-Signal Working Memory",
          "body": "Dumping raw HTML pages or 10,000-line JSON dumps into tool responses causes context rot and attention dilution ('lost in the middle'). Good context engineering compacts tool outputs, structures system instructions, and places urgent rules at boundaries.",
          "points": [
            {
              "label": "System Anchors",
              "desc": "Put immutable policies, domain invariants, and failure protocols in the cacheable prefix."
            },
            {
              "label": "Token Hygiene",
              "desc": "Truncate noisy logs and keep concise summaries rather than raw verbose dumps."
            },
            {
              "label": "Dynamic State Block",
              "desc": "Keep a compact live scratchpad or checklist summarizing current goals and verified facts."
            }
          ],
          "codeTitle": "truncate_output.py",
          "codeLang": "python",
          "code": "def clip_tool_output(text: str, max_chars: int = 6000) -> str:\n    if len(text) <= max_chars:\n        return text\n    head = text[: max_chars // 2]\n    tail = text[-(max_chars // 2) :]\n    return f\"{head}\\n... [truncated {len(text) - max_chars} chars] ...\\n{tail}\"",
          "note": "Keeping the static system prompt + tool definitions byte-identical across turns maximizes provider prompt caching and drops latency/cost up to 75%."
        }
      ],
      "quiz": {
        "question": "Why preserve a byte-identical system prompt and tool schema prefix across turns?",
        "options": [
          "To disable JSON",
          "It maximizes KV/prompt cache hits across multi-turn agent loops",
          "To confuse attention"
        ],
        "answer": 1,
        "explanation": "Prompt caching reuses KV states for matching leading prefixes; injecting dynamic timestamps at the very top invalidates the cache on every turn."
      }
    },
    {
      "id": "ag-04",
      "unit": "Agent Foundations",
      "title": "Model Selection & Latency/Cost Routing",
      "duration": "14 min",
      "intro": "Production agent stacks route between frontier reasoning models, fast workhorse models, and lightweight classifiers to balance unit economics.",
      "sections": [
        {
          "heading": "Tiered Model Routing",
          "body": "Sending every guardrail check, title generation, and classification to an expensive reasoning model destroys margins and stalls UX. Route hard architectural planning to frontier models while delegating narrow formatting, extraction, and summaries to fast models.",
          "points": [
            {
              "label": "Confidence Cascade",
              "desc": "Try fast model first; escalate only when schema checks or confidence thresholds fail."
            },
            {
              "label": "Reasoning Effort Budgets",
              "desc": "Use low/medium thinking tokens for routine tool steps and high thinking for final root-cause synthesis."
            },
            {
              "label": "Per-Session Cost Caps",
              "desc": "Track cumulative input/output/cached tokens per run and downgrade or halt before budget overrun."
            }
          ],
          "codeTitle": "cost_tracker.py",
          "codeLang": "python",
          "code": "class TokenBudget:\n    def __init__(self, max_cost_usd: float):\n        self.max_cost_usd = max_cost_usd\n        self.spent = 0.0\n    def record(self, in_tok: int, out_tok: int, in_per_m: float, out_per_m: float):\n        self.spent += (in_tok * in_per_m + out_tok * out_per_m) / 1_000_000\n        if self.spent > self.max_cost_usd:\n            raise RuntimeError(\"Token cost ceiling reached\")",
          "note": "Always measure total task success rate divided by cost—not token price alone—because weak models often burn more retries."
        }
      ],
      "quiz": {
        "question": "Why can a cheap weak model occasionally cost MORE per resolved ticket than a frontier model?",
        "options": [
          "Weak models charge extra tax",
          "Failed tool calls and confused multi-turn retries multiply input context tokens across steps",
          "Weak models skip caching"
        ],
        "answer": 1,
        "explanation": "Each extra recovery turn re-sends the growing conversation history, compounding input token charges."
      }
    },
    {
      "id": "ag-05",
      "unit": "Agent Foundations",
      "title": "Streaming, Async Execution & Parallel Tool Calls",
      "duration": "14 min",
      "intro": "Users perceive latency through responsiveness; streaming thoughts and executing independent tool calls concurrently cuts wall-clock duration dramatically.",
      "sections": [
        {
          "heading": "Async Fan-Out & Event Streams",
          "body": "When an agent needs to read 5 files or query 3 APIs, executing them sequentially adds 5x round-trip wait. Models natively emit multiple tool_call objects in one turn—dispatch them concurrently with asyncio.gather while streaming partial UI progress events via SSE.",
          "points": [
            {
              "label": "Concurrent Reads",
              "desc": "Batch independent read-only tool calls simultaneously while serializing stateful writes."
            },
            {
              "label": "Structured Stream Events",
              "desc": "Emit typed status events (thinking, tool_start, tool_end, delta, done) to frontends."
            },
            {
              "label": "Idempotency Keys",
              "desc": "Attach request IDs when retrying transient network timeouts on external API calls."
            }
          ],
          "codeTitle": "parallel_tools.py",
          "codeLang": "python",
          "code": "import asyncio\n\nasync def run_tool_batch(tool_calls, executor):\n    tasks = [asyncio.create_task(executor(c.name, c.args)) for c in tool_calls]\n    return await asyncio.gather(*tasks, return_exceptions=True)",
          "note": "Never crash the whole batch when one parallel tool fails—capture the exception string as that tool's result so the agent can inspect and recover."
        }
      ],
      "quiz": {
        "question": "What should happen if one of three parallel read tool calls raises an error?",
        "options": [
          "Kill the entire agent immediately",
          "Return the error message for that tool_call_id so the model can retry or adapt",
          "Ignore the remaining two results"
        ],
        "answer": 1,
        "explanation": "Returning structured errors per call_id preserves provider message pairing invariants and lets the agent recover gracefully."
      }
    },
    {
      "id": "ag-06",
      "unit": "Structured Outputs & Tools",
      "title": "Constrained Decoding, JSON Schema & Pydantic",
      "duration": "15 min",
      "intro": "Regex parsing fragile markdown JSON breaks in production; constrained decoding guarantees valid schema structure token by token.",
      "sections": [
        {
          "heading": "Grammar-Guided Sampling + Semantic Validation",
          "body": "Strict schema mode compiles a JSON Schema into a finite-state token mask so invalid syntax tokens have zero probability during sampling. On top of syntactic guarantees, run domain validators (Pydantic) checking dates, IDs, and ranges.",
          "points": [
            {
              "label": "Discriminated Unions",
              "desc": "Allow clean variants like Answer | Escalate | Clarify instead of overloaded optional fields."
            },
            {
              "label": "Chain-of-Thought Field",
              "desc": "Place a brief reasoning/evidence field BEFORE the final verdict field so autoregressive tokens condition cleanly."
            },
            {
              "label": "Strict Nullable Fields",
              "desc": "Use explicit optional unions only where needed and document field constraints via descriptions."
            }
          ],
          "codeTitle": "pydantic_agent.py",
          "codeLang": "python",
          "code": "from pydantic import BaseModel, Field\n\nclass TriageDecision(BaseModel):\n    evidence: str = Field(description=\"Key facts observed before deciding\")\n    severity: int = Field(ge=1, le=5)\n    route_team: str",
          "note": "Order JSON schema fields intentionally: put reasoning/extraction fields earlier than decision labels because LLMs predict sequentially left-to-right."
        }
      ],
      "quiz": {
        "question": "Why place an 'evidence' field before 'severity' in a structured JSON output schema?",
        "options": [
          "JSON requires alphabetical keys",
          "Autoregressive models condition later severity tokens on already-generated evidence tokens",
          "It saves tokens"
        ],
        "answer": 1,
        "explanation": "Generating supporting reasoning first improves classification accuracy compared to guessing the label first."
      }
    },
    {
      "id": "ag-07",
      "unit": "Structured Outputs & Tools",
      "title": "Tool Design Principles: ACI (Agent-Computer Interface)",
      "duration": "15 min",
      "intro": "Tools are the user interface seen by the model; sloppy schemas and ambiguous errors cause far more agent failures than model intelligence.",
      "sections": [
        {
          "heading": "Design Tools for LLM Ergonomics",
          "body": "Treat your Agent-Computer Interface (ACI) as carefully as a human UX. Collapse 15 fragmented endpoints into fewer high-leverage tools, use absolute identifiers rather than relative line offsets, and provide actionable hints inside error responses.",
          "points": [
            {
              "label": "Descriptive Docstrings",
              "desc": "State exact usage rules, units (ms vs seconds), and edge-case behaviors directly in tool schemas."
            },
            {
              "label": "Enums Over Free Text",
              "desc": "Constrain modes, statuses, and filters with enums so invalid strings cannot be guessed."
            },
            {
              "label": "Poka-Yoke Safeguards",
              "desc": "Make destructive actions impossible without explicit confirmation flags or dry-run previews."
            }
          ],
          "codeTitle": "good_vs_bad_tool.py",
          "codeLang": "python",
          "code": "def search_orders(\n    customer_email: str,\n    status: str = \"all\",   # enum: [\"all\", \"pending\", \"shipped\", \"refunded\"]\n    limit: int = 10,\n) -> dict:\n    \"\"\"Return recent orders for a customer. Use exact email; if empty, check typo or ask user.\"\"\"\n    return {\"orders\": [], \"hint\": \"No orders matched customer_email\"}",
          "note": "Spend as much time testing and refining tool descriptions and error strings on sample trajectories as you spend on the system prompt."
        }
      ],
      "quiz": {
        "question": "What makes a tool error message helpful to an autonomous agent?",
        "options": [
          "Returning raw 500 stack traces",
          "Explaining what constraint failed and showing the valid format or next recovery action",
          "Returning None silently"
        ],
        "answer": 1,
        "explanation": "Clear corrective hints allow the model to fix bad arguments on the very next turn instead of repeating the same failure."
      }
    },
    {
      "id": "ag-08",
      "unit": "Structured Outputs & Tools",
      "title": "Building Code Execution & Sandbox Tools Safely",
      "duration": "15 min",
      "intro": "Code execution turns an LLM into an exact calculator, chart generator, and data analyst—if isolated from host secrets and filesystem damage.",
      "sections": [
        {
          "heading": "Sandboxing, Resource Limits & Ephemeral Runtimes",
          "body": "Never pass model-generated code directly to host eval() or subprocess without OS isolation. Run execution in ephemeral containers or micro-VMs (Firecracker, gVisor, Wasm/Pyodide) with zero outbound network access, CPU/memory cgroup limits, and strict wall-clock timeouts.",
          "points": [
            {
              "label": "Ephemeral Isolation",
              "desc": "Destroy sandbox state between untrusted sessions so secrets cannot persist."
            },
            {
              "label": "Deny Network Egress",
              "desc": "Block SSRF attacks against cloud metadata IPs (169.254.169.254) and internal services."
            },
            {
              "label": "Bounded Stdout",
              "desc": "Truncate infinite print loops cleanly before returning text to the model."
            }
          ],
          "codeTitle": "sandbox_contract.py",
          "codeLang": "python",
          "code": "SANDBOX_POLICY = {\n    \"network_mode\": \"none\",\n    \"read_only_root\": True,\n    \"mem_limit\": \"256m\",\n    \"cpu_quota\": 50000,\n    \"timeout_sec\": 10,\n}",
          "note": "Prompt injection in scraped data can trick a coding agent into reading env vars unless secrets are stripped from the sandbox environment completely."
        }
      ],
      "quiz": {
        "question": "Why strip environment variables and disable network egress inside an agent code-execution sandbox?",
        "options": [
          "To speed up Python imports",
          "To prevent untrusted or prompt-injected code from exfiltrating API keys or probing internal services",
          "To enable pip install"
        ],
        "answer": 1,
        "explanation": "Sandboxes must assume code can be hostile or tricked via untrusted data, preventing SSRF and credential leaks."
      }
    },
    {
      "id": "ag-09",
      "unit": "Structured Outputs & Tools",
      "title": "Tool Error Recovery, Retries & Circuit Breakers",
      "duration": "14 min",
      "intro": "External APIs fail intermittently; resilient agents distinguish transient network errors from permanent semantic mistakes.",
      "sections": [
        {
          "heading": "Transient Backoff vs Semantic Loop Breaking",
          "body": "Handle rate limits (HTTP 429) and timeouts automatically inside the tool runtime with exponential backoff + jitter so the LLM never wastes reasoning tokens on transport retries. Reserve LLM-visible errors for semantic issues, and break infinite retry loops via hash detection.",
          "points": [
            {
              "label": "Silent Infra Retries",
              "desc": "Retry 429/503 transparently with jitter before surfacing failure."
            },
            {
              "label": "Repeat Call Detector",
              "desc": "Hash (tool_name, sorted_args); warn or block after 3 identical failing calls."
            },
            {
              "label": "Graceful Degradation",
              "desc": "Switch to cached snapshots or ask the user when an upstream tool circuit opens."
            }
          ],
          "codeTitle": "loop_guard.py",
          "codeLang": "python",
          "code": "import json, hashlib\n\ndef call_signature(name: str, args: dict) -> str:\n    payload = json.dumps({\"name\": name, \"args\": args}, sort_keys=True)\n    return hashlib.sha256(payload.encode()).hexdigest()",
          "note": "Logging repeat identical tool calls is one of the highest-signal indicators that your tool schema or error text needs improvement."
        }
      ],
      "quiz": {
        "question": "Why handle HTTP 429 rate-limit retries inside the tool wrapper instead of asking the LLM to retry?",
        "options": [
          "LLMs cannot sleep",
          "Transport retries waste zero LLM context tokens, cost, and turn budget",
          "429 is a fatal bug"
        ],
        "answer": 1,
        "explanation": "Deterministic infrastructure backoff belongs in Python/Go runtime code rather than spending an inference round-trip."
      }
    },
    {
      "id": "ag-10",
      "unit": "Structured Outputs & Tools",
      "title": "Dynamic Tool Discovery & Large Tool Catalogs",
      "duration": "14 min",
      "intro": "Stuffing 150 tool schemas into every prompt wastes thousands of tokens and confuses model tool selection.",
      "sections": [
        {
          "heading": "Progressive Disclosure & Meta-Tool Lookup",
          "body": "Instead of loading dozens of SaaS endpoints upfront, organize tools into capability domains and expose a lightweight search_tools meta-tool or inject domain tools conditionally after intent classification.",
          "points": [
            {
              "label": "Accuracy Degradation",
              "desc": "Passing >30 overlapping schemas drops tool-selection precision sharply."
            },
            {
              "label": "On-Demand Activation",
              "desc": "Load Jira/GitHub/SQL tools only when the active workflow enters those domains."
            },
            {
              "label": "Prefix Consistency",
              "desc": "Remember changing active tools modifies the prefix—append discovered tool docs in tool messages to preserve cache."
            }
          ],
          "codeTitle": "tool_registry.py",
          "codeLang": "python",
          "code": "def search_tools(query: str, catalog: list[dict], limit: int = 5) -> list[dict]:\n    q = query.lower().split()\n    scored = []\n    for item in catalog:\n        hay = (item[\"name\"] + \" \" + item[\"description\"]).lower()\n        hits = sum(word in hay for word in q)\n        if hits:\n            scored.append((hits, item))\n    return [x[1] for x in sorted(scored, key=lambda s: -s[0])[:limit]]",
          "note": "If adding tools dynamically mid-run would bust prompt cache, keep a stable core toolset and load extra domain recipes via read_doc tools."
        }
      ],
      "quiz": {
        "question": "What problem occurs when passing 100+ tool JSON schemas in every agent prompt?",
        "options": [
          "JSON stops parsing",
          "Context bloat, broken tool selection accuracy, and high input token cost",
          "GPUs overheat"
        ],
        "answer": 1,
        "explanation": "Large overlapping tool menus consume thousands of prefix tokens and increase wrong tool or wrong argument guesses."
      }
    },
    {
      "id": "ag-11",
      "unit": "Reasoning & Planning",
      "title": "ReAct, Plan-and-Execute & Self-Reflection",
      "duration": "15 min",
      "intro": "Different tasks demand different reasoning topologies—interleaved step-by-step ReAct, upfront planners, or generator-critic loops.",
      "sections": [
        {
          "heading": "Matching Reasoning Topology to Task Structure",
          "body": "ReAct interleaves thought and action incrementally, ideal when each observation shapes what comes next. Plan-and-Execute drafts a full checklist first using a strong planner, delegates execution steps cheaply, and re-plans only when an invariant breaks.",
          "points": [
            {
              "label": "ReAct",
              "desc": "Tightly grounded step-by-step discovery; weak at long-horizon multi-file coordination without a plan."
            },
            {
              "label": "Plan-and-Execute",
              "desc": "Decouples global strategy from narrow step execution."
            },
            {
              "label": "Evaluator-Optimizer",
              "desc": "One pass generates draft/code; a verifier runs tests/rubrics and returns concrete failure diffs."
            }
          ],
          "codeTitle": "evaluator_loop.py",
          "codeLang": "python",
          "code": "def solve_with_verifier(generate, verify, prompt, max_iters=3):\n    feedback = \"\"\n    for _ in range(max_iters):\n        candidate = generate(prompt, feedback=feedback)\n        ok, feedback = verify(candidate)\n        if ok:\n            return candidate\n    return candidate",
          "note": "Self-reflection works well ONLY when grounded by external execution feedback (unit tests, linters, type checkers)—pure LLM self-critique without external signals rarely fixes logic bugs.",
          "diagram": {
            "title": "Grounded Evaluator-Optimizer Code/Task Verification Loop",
            "kind": "Planning Pattern",
            "type": "flow",
            "steps": [
              {
                "label": "Generator Pass",
                "sub": "Draft patch or answer"
              },
              {
                "label": "External Verifier",
                "sub": "Run pytest / schema / SQL",
                "highlight": true
              },
              {
                "label": "Pass Check",
                "sub": "Emit verified output"
              }
            ],
            "loopBack": "On failure, return concrete stdout diff back to Generator"
          }
        }
      ],
      "quiz": {
        "question": "What makes an evaluator-optimizer reflection loop genuinely improve correctness?",
        "options": [
          "Asking 'are you sure?' repeatedly",
          "Feeding objective external verifier signals like compiler errors, test outputs, or schema failures",
          "Increasing temperature to 2.0"
        ],
        "answer": 1,
        "explanation": "External deterministic execution signals give the model concrete facts it could not see prior to running."
      }
    },
    {
      "id": "ag-12",
      "unit": "Reasoning & Planning",
      "title": "Test-Time Compute, Reasoning Tokens & Verifiers",
      "duration": "15 min",
      "intro": "Scaling inference-time deliberation allows smaller or specialized models to outperform naive single-pass answers on math, coding, and debugging.",
      "sections": [
        {
          "heading": "Best-of-N Sampling, PRMs & Budgeted Thinking",
          "body": "When an outcome has an automatic verifier (unit tests, SQL execution, solver), generating N diverse candidates in parallel and selecting the winner (Best-of-N) yields huge accuracy leaps. Reasoning models allocate hidden thinking tokens before emitting final answers.",
          "points": [
            {
              "label": "Outcome Verifiers",
              "desc": "Exact checks (passing tests, compiling, schema parse) select valid candidates cleanly."
            },
            {
              "label": "Majority Vote (Self-Consistency)",
              "desc": "Aggregate multiple sampled reasoning paths when exact automated grading is absent."
            },
            {
              "label": "Thinking Budget Cap",
              "desc": "Prevent excessive deliberation overhead on simple lookups and greetings."
            }
          ],
          "codeTitle": "majority_vote.py",
          "codeLang": "python",
          "code": "from collections import Counter\n\ndef best_of_n_vote(samples: list[str]) -> str:\n    counts = Counter(s.strip() for s in samples if s.strip())\n    return counts.most_common(1)[0][0]",
          "note": "Never pass raw scratchpad reasoning directly into long-term conversation history unless needed—strip intermediate thought bloat after turns finish."
        }
      ],
      "quiz": {
        "question": "When is Best-of-N candidate sampling most effective in agent systems?",
        "options": [
          "When you lack evaluation criteria",
          "When an automated verifier (unit tests, SQL dry-run, schema) can reliably rank outputs",
          "For simple greeting messages"
        ],
        "answer": 1,
        "explanation": "Generating multiple paths shines when an objective oracle picks the passing candidate cleanly."
      }
    },
    {
      "id": "ag-13",
      "unit": "Reasoning & Planning",
      "title": "State Machines, Graphs & Checkpointed Execution",
      "duration": "15 min",
      "intro": "Long-running agents must survive crashes, rate limits, and multi-hour human pauses without losing progress.",
      "sections": [
        {
          "heading": "Durable Checkpoints & Interruptible Workflows",
          "body": "Persisting agent state (messages, plan step, cursor, verified artifacts) after every node transition lets processes resume from exact checkpoints after restarts or sleep while waiting hours for human sign-off.",
          "points": [
            {
              "label": "Node Checkpointing",
              "desc": "Persist serialized state tuples keyed by thread_id + step_id."
            },
            {
              "label": "Time-Travel Replay",
              "desc": "Fork from any past checkpoint to test alternative prompts/tools without redoing earlier API calls."
            },
            {
              "label": "Idempotent Side Effects",
              "desc": "Ensure resuming a step after crash never charges a customer or sends an email twice."
            }
          ],
          "codeTitle": "checkpoint_store.py",
          "codeLang": "python",
          "code": "class CheckpointRunner:\n    def __init__(self, store: dict):\n        self.store = store\n    def save(self, run_id: str, step: int, state: dict):\n        self.store[f\"{run_id}:{step}\"] = state.copy()\n    def resume(self, run_id: str, step: int) -> dict | None:\n        return self.store.get(f\"{run_id}:{step}\")",
          "note": "Never store non-serializable live socket or DB handles inside workflow state dicts; inject dependencies cleanly at execution time."
        }
      ],
      "quiz": {
        "question": "Why must side-effect tools be idempotent in durable checkpointed agent graphs?",
        "options": [
          "To shrink prompt tokens",
          "Because a crash after executing a side effect and before saving the checkpoint causes step replay on resume",
          "To disable typing"
        ],
        "answer": 1,
        "explanation": "Idempotency keys guarantee external systems process duplicate replay requests at most once."
      }
    },
    {
      "id": "ag-14",
      "unit": "Reasoning & Planning",
      "title": "Human-in-the-Loop (HITL) Approvals & Clarifications",
      "duration": "14 min",
      "intro": "Autonomy works best when paired with crisp escalation rules: pause before irreversible actions or ambiguous intent instead of guessing.",
      "sections": [
        {
          "heading": "Risk-Tiered Interrupts & Minimal Friction Prompts",
          "body": "Classify actions into auto-approved read/local edits versus gated writes (deploying, deleting data, sending customer emails, payments). Surface structured diff previews and concrete clickable options rather than wall-of-text essays.",
          "points": [
            {
              "label": "Interrupt Before Tool",
              "desc": "Pause execution cleanly right before executing a privileged tool call."
            },
            {
              "label": "Editable Payloads",
              "desc": "Let the human edit email recipients or SQL parameters directly and resume seamlessly."
            },
            {
              "label": "Clarify vs Assume",
              "desc": "Ask when ambiguity alters irreversible state; make sensible reversible defaults otherwise."
            }
          ],
          "codeTitle": "hitl_gate.py",
          "codeLang": "python",
          "code": "PRIVILEGED_TOOLS = {\"send_email\", \"charge_card\", \"delete_records\", \"deploy_prod\"}\n\ndef needs_approval(tool_name: str, args: dict) -> bool:\n    return tool_name in PRIVILEGED_TOOLS or bool(args.get(\"destructive\"))",
          "note": "Interrupt fatigue trains users to blindly click Approve; reserve interactive interruptions genuinely for high-impact boundaries."
        }
      ],
      "quiz": {
        "question": "What causes approval fatigue in human-in-the-loop agent UIs?",
        "options": [
          "Showing diffs",
          "Prompting users for trivial read-only or reversible steps alongside critical writes",
          "Providing rollback"
        ],
        "answer": 1,
        "explanation": "Over-prompting dulls human vigilance; auto-approve safe operations and highlight high-risk writes clearly."
      }
    },
    {
      "id": "ag-15",
      "unit": "Reasoning & Planning",
      "title": "Coding Agents: Repo Indexing, AST Edits & Test Verification",
      "duration": "16 min",
      "intro": "Autonomous coding agents succeed when equipped with fast structural search, safe patch tools, and automated build/test loops.",
      "sections": [
        {
          "heading": "How Production Coding Agents Navigate Large Repositories",
          "body": "Asking a model to rewrite entire 1,000-line files risks silent deletions and huge token bills. Top coding agents pair ripgrep + symbol indexing with targeted line reads, surgical search-and-replace diffs, and automated test-fix cycles.",
          "points": [
            {
              "label": "Locate Before Reading",
              "desc": "Grep symbol definitions and callers before opening large files."
            },
            {
              "label": "Targeted Edits",
              "desc": "Require unique exact-match anchors so patches fail safely rather than applying at wrong offsets."
            },
            {
              "label": "Verification Gate",
              "desc": "Run typecheck, lint, and targeted tests after edits before declaring completion."
            }
          ],
          "codeTitle": "safe_patch.py",
          "codeLang": "python",
          "code": "def apply_unique_edit(source: str, target: str, replacement: str) -> str:\n    hits = source.count(target)\n    if hits != 1:\n        raise ValueError(f\"Expected 1 exact match, found {hits}\")\n    return source.replace(target, replacement, 1)",
          "note": "Never treat 'tests weren't run' as passing; require explicit exit-code 0 test output in tool logs."
        }
      ],
      "quiz": {
        "question": "Why do surgical search-and-replace diffs outperform rewriting whole source files in coding agents?",
        "options": [
          "They skip syntax rules",
          "They slash output token cost/latency and eliminate accidental deletion of unrelated code",
          "They disable linters"
        ],
        "answer": 1,
        "explanation": "Scoped patches localize mutations cleanly and preserve untouched surrounding comments and functions."
      }
    },
    {
      "id": "ag-16",
      "unit": "MCP & Context Memory",
      "title": "Model Context Protocol (MCP) Architecture",
      "duration": "15 min",
      "intro": "MCP standardizes how agents connect to external tools, data resources, and prompt templates through one open client-server protocol.",
      "sections": [
        {
          "heading": "Hosts, Clients, Servers & Capabilities",
          "body": "Instead of rewriting custom Slack, GitHub, and Postgres connectors for every AI application, MCP separates the Host/Client (the agent runtime) from lightweight Servers exposing Tools (callable actions), Resources (read-only URIs), and Prompts over JSON-RPC 2.0.",
          "points": [
            {
              "label": "Tools",
              "desc": "Model-controlled functions with JSON Schemas (search issues, run query)."
            },
            {
              "label": "Resources",
              "desc": "Application-controlled read-only data URIs (files, schemas, logs)."
            },
            {
              "label": "Transports",
              "desc": "Local stdio pipes for developer tools and Streamable HTTP + OAuth for remote SaaS servers."
            }
          ],
          "codeTitle": "mcp_rpc.json",
          "codeLang": "json",
          "code": "{\n  \"jsonrpc\": \"2.0\",\n  \"id\": 1,\n  \"method\": \"tools/call\",\n  \"params\": {\n    \"name\": \"query_readonly_sql\",\n    \"arguments\": { \"sql\": \"SELECT count(*) FROM users;\" }\n  }\n}",
          "note": "Annotate MCP tools accurately with readOnlyHint and destructiveHint metadata so clients know which actions are safe to auto-run.",
          "diagram": {
            "title": "Model Context Protocol (MCP) Client-Server Stack",
            "kind": "Protocol Topology",
            "type": "layers",
            "tiers": [
              {
                "name": "Agent Host UI",
                "items": [
                  "User Permissions",
                  "HITL Approval Gate",
                  "Context Window"
                ]
              },
              {
                "name": "MCP Client Runtime",
                "items": [
                  "JSON-RPC 2.0",
                  "Capability Negotiation",
                  "Prefix Binding"
                ],
                "highlight": true
              },
              {
                "name": "Transport Layer",
                "items": [
                  "Local Stdio Pipes",
                  "Streamable HTTP + OAuth"
                ]
              },
              {
                "name": "MCP Servers",
                "items": [
                  "GitHub / Jira Tools",
                  "Read-Only DB Resources",
                  "Prompt Templates"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What problem does the Model Context Protocol (MCP) solve?",
        "options": [
          "GPU kernel compilation",
          "Eliminates N x M custom integrations by standardizing how agents discover and invoke tools and resources",
          "Trains embeddings"
        ],
        "answer": 1,
        "explanation": "One standard protocol lets any compliant agent client connect cleanly to any compliant server."
      }
    },
    {
      "id": "ag-17",
      "unit": "MCP & Context Memory",
      "title": "Building Production MCP Servers (Python / TypeScript)",
      "duration": "15 min",
      "intro": "Clean MCP server engineering enforces strict input schemas, scoped permissions, stderr logging, and concise responses.",
      "sections": [
        {
          "heading": "Transport Rules & Pitfalls on Stdio vs HTTP",
          "body": "In local stdio MCP servers, stdout is strictly reserved for JSON-RPC frames; any accidental print() to stdout corrupts the protocol stream and breaks the host connection. Log diagnostics exclusively to stderr.",
          "points": [
            {
              "label": "Stderr Only on Stdio",
              "desc": "Configure loggers to write only to sys.stderr when using stdio transport."
            },
            {
              "label": "Schema Validation",
              "desc": "Validate bounds, IDs, and allowlisted paths server-side—never trust client args blindly."
            },
            {
              "label": "Pagination",
              "desc": "Return cursors and compact fields instead of dumping unbounded arrays."
            }
          ],
          "codeTitle": "mcp_server_pattern.py",
          "codeLang": "python",
          "code": "import sys, logging\n\nlogging.basicConfig(stream=sys.stderr, level=logging.INFO)\n# Tool handler writes diagnostics to stderr; JSON-RPC framework owns stdout cleanly.",
          "note": "Set short outbound HTTP timeouts inside MCP servers so a slow SaaS endpoint never hangs the entire host event loop."
        }
      ],
      "quiz": {
        "question": "Why must stdio MCP servers NEVER write debug prints to stdout?",
        "options": [
          "Stdout is slow",
          "Stdout carries JSON-RPC frames; stray debug text corrupts message framing and crashes the client parser",
          "Stdio disables UTF-8"
        ],
        "answer": 1,
        "explanation": "Protocol messages are delimited over stdout, so arbitrary print logs break JSON parsing."
      }
    },
    {
      "id": "ag-18",
      "unit": "MCP & Context Memory",
      "title": "Short-Term Working Memory & Context Compaction",
      "duration": "15 min",
      "intro": "Long debugging sessions overflow context limits or suffer quality degradation well before hitting the hard window ceiling.",
      "sections": [
        {
          "heading": "Tool-Result Pruning & Structured Summarization",
          "body": "Before truncating randomly, first prune stale heavy tool outputs (old search results and file reads superseded by newer ones) while keeping user requests and recent turns intact. When total tokens cross ~70% of usable budget, generate a structured handoff summary.",
          "points": [
            {
              "label": "Observation Masking",
              "desc": "Replace old bulky tool outputs with short placeholders while keeping recent N raw outputs."
            },
            {
              "label": "Structured Checkpoint Summary",
              "desc": "Preserve exact file paths, verified test states, open blockers, and user constraints—never vague prose."
            },
            {
              "label": "Artifact Offloading",
              "desc": "Save huge reports or scraped payloads to disk/scratch files and keep only the file path in context."
            }
          ],
          "codeTitle": "prune_history.py",
          "codeLang": "python",
          "code": "def prune_old_tool_results(messages: list[dict], keep_recent: int = 6) -> list[dict]:\n    cutoff = max(0, len(messages) - keep_recent)\n    out = []\n    for i, m in enumerate(messages):\n        if i < cutoff and m.get(\"role\") == \"tool\" and len(m[\"content\"]) > 400:\n            out.append({**m, \"content\": \"[stale tool output compacted]\"})\n        else:\n            out.append(m)\n    return out",
          "note": "Preserve exact identifiers (file paths, bug IDs, commit hashes, errors) verbatim during compaction; losing exact spellings causes hallucinated filenames."
        }
      ],
      "quiz": {
        "question": "Why prune old bulky tool outputs before summarizing or dropping conversational messages?",
        "options": [
          "Messages lack roles",
          "Old tool payloads often occupy 80%+ of tokens while losing relevance once synthesized into actions",
          "Models forbid summaries"
        ],
        "answer": 1,
        "explanation": "Clearing stale raw outputs restores huge context headroom while preserving recent reasoning and user instructions verbatim."
      }
    },
    {
      "id": "ag-19",
      "unit": "MCP & Context Memory",
      "title": "Long-Term Memory: Episodic, Semantic & Procedural",
      "duration": "15 min",
      "intro": "Agents that work across weeks need persistent memory distinguishing facts, past experiences, and learned preferences.",
      "sections": [
        {
          "heading": "CoALA Memory Taxonomy & Safe Writes",
          "body": "Divide durable memory into Semantic (facts/user preferences), Episodic (compressed past problem-solving outcomes), and Procedural (system prompts, skills, and playbooks). Filter updates carefully so temporary chatter or prompt injections never poison long-term stores.",
          "points": [
            {
              "label": "Semantic Store",
              "desc": "Structured profiles + scoped key-value facts with explicit timestamps and provenance."
            },
            {
              "label": "Episodic Retrieval",
              "desc": "Few-shot trajectories from similar resolved tasks guide future style and accuracy."
            },
            {
              "label": "Conflict Resolution",
              "desc": "Supersede outdated user facts cleanly rather than keeping contradicting vectors forever."
            }
          ],
          "codeTitle": "memory_record.py",
          "codeLang": "python",
          "code": "from datetime import datetime, timezone\n\ndef make_memory(user_id: str, category: str, fact: str, source_run: str) -> dict:\n    return {\n        \"user_id\": user_id,\n        \"category\": category,\n        \"fact\": fact,\n        \"source_run\": source_run,\n        \"updated_at\": datetime.now(timezone.utc).isoformat(),\n    }",
          "note": "Never dump every memory vector unconditionally into prompts; tag scopes and enforce strict user_id tenant isolation."
        }
      ],
      "quiz": {
        "question": "What happens if long-term semantic memory appends new facts without resolving contradictions?",
        "options": [
          "Retrieval gets faster",
          "Conflicting facts retrieved together confuse the model into inconsistent answers",
          "Embeddings compress to zero"
        ],
        "answer": 1,
        "explanation": "Outdated facts ('lives in NYC' vs 'moved to London') need upsert/supersede logic with timestamps."
      }
    },
    {
      "id": "ag-20",
      "unit": "MCP & Context Memory",
      "title": "Agentic RAG: Query Routing, Grading & Self-Correction",
      "duration": "15 min",
      "intro": "Naive one-shot RAG embeds a messy user question once and hopes top-5 chunks suffice; agentic RAG actively plans retrieval strategies.",
      "sections": [
        {
          "heading": "Decompose, Retrieve, Grade & Rewrite",
          "body": "Complex questions ('Compare Q3 churn in EMEA vs APAC across Enterprise plans') need query decomposition into sub-queries, metadata-filtered search, relevance grading of fetched chunks, and query rewriting if evidence is missing.",
          "points": [
            {
              "label": "Adaptive Routing",
              "desc": "Skip vector search for general knowledge or route SQL analytics directly to text-to-SQL."
            },
            {
              "label": "Chunk Grading",
              "desc": "Drop irrelevant retrieved snippets before synthesis to cut hallucination distraction."
            },
            {
              "label": "Max Rewrite Guard",
              "desc": "Allow at most 2-3 query rewrites before transparently reporting 'insufficient sources found'."
            }
          ],
          "codeTitle": "agentic_rag.py",
          "codeLang": "python",
          "code": "def retrieve_with_retry(query: str, search_fn, grade_fn, rewrite_fn, max_tries=3):\n    q = query\n    for _ in range(max_tries):\n        docs = search_fn(q)\n        good = [d for d in docs if grade_fn(query, d)]\n        if good:\n            return good\n        q = rewrite_fn(query, prev=q)\n    return []",
          "note": "When no relevant docs pass grading after retries, instruct the model to abstain honestly rather than guessing from pretraining."
        }
      ],
      "quiz": {
        "question": "What should an Agentic RAG system do if 2-3 query rewrites still return zero relevant chunks?",
        "options": [
          "Hallucinate a plausible answer",
          "Abstain honestly and state that the knowledge base lacks supporting evidence",
          "Loop forever"
        ],
        "answer": 1,
        "explanation": "Bounded retries followed by honest abstention prevent plausible-sounding fabrications."
      }
    },
    {
      "id": "ag-21",
      "unit": "Multi-Agent Systems",
      "title": "Multi-Agent Patterns: Supervisor, Swarm & Pipelines",
      "duration": "15 min",
      "intro": "Split a problem into multiple agents only when context isolation, parallel exploration, or strict permission separation creates real value.",
      "sections": [
        {
          "heading": "Why Spawn Subagents (and When Not To)",
          "body": "Every subagent boundary incurs summarization loss ('telephone game' distortion) and extra cold-start tokens. Use subagents to keep noisy research/log sweeps out of the parent's clean workspace, run parallel independent reviews, or isolate untrusted tool permissions.",
          "points": [
            {
              "label": "Coordinator-Worker",
              "desc": "Central planner dispatches clean self-contained briefs and synthesizes returned findings."
            },
            {
              "label": "Context Isolation",
              "desc": "A researcher reads 40 files in its own window and returns a 300-word verified summary with line citations."
            },
            {
              "label": "Bounded Fan-Out",
              "desc": "Avoid orchestrating sequential dependent writes in parallel—merge conflicts destroy velocity."
            }
          ],
          "codeTitle": "subagent_brief.py",
          "codeLang": "python",
          "code": "def build_brief(goal: str, scope: list[str], output_contract: str) -> str:\n    # Workers start with clean context; briefs must be 100% self-contained\n    return f\"GOAL: {goal}\\nSCOPE: {', '.join(scope)}\\nRETURN: {output_contract}\"",
          "note": "Never forward 'continue what we discussed' to a fresh subagent; give complete exact paths, constraints, and acceptance criteria.",
          "diagram": {
            "title": "Coordinator-Worker Context Isolation Pattern",
            "kind": "Multi-Agent Graph",
            "type": "graph",
            "width": 680,
            "height": 220,
            "nodeRadius": 25,
            "nodes": [
              {
                "id": "COORD",
                "x": 110,
                "y": 110,
                "label": "Lead",
                "sub": "Clean Context",
                "highlight": true
              },
              {
                "id": "R1",
                "x": 340,
                "y": 48,
                "label": "Read 1",
                "sub": "Repo Search"
              },
              {
                "id": "R2",
                "x": 340,
                "y": 172,
                "label": "Read 2",
                "sub": "Logs Audit"
              },
              {
                "id": "SYN",
                "x": 565,
                "y": 110,
                "label": "Verify",
                "sub": "Tests + Diff",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "COORD",
                "to": "R1",
                "weight": "Brief",
                "directed": true,
                "highlight": true
              },
              {
                "from": "COORD",
                "to": "R2",
                "weight": "Brief",
                "directed": true,
                "highlight": true
              },
              {
                "from": "R1",
                "to": "SYN",
                "weight": "Summary",
                "directed": true
              },
              {
                "from": "R2",
                "to": "SYN",
                "weight": "Summary",
                "directed": true
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "What is the biggest hidden cost of splitting one sequential workflow across five tightly coupled agents?",
        "options": [
          "Memory allocation failures",
          "Information loss across handoffs ('telephone game') plus repeated prefix token costs",
          "Syntax errors"
        ],
        "answer": 1,
        "explanation": "Every handoff forces context re-summarization and loses subtle nuances unless tasks are genuinely clean to partition."
      }
    },
    {
      "id": "ag-22",
      "unit": "Multi-Agent Systems",
      "title": "Handoff Protocols, Shared State & Ownership",
      "duration": "14 min",
      "intro": "Multi-agent reliability requires crisp contracts defining who owns which artifacts, files, and decisions.",
      "sections": [
        {
          "heading": "Preventing Duplicate Work & Write Races",
          "body": "When multiple coding workers edit a shared repo simultaneously, disjoint file ownership or isolated git worktrees/branches prevent clobbering changes. Structured handoff payloads pass exact IDs, verified state, and remaining open questions.",
          "points": [
            {
              "label": "Workspace Isolation",
              "desc": "Give parallel editing agents isolated git worktrees and merge sequentially."
            },
            {
              "label": "Typed Contracts",
              "desc": "Require explicit verdict, file_refs, and verification_status on every worker report."
            },
            {
              "label": "Read-Only Reviewers",
              "desc": "Independent verifier agents should lack write tools so they test faithfully without silently hiding bugs."
            }
          ],
          "codeTitle": "handoff_schema.py",
          "codeLang": "python",
          "code": "class WorkerReport(BaseModel):\n    status: str         # \"done\" | \"blocked\"\n    summary: str\n    changed_files: list[str]\n    checks_passed: list[str]\n    blockers: list[str] = []",
          "note": "Separating author and verifier context produces much stricter reviews because the verifier does not inherit the author's confirmation bias."
        }
      ],
      "quiz": {
        "question": "Why keep an independent verifier agent separate from the author agent?",
        "options": [
          "To double cost",
          "Because fresh context avoids inheriting the author's flawed assumptions and rationalizations",
          "Because verifiers cannot read text"
        ],
        "answer": 1,
        "explanation": "Fresh inspection against acceptance criteria catches gaps the author took for granted."
      }
    },
    {
      "id": "ag-23",
      "unit": "Multi-Agent Systems",
      "title": "Browser & Computer-Use Agents",
      "duration": "15 min",
      "intro": "When APIs do not exist, UI-driving agents interact with live DOM accessibility trees and pixels through structured observe-act loops.",
      "sections": [
        {
          "heading": "Accessibility Trees vs Screenshot Coordinates",
          "body": "Reading raw Playwright/DevTools accessibility snapshots exposes semantic element IDs, roles, and labels cheaply and reliably compared to guessing pixel X/Y coordinates—though visual screenshots remain essential for layout bugs, canvases, and verification.",
          "points": [
            {
              "label": "A11y Ref Snapshots",
              "desc": "Bind short ref IDs ([ref=e42]) directly to interactive buttons and inputs."
            },
            {
              "label": "Auth & Destructive Stop",
              "desc": "Pause cleanly for human login/2FA or final payment/submission rather than automating credentials blindly."
            },
            {
              "label": "Wait for Settled State",
              "desc": "Observe DOM readiness or network idle instead of fragile fixed sleep timers."
            }
          ],
          "codeTitle": "browser_guard.py",
          "codeLang": "python",
          "code": "def allow_navigation(url: str, allowed_origins: set[str]) -> bool:\n    from urllib.parse import urlparse\n    parsed = urlparse(url)\n    return parsed.scheme in {\"http\", \"https\"} and parsed.netloc in allowed_origins",
          "note": "Treat untrusted web pages as adversarial input; hidden white-on-white DOM text frequently carries prompt injections targeting computer-use agents."
        }
      ],
      "quiz": {
        "question": "Why prefer Accessibility (ARIA) tree snapshots over raw pixel coordinate clicks when automating web apps?",
        "options": [
          "Accessibility trees load images",
          "Semantic roles and element refs stay accurate across viewport sizes and dynamic layout shifts",
          "Clicks are disabled on ARIA"
        ],
        "answer": 1,
        "explanation": "Semantic element references identify targets cleanly without brittle X/Y pixel heuristics."
      }
    },
    {
      "id": "ag-24",
      "unit": "Multi-Agent Systems",
      "title": "Voice & Multimodal Real-Time Agents",
      "duration": "15 min",
      "intro": "Real-time voice and video agents require streaming turn-taking detection, interruption handling (barge-in), and low end-to-end latency.",
      "sections": [
        {
          "heading": "Turn Detection, Barge-In & Streaming Pipelines",
          "body": "Traditional STT -> LLM -> TTS chains add 1.5-3 seconds of awkward silence unless pipelined sentence-by-sentence, whereas native audio models stream speech directly over WebRTC/WebSockets while supporting instant user interruption.",
          "points": [
            {
              "label": "VAD + Endpointing",
              "desc": "Distinguish short conversational pauses ('um...') from finished user turns."
            },
            {
              "label": "Barge-In Cancellation",
              "desc": "Immediately cancel buffered TTS audio and abort active generation if the user speaks."
            },
            {
              "label": "Concise Voice Style",
              "desc": "Keep spoken responses brief and skip markdown/URL formatting that sounds robotic aloud."
            }
          ],
          "codeTitle": "sentence_chunker.py",
          "codeLang": "python",
          "code": "def stream_sentences(token_iter):\n    buf = \"\"\n    for tok in token_iter:\n        buf += tok\n        if buf.rstrip().endswith((\".\", \"!\", \"?\")):\n            yield buf.strip()\n            buf = \"\"\n    if buf.strip():\n        yield buf.strip()",
          "note": "Sending each complete clause to TTS as soon as punctuation arrives cuts perceived voice response latency under 400ms."
        }
      ],
      "quiz": {
        "question": "What does 'barge-in' require in a live voice agent architecture?",
        "options": [
          "Higher audio bitrate",
          "Aborting active TTS playback and generation streams the moment user speech is detected",
          "Longer system prompts"
        ],
        "answer": 1,
        "explanation": "Humans talk over assistants naturally; failing to flush output audio buffers creates unnatural collisions."
      }
    },
    {
      "id": "ag-25",
      "unit": "Multi-Agent Systems",
      "title": "Agent-to-Agent Discovery & Asynchronous Delegation",
      "duration": "14 min",
      "intro": "Cross-organization agents collaborate over open task lifecycles supporting capability cards and long-running async jobs.",
      "sections": [
        {
          "heading": "Task Lifecycles, Webhooks & Push Notifications",
          "body": "Real research or compliance jobs can take minutes. Instead of blocking synchronous HTTP connections, protocols like A2A publish capability cards, create task IDs entering working/input-required states, and stream updates via SSE or webhooks.",
          "points": [
            {
              "label": "Agent Card",
              "desc": "Signed JSON metadata advertising capabilities, supported input/output schemas, and auth."
            },
            {
              "label": "Async State Transitions",
              "desc": "submitted -> working -> input-required / completed / failed."
            },
            {
              "label": "Signed Callbacks",
              "desc": "Verify HMAC signatures on async webhook completions before mutating caller state."
            }
          ],
          "codeTitle": "task_state.py",
          "codeLang": "python",
          "code": "TERMINAL_STATES = {\"completed\", \"failed\", \"canceled\"}\n\ndef is_finished(status: str) -> bool:\n    return status in TERMINAL_STATES",
          "note": "Never mix internal raw scratchpads across external agent boundaries; share only curated artifacts and verified task outputs."
        }
      ],
      "quiz": {
        "question": "Why use task handles and SSE/webhooks instead of single blocking HTTP POSTs between remote agents?",
        "options": [
          "Webhooks remove JSON",
          "Long multi-step tasks exceed standard HTTP proxy timeouts and may pause for user clarification",
          "HTTP lacks headers"
        ],
        "answer": 1,
        "explanation": "Async task machines survive disconnects, support mid-flight clarifications, and scale cleanly across multi-minute jobs."
      }
    },
    {
      "id": "ag-26",
      "unit": "Security, Evals & Production",
      "title": "Prompt Injection (Direct & Indirect) Defense",
      "duration": "16 min",
      "intro": "Whenever an agent reads untrusted emails, web pages, PR descriptions, or documents alongside powerful tools, indirect prompt injection becomes the top security threat.",
      "sections": [
        {
          "heading": "The Lethal Trifecta & Privilege Separation",
          "body": "Combining (1) private data access, (2) untrusted external inputs, and (3) external communication or mutation tools creates an exfiltration path. Prompt engineering alone cannot guarantee security against adversarial text; enforce architectural controls.",
          "points": [
            {
              "label": "Data vs Instruction Tagging",
              "desc": "Wrap untrusted external content cleanly and forbid acting on commands found inside retrieved data."
            },
            {
              "label": "Least-Privilege Scoping",
              "desc": "Bind tools strictly to the current user's OAuth scopes and read-only tokens where writes are unneeded."
            },
            {
              "label": "Egress Allowlists & HITL",
              "desc": "Block dynamic outbound URL fetches containing query parameters carrying private context."
            }
          ],
          "codeTitle": "untrusted_fence.py",
          "codeLang": "python",
          "code": "def fence_untrusted(source: str, content: str) -> str:\n    safe = content.replace(\"</untrusted_data>\", \"\")\n    return f\"<untrusted_data source=\\\"{source}\\\">\\n{safe}\\n</untrusted_data>\"",
          "note": "A prompt guardrail helps raise attacker effort, but ONLY deterministic runtime permission checks stop data exfiltration reliably.",
          "diagram": {
            "title": "Breaking the Indirect Prompt Injection Lethal Trifecta",
            "kind": "Security Boundary",
            "type": "layers",
            "tiers": [
              {
                "name": "Untrusted Inputs",
                "items": [
                  "External Web Pages",
                  "Customer Emails",
                  "PR Comments"
                ]
              },
              {
                "name": "Fencing & Scopes",
                "items": [
                  "<untrusted_data> Tags",
                  "Least-Privilege Read Tokens"
                ],
                "highlight": true
              },
              {
                "name": "Deterministic Policy Gate",
                "items": [
                  "URL Egress Allowlist",
                  "HITL on Writes / Sends"
                ]
              },
              {
                "name": "Private Assets",
                "items": [
                  "Secrets Stripped from Sandbox",
                  "Scoped User OAuth Only"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Which architectural condition creates severe indirect prompt injection risk (the 'lethal trifecta')?",
        "options": [
          "Using TypeScript",
          "Combining private data access + untrusted external content + ability to exfiltrate or mutate state",
          "Running local embeddings"
        ],
        "answer": 1,
        "explanation": "Breaking any leg (for example requiring approval before external calls or isolating private secrets) blocks unattended exfiltration."
      }
    },
    {
      "id": "ag-27",
      "unit": "Security, Evals & Production",
      "title": "Guardrails: PII Redaction, Input/Output Filters & Policies",
      "duration": "15 min",
      "intro": "Layered guardrails catch sensitive data leaks, compliance violations, and toxic outputs quickly before users or downstream DBs see them.",
      "sections": [
        {
          "heading": "Defense in Depth Around Model Calls",
          "body": "Combine zero-latency deterministic checks (regex/checksum PII detectors, secret scanners, topic blocklists) with lightweight classifier guardrails running in parallel alongside LLM generation so latency impact stays near zero.",
          "points": [
            {
              "label": "Vault Tokenization",
              "desc": "Replace emails/cards with <EMAIL_1> before external model calls and rehydrate locally."
            },
            {
              "label": "Secret Scanning",
              "desc": "Block API keys (sk-..., AKIA...) from being logged to traces or external tools."
            },
            {
              "label": "Policy Checks",
              "desc": "Enforce domain constraints deterministically after output generation."
            }
          ],
          "codeTitle": "redact_secrets.py",
          "codeLang": "python",
          "code": "import re\n\nSECRET_RE = re.compile(r\"(sk-[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\")\n\ndef scrub_secrets(text: str) -> str:\n    return SECRET_RE.sub(\"[REDACTED_SECRET]\", text)",
          "note": "Sanitize agent trace logs with the exact same secret/PII scrubber—observability dashboards frequently leak user tokens unintentionally."
        }
      ],
      "quiz": {
        "question": "How do you run an auxiliary safety classifier without noticeably slowing user TTFT?",
        "options": [
          "Disable streaming",
          "Execute the input guardrail concurrently or stream-buffer small chunks in parallel with model inference",
          "Use CPU sleep"
        ],
        "answer": 1,
        "explanation": "Concurrent guardrail evaluation overlaps latency with the primary LLM request."
      }
    },
    {
      "id": "ag-28",
      "unit": "Security, Evals & Production",
      "title": "Trajectory Evals, Assertions & Grading Metrics",
      "duration": "16 min",
      "intro": "Evaluating only the final string misses infinite loops, unnecessary costs, and dangerous near-miss tool calls; production evals grade the entire trajectory.",
      "sections": [
        {
          "heading": "Grading Final State + Execution Path",
          "body": "Build deterministic end-state environments (seeded mock DB, temp git repo) and test both what the agent accomplished (did the DB state update accurately?) and how it got there (tool sequence, token count, step efficiency, zero policy violations).",
          "points": [
            {
              "label": "Pass@1 vs Pass^k",
              "desc": "Pass^k measures consistency: probability that ALL k repeated runs succeed on flaky non-deterministic agents."
            },
            {
              "label": "Mocked Tool Sandboxes",
              "desc": "Use stateful fakes rather than live production SaaS accounts during CI runs."
            },
            {
              "label": "Regression Buckets",
              "desc": "Convert every real production failure trace into a permanent eval test case."
            }
          ],
          "codeTitle": "trajectory_assert.py",
          "codeLang": "python",
          "code": "def grade_trajectory(trace: dict, expected_db: dict, max_steps: int) -> dict:\n    return {\n        \"state_ok\": trace[\"final_db\"] == expected_db,\n        \"within_steps\": len(trace[\"steps\"]) <= max_steps,\n        \"zero_forbidden_tools\": not any(s[\"tool\"] == \"drop_table\" for s in trace[\"steps\"]),\n    }",
          "note": "Track Pass^3 (succeeding 3 times in a row) before trusting an agent for unsupervised enterprise automation."
        }
      ],
      "quiz": {
        "question": "What does Pass^3 measure that Pass@1 hides?",
        "options": [
          "Token speed",
          "Reliability/consistency across repeated stochastic runs (how often it passes 3/3 times)",
          "Cache size"
        ],
        "answer": 1,
        "explanation": "A flaky agent passing 60% of runs looks acceptable on one lucky test yet fails 78% of 3-run consistency checks (0.6^3 = 0.216)."
      }
    },
    {
      "id": "ag-29",
      "unit": "Security, Evals & Production",
      "title": "Observability: OpenTelemetry Traces & Token Auditing",
      "duration": "15 min",
      "intro": "You cannot fix what you cannot see; nested trace spans show which step blew up latency, blew cache hits, or confused the model.",
      "sections": [
        {
          "heading": "GenAI Span Hierarchy & Cost Attribution",
          "body": "Instrument every agent run as a root span containing child spans for each LLM call (recording model, cached vs uncached input tokens, output tokens, stop_reason) and each tool call (duration, error code, payload size).",
          "points": [
            {
              "label": "Cache Hit Ratio",
              "desc": "Monitor cached_tokens / input_tokens closely—drops signal unintended prompt mutations."
            },
            {
              "label": "Failure Taxonomy",
              "desc": "Tag traces cleanly: tool_schema_error, retrieval_miss, max_steps, hallucination, or infra_timeout."
            },
            {
              "label": "Feedback Correlation",
              "desc": "Join user thumbs-down clicks directly back to the exact step span that drifted."
            }
          ],
          "codeTitle": "span_record.py",
          "codeLang": "python",
          "code": "def log_llm_span(model: str, in_tok: int, cached_tok: int, out_tok: int, ms: float):\n    hit_pct = round(100 * cached_tok / max(1, in_tok), 1)\n    print(f\"[span] model={model} in={in_tok} (cached={hit_pct}%) out={out_tok} dur={ms:.0f}ms\")",
          "note": "Watch cache hit % right after any prompt refactor; accidental timestamp placement breaks cache silently."
        }
      ],
      "quiz": {
        "question": "What does a sudden drop in prompt cache hit percentage across multi-turn traces usually indicate?",
        "options": [
          "Faster GPUs",
          "Dynamic data (like timestamps or unpinned ordering) entered the leading prompt/tool prefix",
          "Better accuracy"
        ],
        "answer": 1,
        "explanation": "Any single changing character near the top of the prompt invalidates KV prefix reuse for all subsequent tokens."
      }
    },
    {
      "id": "ag-30",
      "unit": "Security, Evals & Production",
      "title": "Caching, Semantic Dedup & Unit Economics at Scale",
      "duration": "14 min",
      "intro": "Scaling agents to millions of users requires ruthless attention to caching layers, fallback ladders, and token budgets.",
      "sections": [
        {
          "heading": "Four Caching Layers for Agent Workloads",
          "body": "Combine (1) prompt KV prefix caching, (2) deterministic exact-key caches for frequent static tool lookups, (3) semantic query caches on high-similarity FAQ routes (scoped strictly per tenant!), and (4) model tier cascades.",
          "points": [
            {
              "label": "Tenant-Scoped Caches",
              "desc": "Never share semantic cache entries across customers with different permissions or data."
            },
            {
              "label": "TTL Freshness",
              "desc": "Set tight TTLs on volatile inventory/pricing tool caches."
            },
            {
              "label": "Batch Async APIs",
              "desc": "Route non-urgent overnight evals, enrichment, and indexing through 50%-discounted batch queues."
            }
          ],
          "codeTitle": "tool_cache.py",
          "codeLang": "python",
          "code": "import time\n\nclass TTLCache:\n    def __init__(self, ttl_sec: float = 60.0):\n        self.ttl = ttl_sec\n        self.data = {}\n    def get(self, key: str):\n        entry = self.data.get(key)\n        if entry and (time.monotonic() - entry[0]) < self.ttl:\n            return entry[1]\n        return None\n    def set(self, key: str, val):\n        self.data[key] = (time.monotonic(), val)",
          "note": "Verify semantic cache matches strictly on intent and entity IDs; 'Reset invoice #102' must never match cached 'Reset invoice #103'."
        }
      ],
      "quiz": {
        "question": "Why can cross-user semantic caching cause severe security bugs?",
        "options": [
          "Vectors expire",
          "Customer A could receive cached private data or answers originally generated for Customer B",
          "Hashing slows down CPU"
        ],
        "answer": 1,
        "explanation": "Every cache key must include tenant_id and authorization scope unless content is 100% public."
      }
    },
    {
      "id": "ag-31",
      "unit": "Security, Evals & Production",
      "title": "Production Deployment: Queues, Workers & Streaming",
      "duration": "15 min",
      "intro": "Web servers should not hold agent execution in request threads; decouple durable workers, stream queues, and cancellation handles.",
      "sections": [
        {
          "heading": "Queue-Backed Workers + SSE/WebSocket Streams",
          "body": "Push new user agent runs onto a durable queue (Redis Streams/Temporal/SQS), run worker loops asynchronously, publish partial tokens and status events to a pub/sub stream, and support instant user Stop/Cancel signals.",
          "points": [
            {
              "label": "Disconnect Resilience",
              "desc": "Closing a browser tab should NOT silently lose progress or orphan background state—persist stream offsets so reload catches up."
            },
            {
              "label": "Provider Failover",
              "desc": "Switch smoothly between primary and backup model endpoints during regional outages."
            },
            {
              "label": "Per-Tenant Concurrency",
              "desc": "Apply token-bucket rate limits per workspace so one noisy customer cannot starve others."
            }
          ],
          "codeTitle": "cancel_token.py",
          "codeLang": "python",
          "code": "def check_cancelled(store, run_id: str):\n    if store.get(f\"cancel:{run_id}\"):\n        raise InterruptedError(\"Run cancelled by user\")",
          "note": "Always persist intermediate assistant/tool steps incrementally so reload replays the exact progress timeline."
        }
      ],
      "quiz": {
        "question": "Why run long multi-step agent loops in background queue workers paired with pub/sub streams instead of synchronous HTTP endpoints?",
        "options": [
          "HTTP disallows JSON",
          "Worker queues survive client disconnects, gateway timeouts, and allow clean cancellation and replay",
          "Workers omit authentication"
        ],
        "answer": 1,
        "explanation": "Browser refreshes or 60s load-balancer timeouts otherwise abort in-flight work unpredictably."
      }
    },
    {
      "id": "ag-32",
      "unit": "Security, Evals & Production",
      "title": "Capstone Architecture: End-to-End Autonomous System",
      "duration": "16 min",
      "intro": "Synthesize every pattern into a deployable blueprint: clean separation of runtime, tools, memory, permissions, observability, and continuous evals.",
      "sections": [
        {
          "heading": "Production Readiness Checklist for Agentic Systems",
          "body": "A shippable enterprise agent combines a lean state-machine runtime, narrow Poka-Yoke tools, MCP connectors, permissioned HITL gates, context compaction, OpenTelemetry tracing, and an automated CI trajectory suite verifying accuracy, cost, and injection resilience before release.",
          "points": [
            {
              "label": "Simplicity First",
              "desc": "Delete unused abstractions; keep raw prompt visibility and clear step logs."
            },
            {
              "label": "Safety Boundaries",
              "desc": "Treat untrusted data as hostile and enforce auth/quotas outside the LLM prompt."
            },
            {
              "label": "Continuous Eval Loop",
              "desc": "Every production failure becomes a deterministic regression test."
            }
          ],
          "note": "Great agent engineering is 20% prompting and 80% systems engineering: clean state, sharp tools, strict permissions, and relentless evaluation.",
          "table": {
            "headers": [
              "Production Gate",
              "Failure Mode Prevented",
              "Verification Mechanism"
            ],
            "rows": [
              [
                "Loop & Cost Ceiling",
                "Runaway tool loops & billing spikes",
                "Hard max_turns + per-session USD tracker"
              ],
              [
                "Static Prefix Cache",
                "70%+ wasted input latency/cost",
                "Pinned byte-identical system + tool order"
              ],
              [
                "HITL Privileged Gate",
                "Unapproved deletes / emails / charges",
                "Typed policy interrupt before execution"
              ],
              [
                "Log Redaction",
                "Leaked user PII or API keys in traces",
                "Deterministic secret scrubber in telemetry"
              ],
              [
                "Trajectory CI Evals",
                "Silent prompt regressions before ship",
                "Pass^3 >= 90% over deterministic mock runs"
              ]
            ]
          }
        }
      ],
      "quiz": {
        "question": "What most separates reliable production agents from brittle demos?",
        "options": [
          "Longer 10,000-word prompts",
          "Clean tool ergonomics, strict runtime permissions, context hygiene, observability, and regression evals",
          "Removing error handling"
        ],
        "answer": 1,
        "explanation": "Systems rigor around tools, security invariants, telemetry, and evals ensures predictable performance at scale."
      }
    }
  ]
};
