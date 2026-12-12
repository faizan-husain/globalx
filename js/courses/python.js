window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["python"] = {
  "id": "python",
  "title": "Python Programming",
  "icon": "fa-terminal",
  "description": "Complete 34-module mastery from memory model and OOP to AsyncIO, C-extensions, and production services.",
  "modules": [
    {
      "id": "py-01",
      "unit": "Foundations",
      "title": "Python Execution Model, Bytecode & PVM",
      "duration": "10 min",
      "intro": "Understand how CPython compiles .py source into bytecode, caches .pyc files, and executes frames on the Python Virtual Machine.",
      "sections": [
        {
          "heading": "Compilation to Bytecode & Stack Machine",
          "body": "Python is both compiled and interpreted. When you run a script, CPython parses your source into an Abstract Syntax Tree (AST), compiles it into platform-independent bytecode instructions stored in __pycache__, and executes those opcodes on a stack-based Virtual Machine (PVM). Understanding this explains why syntax errors appear before any line runs, while type errors surface at runtime.",
          "points": [
            {
              "label": "Lexer & Parser",
              "desc": "Tokenizes indentation and builds a concrete/abstract syntax tree."
            },
            {
              "label": "Bytecode (.pyc)",
              "desc": "Cached bytecode skips re-parsing unchanged modules on subsequent imports."
            },
            {
              "label": "PVM Eval Loop",
              "desc": "Executes stack opcodes frame-by-frame inside CPython."
            }
          ],
          "diagram": {
            "title": "CPython Compilation & Bytecode Evaluation Pipeline",
            "kind": "Runtime Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Source (.py)",
                "sub": "UTF-8 Python syntax"
              },
              {
                "label": "AST Parser",
                "sub": "Tokenize & build tree"
              },
              {
                "label": "Bytecode (.pyc)",
                "sub": "__pycache__ opcodes",
                "highlight": true
              },
              {
                "label": "PVM Stack Loop",
                "sub": "C evaluation frame"
              }
            ]
          }
        },
        {
          "heading": "Inspecting Bytecode with dis",
          "body": "You can inspect exact instructions CPython emits for any function using the built-in dis module. Comparing bytecode reveals why local variable loads (LOAD_FAST) are noticeably faster than global lookups (LOAD_GLOBAL).",
          "codeTitle": "inspect_bytecode.py",
          "codeLang": "python",
          "code": "import dis\n\ndef compute_discount(price: float, rate: float) -> float:\n    savings = price * rate\n    return price - savings\n\ndis.dis(compute_discount)"
        },
        {
          "heading": "Production Takeaway",
          "body": "Because local variable slots live in a fixed C array per frame, binding hot global lookups (like math.sqrt) to a local variable inside tight numerical loops avoids repeated dictionary lookups.",
          "note": "Always run Python inside an isolated virtual environment (python -m venv .venv) so project dependencies never collide with system packages."
        }
      ],
      "quiz": {
        "question": "What is stored inside Python's __pycache__/*.pyc files?",
        "options": [
          "Native x86 machine binaries",
          "Compiled Python bytecode to speed up subsequent module imports",
          "Encrypted source code"
        ],
        "answer": 1,
        "explanation": "CPython caches compiled bytecode in .pyc files so unchanged modules skip lexing and parsing on future imports."
      }
    },
    {
      "id": "py-02",
      "unit": "Foundations",
      "title": "Variables, Object References & Mutability",
      "duration": "11 min",
      "intro": "Master Python's reference model, identity vs equality (is vs ==), interning, and mutable vs immutable objects.",
      "sections": [
        {
          "heading": "Names Point to Objects on the Heap",
          "body": "In CPython, every value—even integers and functions—is a heap-allocated PyObject carrying a reference count and type pointer. Variables are labels bound in a namespace dictionary. Assigning b = a does not copy bytes; it binds b to the identical object id(a) == id(b).",
          "points": [
            {
              "label": "Immutable Types",
              "desc": "int, float, str, tuple, frozenset, bytes—operations produce new objects."
            },
            {
              "label": "Mutable Types",
              "desc": "list, dict, set, bytearray—in-place edits affect all aliases."
            },
            {
              "label": "is vs ==",
              "desc": "'is' compares memory identity (always use 'is None'); '==' compares logical value."
            }
          ],
          "diagram": {
            "title": "CPython Object Model: Names Reference Typed Heap Objects",
            "kind": "Memory Model",
            "type": "layers",
            "tiers": [
              {
                "name": "Namespace Frame",
                "items": [
                  "x ─────────┐",
                  "y ─────────┘"
                ]
              },
              {
                "name": "PyObject Header",
                "items": [
                  "ob_refcnt: 2",
                  "ob_type → list"
                ],
                "highlight": true
              },
              {
                "name": "Heap Payload",
                "items": [
                  "[ ptr_0, ptr_1, ptr_2 ]",
                  "GC Tracking Link"
                ]
              }
            ]
          }
        },
        {
          "heading": "Shallow vs Deep Copying",
          "body": "Calling list.copy() or slicing [:] performs a shallow copy: the outer container is new, but nested mutable items remain shared references. Use copy.deepcopy() when nested structures must be isolated independently.",
          "codeTitle": "aliasing_copy.py",
          "codeLang": "python",
          "code": "import copy\n\nmatrix = [[1, 2], [3, 4]]\nshallow = matrix.copy()\ndeep = copy.deepcopy(matrix)\n\nshallow[0].append(99)\nprint(\"Original:\", matrix)  # [[1, 2, 99], [3, 4]]\nprint(\"Deep:\", deep)        # [[1, 2], [3, 4]]"
        },
        {
          "heading": "Common Pitfall",
          "body": "Initializing a 2D grid with [[0] * 3] * 3 creates three references to the exact same inner list. Changing grid[0][0] changes all three rows. Always use [[0] * 3 for _ in range(3)].",
          "note": "Check identity with 'x is None' or 'x is not None', never 'x == None', because custom classes can override __eq__."
        }
      ],
      "quiz": {
        "question": "Why should you always check None with 'x is None' rather than 'x == None'?",
        "options": [
          "'is' is faster and cannot be tricked by custom __eq__ methods",
          "'==' raises SyntaxError with None",
          "'is' converts types automatically"
        ],
        "answer": 0,
        "explanation": "None is a singleton object; 'is' checks exact object identity directly in O(1) without calling __eq__."
      }
    },
    {
      "id": "py-03",
      "unit": "Foundations",
      "title": "Numeric Types, Precision & Arithmetic",
      "duration": "10 min",
      "intro": "Work accurately with arbitrary-precision ints, IEEE-754 floats, Decimal for finance, and Fraction.",
      "sections": [
        {
          "heading": "Arbitrary-Precision Integers vs Binary Floats",
          "body": "Python integers grow automatically to arbitrary precision without 32-bit or 64-bit overflow. Standard float uses 64-bit IEEE-754 binary floating point, which cannot represent base-10 decimals like 0.10 or 0.20 without tiny representation error.",
          "codeTitle": "decimal_money.py",
          "codeLang": "python",
          "code": "from decimal import Decimal, ROUND_HALF_UP\n\nprint(0.1 + 0.2)  # 0.30000000000000004 (binary float drift)\n\nprice = Decimal(\"19.99\")\ntax = (price * Decimal(\"0.18\")).quantize(Decimal(\"0.01\"), rounding=ROUND_HALF_UP)\nprint(\"Exact tax:\", tax)  # 3.60"
        },
        {
          "heading": "Floor Division & Modulo",
          "body": "Use // for floor integer division (rounded toward negative infinity) and divmod(a, b) when you need both quotient and remainder in one step.",
          "note": "Always pass string literals to Decimal('0.1'), never Decimal(0.1), or you capture the binary float inaccuracy upfront."
        }
      ],
      "quiz": {
        "question": "How should Decimal objects be constructed for exact financial math?",
        "options": [
          "Decimal(0.1)",
          "Decimal('0.1')",
          "float('0.1')"
        ],
        "answer": 1,
        "explanation": "Passing a string preserves exact base-10 digits without first converting through IEEE-754 binary float."
      }
    },
    {
      "id": "py-04",
      "unit": "Foundations",
      "title": "Strings, Unicode, UTF-8 & Formatting",
      "duration": "11 min",
      "intro": "Understand str (Unicode code points) vs bytes (UTF-8 encoded), f-string formatting, and safe string building.",
      "sections": [
        {
          "heading": "Text (str) vs Binary (bytes)",
          "body": "In Python 3, str represents immutable sequences of Unicode code points, whereas bytes represents raw 8-bit octets. Always decode incoming network/file bytes to str at the boundary ('Unicode sandwich') and encode str back to UTF-8 bytes on output.",
          "codeTitle": "strings_utf8.py",
          "codeLang": "python",
          "code": "raw = \"GlobalX — System Online\".encode(\"utf-8\")\ndecoded = raw.decode(\"utf-8\")\n\nlatency = 12.3456\nlog_line = f\"status=ok latency={latency:.2f}ms bytes={len(raw)}\"\nprint(log_line)"
        },
        {
          "heading": "Efficient String Concatenation",
          "body": "Repeatedly concatenating strings in a loop with s += chunk allocates O(n^2) memory across iterations. Collect pieces in a list and join once with ''.join(chunks) for linear O(n) speed.",
          "note": "Use f'{var=}' during quick debugging to print both variable name and value cleanly."
        }
      ],
      "quiz": {
        "question": "What is the time complexity of joining N small strings using ''.join(parts) vs s += part in a loop?",
        "options": [
          "join() is O(n) while repeated += can degrade to O(n^2)",
          "Both are identical",
          "join() is slower"
        ],
        "answer": 0,
        "explanation": "str.join() computes total buffer length first and copies all chunks in a single O(n) allocation."
      }
    },
    {
      "id": "py-05",
      "unit": "Foundations",
      "title": "Truthiness, Conditionals & Match-Case",
      "duration": "10 min",
      "intro": "Use Pythonic truthiness checks, ternary expressions, short-circuiting, and structural pattern matching.",
      "sections": [
        {
          "heading": "Truthiness & Guard Clauses",
          "body": "Empty containers ([], {}, '', set()), 0, 0.0, and None evaluate to False in boolean context; non-empty containers are True. Write explicit guard clauses that return early rather than nesting deep if/else pyramids.",
          "codeTitle": "pattern_matching.py",
          "codeLang": "python",
          "code": "def route_command(cmd: list[str]) -> str:\n    match cmd:\n        case [\"deploy\", service, \"--env\", env]:\n            return f\"Deploying {service} to {env}\"\n        case [\"rollback\", service]:\n            return f\"Rolling back {service}\"\n        case _:\n            return \"Unknown command\""
        },
        {
          "heading": "Short-Circuit Evaluation",
          "body": "Boolean operators 'and' and 'or' return the actual operand value that decided the result and stop evaluating as soon as the outcome is known—ideal for cheap guards before expensive calls.",
          "note": "Be careful with 'x or default' when 0 or '' are valid values; use 'default if x is None else x' instead."
        }
      ],
      "quiz": {
        "question": "When should you avoid 'val = count or 10'?",
        "options": [
          "When count can legitimately be 0",
          "When count is a positive integer",
          "Always"
        ],
        "answer": 0,
        "explanation": "0 is falsy in Python, so '0 or 10' evaluates to 10 instead of preserving 0."
      }
    },
    {
      "id": "py-06",
      "unit": "Foundations",
      "title": "Loops, Iteration Helpers & Break/Else",
      "duration": "10 min",
      "intro": "Write clean loops with enumerate, zip, reversed, and understand Python's loop 'else' clause.",
      "sections": [
        {
          "heading": "Idiomatic Iteration Tools",
          "body": "Avoid manual i += 1 counters. Combine enumerate() for indices, zip(..., strict=True) for equal-length parallel iteration, and any()/all() for concise predicate checks.",
          "codeTitle": "loop_helpers.py",
          "codeLang": "python",
          "code": "ports = [80, 443, 8080]\nfor port in ports:\n    if port == 22:\n        print(\"SSH found\")\n        break\nelse:\n    print(\"No SSH port exposed\")  # Runs only if loop never hit 'break'"
        },
        {
          "heading": "Zip Strict Mode (3.10+)",
          "body": "By default, zip() silently stops at the shortest iterable. Pass strict=True when mismatched lengths indicate a bug so ValueError triggers immediately.",
          "note": "Using any(cond for x in items) short-circuits on the very first True item—never materialize a full list inside any([...])."
        }
      ],
      "quiz": {
        "question": "When does the 'else:' block attached to a Python 'for' loop execute?",
        "options": [
          "Only when 'break' is executed",
          "Only when the loop completes normally without hitting 'break'",
          "Always"
        ],
        "answer": 1,
        "explanation": "A for/else block runs if and only if the loop finishes without breaking early."
      }
    },
    {
      "id": "py-07",
      "unit": "Core Language",
      "title": "Functions, *args, **kwargs & Scope",
      "duration": "12 min",
      "intro": "Design clear function signatures with positional-only (/), keyword-only (*), and LEGB scope mastery.",
      "sections": [
        {
          "heading": "Expressive Function Signatures",
          "body": "Parameters before '/' are positional-only; parameters after '*' are keyword-only. Forcing configuration flags to be passed by keyword makes call sites self-documenting and safe against positional reordering.",
          "codeTitle": "signatures.py",
          "codeLang": "python",
          "code": "def create_client(endpoint: str, /, *, timeout: float = 5.0, retries: int = 3) -> dict:\n    return {\"endpoint\": endpoint, \"timeout\": timeout, \"retries\": retries}\n\nclient = create_client(\"https://api.globalx.dev\", timeout=2.5, retries=2)"
        },
        {
          "heading": "Avoiding Mutable Default Traps",
          "body": "Default arguments evaluate once at module import time. Always default mutable parameters to None and construct fresh containers inside the function.",
          "note": "Use 'nonlocal' sparingly for closures and avoid 'global' mutation in modular code."
        }
      ],
      "quiz": {
        "question": "In 'def fn(a, /, b, *, c):', how must argument 'c' be passed?",
        "options": [
          "Positionally only",
          "By keyword only (c=...)",
          "Either way"
        ],
        "answer": 1,
        "explanation": "Every parameter after '*' in a Python function signature is keyword-only."
      }
    },
    {
      "id": "py-08",
      "unit": "Core Language",
      "title": "Lists, Slicing & Performance Internals",
      "duration": "11 min",
      "intro": "Master dynamic array over-allocation, slice copy semantics, and collections.deque for O(1) queues.",
      "sections": [
        {
          "heading": "Why pop(0) on a List Is Slow",
          "body": "Python lists are contiguous C pointer arrays. Appending at the end is amortized O(1), but inserting or popping at index 0 shifts every subsequent element—O(n). Use collections.deque for FIFO queues and sliding buffers.",
          "codeTitle": "deque_queue.py",
          "codeLang": "python",
          "code": "from collections import deque\n\nqueue = deque(maxlen=3)\nfor item in [\"req1\", \"req2\", \"req3\", \"req4\"]:\n    queue.append(item)\n\nprint(list(queue))  # ['req2', 'req3', 'req4'] (bounded rolling buffer in O(1))",
          "diagram": {
            "title": "List Append vs Insert(0) Scaling Behavior",
            "kind": "Operation Curve",
            "type": "curve",
            "xLabel": "List Length N (elements)",
            "yLabel": "Work per Operation",
            "series": [
              {
                "label": "list.append(x) O(1)",
                "color": "#34D399",
                "points": [
                  [
                    0,
                    6
                  ],
                  [
                    25,
                    6
                  ],
                  [
                    50,
                    6
                  ],
                  [
                    75,
                    6
                  ],
                  [
                    100,
                    6
                  ]
                ]
              },
              {
                "label": "deque.appendleft(x) O(1)",
                "color": "#38BDF8",
                "points": [
                  [
                    0,
                    8
                  ],
                  [
                    25,
                    8
                  ],
                  [
                    50,
                    8
                  ],
                  [
                    75,
                    8
                  ],
                  [
                    100,
                    8
                  ]
                ]
              },
              {
                "label": "list.insert(0, x) O(N)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    6
                  ],
                  [
                    25,
                    28
                  ],
                  [
                    50,
                    50
                  ],
                  [
                    75,
                    72
                  ],
                  [
                    100,
                    94
                  ]
                ]
              }
            ]
          }
        },
        {
          "heading": "Slicing & Step Stride",
          "body": "Slices [start:stop:step] never raise IndexError when bounds exceed length and return shallow copies. Negative indices index cleanly from the end.",
          "note": "Never mutate a list (e.g. removing items) while iterating over it forward; iterate over a comprehension or copy instead."
        }
      ],
      "quiz": {
        "question": "Which structure gives O(1) popleft() for a FIFO task queue in Python?",
        "options": [
          "list",
          "collections.deque",
          "tuple"
        ],
        "answer": 1,
        "explanation": "deque is implemented as a doubly linked list of blocks, giving O(1) appends and pops on both ends."
      }
    },
    {
      "id": "py-09",
      "unit": "Core Language",
      "title": "Tuples, NamedTuples & Unpacking",
      "duration": "10 min",
      "intro": "Use tuples as immutable heterogeneous records, star-unpacking, and typing.NamedTuple.",
      "sections": [
        {
          "heading": "Extended Iterable Unpacking",
          "body": "Starred targets (*rest) capture variable-length slices cleanly when parsing headers, paths, or log tokens.",
          "codeTitle": "unpacking.py",
          "codeLang": "python",
          "code": "from typing import NamedTuple\n\nclass Endpoint(NamedTuple):\n    host: str\n    port: int\n    tls: bool = True\n\nfirst, *middle, last = [10, 20, 30, 40, 50]\nep = Endpoint(\"db.internal\", 5432)"
        },
        {
          "heading": "Tuple vs List Intent",
          "body": "A single-element tuple requires a trailing comma: (42,), otherwise (42) is just integer 42. Tuples are hashable when all members are hashable, making them valid dictionary keys.",
          "note": "Prefer NamedTuple or @dataclass(frozen=True) over raw positional tuples when records have 3+ fields."
        }
      ],
      "quiz": {
        "question": "What type is x = ('hello') without a trailing comma?",
        "options": [
          "tuple",
          "str",
          "list"
        ],
        "answer": 1,
        "explanation": "Parentheses alone group expressions; a trailing comma ('hello',) is required to create a 1-element tuple."
      }
    },
    {
      "id": "py-10",
      "unit": "Core Language",
      "title": "Dictionaries, Sets & Hash Tables",
      "duration": "12 min",
      "intro": "Understand insertion-ordered compact dicts, defaultdict, Counter, and set algebra.",
      "sections": [
        {
          "heading": "Compact Insertion-Ordered Dictionaries",
          "body": "Since Python 3.7, dicts preserve insertion order as a language guarantee while saving ~20% memory via split indices/entries tables. Use setdefault(), get(), Counter, and defaultdict to write clean aggregation logic.",
          "codeTitle": "dict_tools.py",
          "codeLang": "python",
          "code": "from collections import Counter, defaultdict\n\nevents = [\"login\", \"api\", \"api\", \"logout\", \"api\"]\ncounts = Counter(events)\nprint(counts.most_common(2))  # [('api', 3), ('login', 1)]\n\ngrouped = defaultdict(list)\nfor role, user in [(\"admin\", \"ali\"), (\"dev\", \"sara\"), (\"dev\", \"raj\")]:\n    grouped[role].append(user)"
        },
        {
          "heading": "Set Operations",
          "body": "Sets compute union (a | b), intersection (a & b), difference (a - b), and symmetric difference (a ^ b) in C-speed linear time.",
          "note": "Never mutate keys of an object while it resides inside a set or dict; hashable keys must remain immutable."
        }
      ],
      "quiz": {
        "question": "Which collections class tallies element frequencies and provides .most_common(k)?",
        "options": [
          "defaultdict",
          "Counter",
          "ChainMap"
        ],
        "answer": 1,
        "explanation": "collections.Counter counts hashable items automatically and includes most_common()."
      }
    },
    {
      "id": "py-11",
      "unit": "Core Language",
      "title": "Comprehensions & Generator Expressions",
      "duration": "11 min",
      "intro": "Transform and filter collections concisely with list, dict, set comprehensions, and lazy generators.",
      "sections": [
        {
          "heading": "Readable Comprehensions",
          "body": "Comprehensions run faster than manual list.append loops because CPython uses a dedicated LIST_APPEND opcode without attribute lookup on every iteration.",
          "codeTitle": "comprehensions.py",
          "codeLang": "python",
          "code": "users = [{\"id\": 1, \"active\": True}, {\"id\": 2, \"active\": False}, {\"id\": 3, \"active\": True}]\nactive_ids = [u[\"id\"] for u in users if u[\"active\"]]\nid_map = {u[\"id\"]: u for u in users}\n\n# Lazy sum without allocating an intermediate list\ntotal_sq = sum(x * x for x in range(1_000_000))",
          "diagram": {
            "title": "Memory Consumption: Eager List vs Lazy Generator",
            "kind": "RAM Curve",
            "type": "curve",
            "xLabel": "Items Processed (N)",
            "yLabel": "Peak Memory Footprint",
            "series": [
              {
                "label": "Generator Expression O(1)",
                "color": "#34D399",
                "points": [
                  [
                    0,
                    6
                  ],
                  [
                    25,
                    6
                  ],
                  [
                    50,
                    6
                  ],
                  [
                    75,
                    6
                  ],
                  [
                    100,
                    6
                  ]
                ]
              },
              {
                "label": "List Comprehension O(N)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    4
                  ],
                  [
                    25,
                    25
                  ],
                  [
                    50,
                    48
                  ],
                  [
                    75,
                    72
                  ],
                  [
                    100,
                    96
                  ]
                ]
              }
            ]
          }
        },
        {
          "heading": "Keep Nesting Shallow",
          "body": "If a comprehension spans more than two clauses or becomes hard to scan in 3 seconds, expand it into a clean helper function or regular loop.",
          "note": "Pass generator expressions directly into sum(), min(), max(), any(), all(), or join() to save memory."
        }
      ],
      "quiz": {
        "question": "Which expression avoids creating an intermediate list in memory when computing sum()?",
        "options": [
          "sum([x for x in data])",
          "sum(x for x in data)",
          "sum(list(data))"
        ],
        "answer": 1,
        "explanation": "A generator expression streams items lazily one at a time directly into sum()."
      }
    },
    {
      "id": "py-12",
      "unit": "Core Language",
      "title": "Exceptions & Defensive Error Handling",
      "duration": "11 min",
      "intro": "Design explicit exception hierarchies, try/except/else/finally, and exception chaining with 'raise ... from'.",
      "sections": [
        {
          "heading": "Try / Except / Else / Finally",
          "body": "Keep the try block as narrow as possible so you don't accidentally catch unrelated bugs. Put code that runs only if no exception occurred inside 'else:', and guaranteed cleanup inside 'finally:'.",
          "codeTitle": "error_chaining.py",
          "codeLang": "python",
          "code": "class ConfigError(Exception):\n    pass\n\ndef parse_port(raw: str) -> int:\n    try:\n        port = int(raw)\n    except ValueError as exc:\n        raise ConfigError(f\"Invalid port: {raw!r}\") from exc\n    if not 1 <= port <= 65535:\n        raise ConfigError(\"Port out of range\")\n    return port"
        },
        {
          "heading": "Preserve Root Causes",
          "body": "Using 'raise DomainError(...) from exc' attaches the original traceback as __cause__ so production logs preserve the exact root failure.",
          "note": "Never swallow exceptions silently with 'except Exception: pass'—always log or re-raise."
        }
      ],
      "quiz": {
        "question": "What does 'raise NewError() from old_exc' preserve?",
        "options": [
          "It deletes the original traceback",
          "It chains old_exc as __cause__ so logs keep the root cause",
          "It retries the block"
        ],
        "answer": 1,
        "explanation": "Explicit exception chaining preserves diagnostic context across abstraction layers."
      }
    },
    {
      "id": "py-13",
      "unit": "OOP & Architecture",
      "title": "Classes, Methods & Encapsulation",
      "duration": "12 min",
      "intro": "Master instance, @classmethod, @staticmethod, @property, and __slots__ memory optimization.",
      "sections": [
        {
          "heading": "Properties & Alternate Constructors",
          "body": "Start with plain public attributes; promote to @property only when validation or lazy computation is needed—callers don't have to change syntax. Use @classmethod for clean factory constructors.",
          "codeTitle": "class_design.py",
          "codeLang": "python",
          "code": "class TokenBucket:\n    __slots__ = (\"capacity\", \"_tokens\")\n\n    def __init__(self, capacity: int):\n        self.capacity = capacity\n        self._tokens = float(capacity)\n\n    @classmethod\n    def from_rpm(cls, rpm: int) -> \"TokenBucket\":\n        return cls(capacity=max(1, rpm // 60))"
        },
        {
          "heading": "Memory Savings with __slots__",
          "body": "Normally every Python instance allocates a dynamic __dict__. Defining __slots__ stores attributes in fixed C offsets, reducing memory per instance by 40-60% when creating millions of objects.",
          "note": "Prefix internal helper attributes with a single underscore (_tokens) as Python's convention for non-public API."
        }
      ],
      "quiz": {
        "question": "What is the primary benefit of defining __slots__ on a class instantiated millions of times?",
        "options": [
          "Enables multiple inheritance",
          "Eliminates per-instance __dict__, drastically lowering RAM usage",
          "Makes fields globally readable"
        ],
        "answer": 1,
        "explanation": "__slots__ replaces each instance's hash-table __dict__ with compact fixed slots."
      }
    },
    {
      "id": "py-14",
      "unit": "OOP & Architecture",
      "title": "Dunder Methods & Python Data Model",
      "duration": "12 min",
      "intro": "Implement __repr__, __eq__, __hash__, __len__, __iter__, and operator overloading idiomatically.",
      "sections": [
        {
          "heading": "Integrating with Built-in Syntax",
          "body": "Python syntax delegates directly to special methods: len(x) calls x.__len__(), x[k] calls x.__getitem__(k), and repr(x) calls __repr__. Always implement an unambiguous __repr__ for debugging.",
          "codeTitle": "dunder_vector.py",
          "codeLang": "python",
          "code": "class Vector2D:\n    def __init__(self, x: float, y: float):\n        self.x, self.y = x, y\n\n    def __repr__(self) -> str:\n        return f\"Vector2D(x={self.x!r}, y={self.y!r})\"\n\n    def __add__(self, other: \"Vector2D\") -> \"Vector2D\":\n        if not isinstance(other, Vector2D):\n            return NotImplemented\n        return Vector2D(self.x + other.x, self.y + other.y)"
        },
        {
          "heading": "Return NotImplemented for Unknown Operands",
          "body": "Returning NotImplemented (instead of raising TypeError) lets Python try the right operand's reflected __radd__ method automatically.",
          "note": "If a class defines __eq__, Python sets __hash__ = None automatically unless both __eq__ and __hash__ are implemented consistently for immutable objects."
        }
      ],
      "quiz": {
        "question": "What should __add__ return if the other operand is an unsupported type?",
        "options": [
          "None",
          "NotImplemented",
          "False"
        ],
        "answer": 1,
        "explanation": "Returning NotImplemented signals Python to try other.__radd__(self) before raising TypeError."
      }
    },
    {
      "id": "py-15",
      "unit": "OOP & Architecture",
      "title": "Dataclasses, Enums & Structural Typing",
      "duration": "12 min",
      "intro": "Combine @dataclass, Enum/StrEnum, and typing.Protocol for clean, decoupled domain modeling.",
      "sections": [
        {
          "heading": "Protocols Over Rigid Inheritance",
          "body": "typing.Protocol brings static duck typing: any class with a matching method signature satisfies the interface without needing to inherit from an abstract base class.",
          "codeTitle": "protocols.py",
          "codeLang": "python",
          "code": "from typing import Protocol\nfrom enum import StrEnum\n\nclass Status(StrEnum):\n    ACTIVE = \"active\"\n    PAUSED = \"paused\"\n\nclass Notifier(Protocol):\n    def send(self, msg: str) -> None: ...\n\ndef alert_team(notifier: Notifier, msg: str) -> None:\n    notifier.send(msg)"
        },
        {
          "heading": "StrEnum for JSON-Safe Constants",
          "body": "Python 3.11+ StrEnum behaves both as an Enum and a str, serializing cleanly to JSON and preventing raw string typos.",
          "note": "Prefer composition + Protocol interfaces over deep multi-level class inheritance."
        }
      ],
      "quiz": {
        "question": "Does a class have to inherit from a typing.Protocol to satisfy it?",
        "options": [
          "Yes, always",
          "No—matching the required methods/attributes structurally is enough",
          "Only with ABC"
        ],
        "answer": 1,
        "explanation": "Protocols support structural subtyping (static duck typing) without tight inheritance coupling."
      }
    },
    {
      "id": "py-16",
      "unit": "OOP & Architecture",
      "title": "Modules, Packages & Virtual Environments",
      "duration": "10 min",
      "intro": "Structure clean src-layout packages, absolute vs relative imports, __all__, and venv/uv workflows.",
      "sections": [
        {
          "heading": "Clean src/ Package Layout",
          "body": "Keeping installable packages under src/my_app/ prevents tests from accidentally importing un-installed local directories instead of the packaged distribution.",
          "codeTitle": "project_tree.txt",
          "codeLang": "text",
          "code": "my-service/\n├── pyproject.toml\n├── src/\n│   └── my_service/\n│       ├── __init__.py\n│       ├── config.py\n│       └── api.py\n└── tests/\n    └── test_api.py"
        },
        {
          "heading": "Guard Scripts with __name__ == '__main__'",
          "body": "Wrap CLI entrypoints in if __name__ == '__main__': so importing the module in tests or other tools never triggers side effects.",
          "note": "Avoid circular imports by keeping shared domain models/types in leaf modules with zero upward imports."
        }
      ],
      "quiz": {
        "question": "Why put executable script calls inside 'if __name__ == \"__main__\":'?",
        "options": [
          "It compiles code to C",
          "It prevents script side effects when the file is imported as a module",
          "It enables threads"
        ],
        "answer": 1,
        "explanation": "__name__ equals '__main__' only when run directly, not when imported."
      }
    },
    {
      "id": "py-17",
      "unit": "OOP & Architecture",
      "title": "Pathlib, File I/O, JSON & CSV",
      "duration": "11 min",
      "intro": "Manipulate paths safely cross-platform with pathlib.Path and stream structured JSON/CSV files.",
      "sections": [
        {
          "heading": "Modern pathlib Over os.path",
          "body": "pathlib.Path uses clean / operator joins, reads/writes UTF-8 concisely, and works identically across Windows, macOS, and Linux.",
          "codeTitle": "pathlib_io.py",
          "codeLang": "python",
          "code": "from pathlib import Path\nimport json\n\nout_dir = Path(\"artifacts\") / \"reports\"\nout_dir.mkdir(parents=True, exist_ok=True)\nreport = out_dir / \"summary.json\"\nreport.write_text(json.dumps({\"ok\": True, \"count\": 42}, indent=2), encoding=\"utf-8\")"
        },
        {
          "heading": "Safe Atomic File Writes",
          "body": "To avoid corrupting config files if a crash occurs mid-write, write to a temporary sibling file, flush, and replace atomically with os.replace(tmp, target).",
          "note": "Always pass newline='' when opening files for Python's csv module on Windows to avoid blank rows."
        }
      ],
      "quiz": {
        "question": "Why specify encoding='utf-8' explicitly when opening text files?",
        "options": [
          "Windows defaults to locale encodings like cp1252, causing Unicode errors on UTF-8 files",
          "It compresses files",
          "It prevents read-only locks"
        ],
        "answer": 0,
        "explanation": "Explicit UTF-8 ensures cross-platform consistency regardless of OS locale settings."
      }
    },
    {
      "id": "py-18",
      "unit": "Functional & Meta",
      "title": "Iterators, Iterables & Custom Generators",
      "duration": "12 min",
      "intro": "Master __iter__/__next__ protocols, yield, yield from delegation, and infinite lazy streams.",
      "sections": [
        {
          "heading": "Generators Simplify State Machines",
          "body": "Writing an iterator class manually requires tracking index state inside __next__. A generator function using yield automatically suspends and resumes its local stack frame on each next() call.",
          "codeTitle": "batch_gen.py",
          "codeLang": "python",
          "code": "from typing import Iterator, TypeVar\nT = TypeVar(\"T\")\n\ndef chunked(items: list[T], size: int) -> Iterator[list[T]]:\n    for i in range(0, len(items), size):\n        yield items[i : i + size]",
          "diagram": {
            "title": "Python Iterator Protocol State Lifecycle",
            "kind": "Protocol Flow",
            "type": "flow",
            "steps": [
              {
                "label": "iter(iterable)",
                "sub": "Calls __iter__()"
              },
              {
                "label": "next(iterator)",
                "sub": "Calls __next__() lazily",
                "highlight": true
              },
              {
                "label": "Yield Value",
                "sub": "Suspend frame state"
              },
              {
                "label": "StopIteration",
                "sub": "Clean loop termination"
              }
            ],
            "loopBack": "One element computed per next() demand"
          }
        },
        {
          "heading": "Exhaustion Awareness",
          "body": "Unlike lists, iterators and generators exhaust after one pass. If you need multiple passes, convert to tuple/list once or pass a factory function.",
          "note": "Python 3.12+ also includes itertools.batched() directly in the standard library!"
        }
      ],
      "quiz": {
        "question": "What happens if you loop a second time over an already-consumed generator?",
        "options": [
          "It restarts from the beginning",
          "It yields zero items because the generator is exhausted",
          "It raises MemoryError"
        ],
        "answer": 1,
        "explanation": "Generators are single-pass iterators; once StopIteration fires, subsequent loops produce nothing."
      }
    },
    {
      "id": "py-19",
      "unit": "Functional & Meta",
      "title": "Itertools & Functools Power Tools",
      "duration": "11 min",
      "intro": "Leverage lru_cache, partial, reduce, chain, islice, and groupby for concise data pipelines.",
      "sections": [
        {
          "heading": "Memoization with @functools.cache",
          "body": "Decorating pure deterministic functions with @functools.lru_cache(maxsize=1024) caches results by arguments—turning exponential DP recursion or repeated lookups into O(1) hits.",
          "codeTitle": "functools_demo.py",
          "codeLang": "python",
          "code": "from functools import lru_cache, partial\n\n@lru_cache(maxsize=512)\ndef fib(n: int) -> int:\n    return n if n < 2 else fib(n - 1) + fib(n - 2)\n\npower_of_two = partial(pow, 2)\nprint(fib(40), power_of_two(10))"
        },
        {
          "heading": "Sorting Before itertools.groupby",
          "body": "Unlike SQL GROUP BY, itertools.groupby only collapses consecutive equal keys—always sort the input by the key function first!",
          "note": "Avoid attaching @lru_cache directly onto instance methods (self is retained strongly in the cache, risking memory leaks)."
        }
      ],
      "quiz": {
        "question": "What prerequisite does itertools.groupby() require to group all matching keys together?",
        "options": [
          "Keys must be integers",
          "The input iterable must already be sorted by the grouping key",
          "Inputs must be sets"
        ],
        "answer": 1,
        "explanation": "itertools.groupby creates a new group every time the key changes from the previous element."
      }
    },
    {
      "id": "py-20",
      "unit": "Functional & Meta",
      "title": "Closures & Custom Decorators",
      "duration": "13 min",
      "intro": "Build parameterized decorators, retry wrappers, and class-based decorators cleanly.",
      "sections": [
        {
          "heading": "Parameterized Decorator Factory",
          "body": "To accept arguments like @retry(attempts=3), wrap the decorator in an outer factory function returning the actual decorator.",
          "codeTitle": "retry_factory.py",
          "codeLang": "python",
          "code": "import functools, time\n\ndef retry(attempts: int = 3, delay: float = 0.2):\n    def decorator(fn):\n        @functools.wraps(fn)\n        def wrapper(*args, **kwargs):\n            for i in range(attempts):\n                try:\n                    return fn(*args, **kwargs)\n                except RuntimeError:\n                    if i == attempts - 1:\n                        raise\n                    time.sleep(delay)\n        return wrapper\n    return decorator"
        },
        {
          "heading": "Execution Timing",
          "body": "Decorators execute immediately at module import / function definition time, wrapping the target function once—not on each call.",
          "note": "Use typing.ParamSpec and TypeVar so type checkers preserve autocomplete on decorated functions."
        }
      ],
      "quiz": {
        "question": "When does the outer body of a @decorator run in Python?",
        "options": [
          "When the module/function is defined",
          "Only when an error occurs",
          "At interpreter shutdown"
        ],
        "answer": 0,
        "explanation": "@dec above def f(): executes f = dec(f) immediately at definition time."
      }
    },
    {
      "id": "py-21",
      "unit": "Functional & Meta",
      "title": "Context Managers & Resource Lifetimes",
      "duration": "11 min",
      "intro": "Write __enter__/__exit__ classes, @contextmanager generators, and AsyncExitStack.",
      "sections": [
        {
          "heading": "Clean Context Managers with @contextmanager",
          "body": "Code before yield runs on __enter__; code inside finally after yield runs on __exit__ regardless of exceptions.",
          "codeTitle": "ctx_timer.py",
          "codeLang": "python",
          "code": "from contextlib import contextmanager\nimport time\n\n@contextmanager\ndef measure(label: str):\n    start = time.perf_counter()\n    try:\n        yield\n    finally:\n        print(f\"{label}: {(time.perf_counter() - start)*1000:.1f}ms\")"
        },
        {
          "heading": "Dynamic Resource Stacks",
          "body": "When opening an arbitrary list of files or async sessions at runtime, use contextlib.ExitStack or AsyncExitStack to unwind all resources in reverse order.",
          "note": "Returning True from __exit__ suppresses exceptions—only do this intentionally, never accidentally."
        }
      ],
      "quiz": {
        "question": "Why put cleanup logic in a 'finally:' block inside a @contextmanager generator?",
        "options": [
          "To run cleanup even when the 'with' body raises an exception",
          "To run cleanup twice",
          "To speed up yield"
        ],
        "answer": 0,
        "explanation": "Exceptions inside the 'with' block are thrown into the yield point; finally guarantees cleanup executes."
      }
    },
    {
      "id": "py-22",
      "unit": "Functional & Meta",
      "title": "Static Typing, Generics & Mypy/Pyright",
      "duration": "12 min",
      "intro": "Catch bugs before runtime with TypedDict, TypeVar, ParamSpec, Literal, and strict type checking.",
      "sections": [
        {
          "heading": "Generic Functions & Union Narrowing",
          "body": "Modern Python 3.12 supports clean bracket syntax def first[T](items: list[T]) -> T | None:. Static analyzers verify every caller without any runtime overhead.",
          "codeTitle": "typing_patterns.py",
          "codeLang": "python",
          "code": "from typing import Literal, TypedDict\n\nclass ApiConfig(TypedDict):\n    env: Literal[\"dev\", \"staging\", \"prod\"]\n    workers: int\n\ndef boot(cfg: ApiConfig) -> str:\n    return f\"env={cfg['env']} workers={cfg['workers']}\""
        },
        {
          "heading": "Runtime Enforcement Complementary Tools",
          "body": "Type hints are ignored at runtime by CPython. Pair static checks (Pyright/Mypy) in CI with Pydantic at untrusted API boundaries.",
          "note": "Avoid 'Any' whenever 'object' fits—'object' forces explicit narrowing while 'Any' turns off type checking silently."
        }
      ],
      "quiz": {
        "question": "Does CPython raise a TypeError automatically if you pass an int to a parameter annotated as ': str'?",
        "options": [
          "Yes always",
          "No—type annotations are metadata checked statically by Mypy/Pyright, not enforced by CPython at runtime",
          "Only in 3.12+"
        ],
        "answer": 1,
        "explanation": "Annotations are metadata; static checkers or runtime validators like Pydantic enforce them."
      }
    },
    {
      "id": "py-23",
      "unit": "Functional & Meta",
      "title": "Descriptors & Properties Under the Hood",
      "duration": "12 min",
      "intro": "Understand how @property, methods, ORMs, and Pydantic fields work via __get__, __set__, and __set_name__.",
      "sections": [
        {
          "heading": "Data vs Non-Data Descriptors",
          "body": "Any class defining __get__, __set__, or __delete__ is a descriptor. Descriptors defining __set__ (data descriptors, like @property) take precedence over instance __dict__ during attribute lookup.",
          "codeTitle": "validated_field.py",
          "codeLang": "python",
          "code": "class PositiveInt:\n    def __set_name__(self, owner, name):\n        self.private_name = f\"_{name}\"\n    def __get__(self, obj, objtype=None):\n        return getattr(obj, self.private_name)\n    def __set__(self, obj, value: int):\n        if value <= 0:\n            raise ValueError(\"Must be > 0\")\n        setattr(obj, self.private_name, value)"
        },
        {
          "heading": "Why Bound Methods Work",
          "body": "Even plain Python functions are non-data descriptors! Accessing obj.method triggers function.__get__(obj), returning a bound method object with self pre-filled.",
          "note": "You rarely write raw descriptors day-to-day, yet understanding them unlocks ORM models and frameworks."
        }
      ],
      "quiz": {
        "question": "Which built-in decorator is implemented using Python's descriptor protocol?",
        "options": [
          "@staticmethod and @property",
          "@dataclass only",
          "@functools.wraps"
        ],
        "answer": 0,
        "explanation": "property, classmethod, staticmethod, and regular functions all rely on __get__/__set__ descriptors."
      }
    },
    {
      "id": "py-24",
      "unit": "Concurrency & Systems",
      "title": "The GIL, Threading & Multiprocessing",
      "duration": "13 min",
      "intro": "Choose correctly between threading (I/O-bound), multiprocessing (CPU-bound), and subinterpreters.",
      "sections": [
        {
          "heading": "CPU-Bound vs I/O-Bound Execution",
          "body": "CPython's Global Interpreter Lock (GIL) allows one thread to execute Python bytecode at a time—protecting reference counts—yet threads release the GIL during blocking network/disk I/O and C extensions (NumPy). For heavy CPU Python loops, spawn processes via ProcessPoolExecutor.",
          "codeTitle": "executors.py",
          "codeLang": "python",
          "code": "from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor\n\ndef cpu_heavy(n: int) -> int:\n    return sum(i * i for i in range(n))\n\nif __name__ == \"__main__\":\n    with ProcessPoolExecutor() as pool:\n        results = list(pool.map(cpu_heavy, [200_000, 300_000]))",
          "table": {
            "headers": [
              "Concurrency Model",
              "Blocked By GIL?",
              "Best Workload Type",
              "Memory Overhead"
            ],
            "rows": [
              [
                "threading",
                "Yes (for pure Python CPU)",
                "Legacy blocking network/disk I/O",
                "Low (~KB stack per thread)"
              ],
              [
                "asyncio",
                "Single-threaded (cooperative)",
                "High-concurrency sockets / HTTP APIs",
                "Lowest (tiny coroutine frames)"
              ],
              [
                "multiprocessing",
                "No (separate OS interpreters)",
                "CPU-heavy parsing, pure-Python math",
                "Highest (separate process heap)"
              ]
            ]
          }
        },
        {
          "heading": "Avoid Thread Race Conditions",
          "body": "The GIL does NOT make compound Python operations like counter += 1 atomic! Always protect shared mutable thread state with threading.Lock.",
          "note": "Always guard ProcessPoolExecutor calls under if __name__ == '__main__': on Windows/macOS to prevent recursive spawning."
        }
      ],
      "quiz": {
        "question": "Which executor scales pure-Python CPU-heavy math across multiple CPU cores in standard CPython?",
        "options": [
          "ThreadPoolExecutor",
          "ProcessPoolExecutor",
          "asyncio.TaskGroup"
        ],
        "answer": 1,
        "explanation": "Each worker process runs its own interpreter and GIL, achieving true multi-core CPU parallelism."
      }
    },
    {
      "id": "py-25",
      "unit": "Concurrency & Systems",
      "title": "AsyncIO Event Loop & Coroutines",
      "duration": "13 min",
      "intro": "Master cooperative multitasking, awaitables, event loop scheduling, and avoiding loop starvation.",
      "sections": [
        {
          "heading": "Cooperative Yielding at await",
          "body": "An async def function returns a coroutine object that runs until an await suspends it on an OS selector (epoll/kqueue/IOCP), freeing the single thread to advance thousands of other ready tasks.",
          "codeTitle": "asyncio_basics.py",
          "codeLang": "python",
          "code": "import asyncio\n\nasync def ping(name: str, ms: int) -> str:\n    await asyncio.sleep(ms / 1000)\n    return f\"{name}:ok\"\n\nasync def main():\n    res = await asyncio.gather(ping(\"db\", 40), ping(\"redis\", 15))\n    print(res)\n\nasyncio.run(main())",
          "diagram": {
            "title": "AsyncIO Single-Thread Cooperative Event Loop",
            "kind": "Concurrency Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Coroutine Runs",
                "sub": "Executes until await"
              },
              {
                "label": "Await I/O Future",
                "sub": "Yields control to loop",
                "highlight": true
              },
              {
                "label": "OS epoll / kqueue",
                "sub": "Monitors thousands of FDs"
              },
              {
                "label": "Resume Ready Task",
                "sub": "Continue next await block"
              }
            ],
            "loopBack": "Event loop cycles continuously across ready tasks"
          }
        },
        {
          "heading": "Never Call Blocking Sync Code Inside async def",
          "body": "Calling time.sleep(2) or requests.get() inside an async handler freezes the entire event loop for every connected user. Wrap unavoidable sync calls in await asyncio.to_thread(fn).",
          "note": "Always set explicit timeouts with asyncio.wait_for(..., timeout=5.0) or asyncio.timeout(5.0)."
        }
      ],
      "quiz": {
        "question": "How can you run an unavoidable blocking sync function safely from inside an async coroutine?",
        "options": [
          "Call it directly",
          "await asyncio.to_thread(blocking_fn)",
          "Wrap it in a list"
        ],
        "answer": 1,
        "explanation": "asyncio.to_thread offloads the blocking function onto a worker thread so the event loop stays responsive."
      }
    },
    {
      "id": "py-26",
      "unit": "Concurrency & Systems",
      "title": "TaskGroup, Semaphores & Backpressure",
      "duration": "12 min",
      "intro": "Build resilient async workers with Python 3.11+ TaskGroup, asyncio.Queue, and bounded semaphores.",
      "sections": [
        {
          "heading": "Structured Concurrency with TaskGroup",
          "body": "Unlike asyncio.gather(), TaskGroup cancels remaining sibling tasks immediately if one fails and surfaces clean ExceptionGroups—preventing silent orphaned background tasks.",
          "codeTitle": "async_queue_worker.py",
          "codeLang": "python",
          "code": "import asyncio\n\nasync def worker(q: asyncio.Queue):\n    while True:\n        job = await q.get()\n        try:\n            if job is None:\n                return\n            await asyncio.sleep(0.02)\n        finally:\n            q.task_done()"
        },
        {
          "heading": "Bounded Queues Apply Backpressure",
          "body": "Pass maxsize=100 to asyncio.Queue(maxsize=100) so fast producers naturally pause when downstream consumers saturate instead of exhausting RAM.",
          "note": "Never swallow asyncio.CancelledError without re-raising it; cancellation is how structured concurrency shuts down cleanly."
        }
      ],
      "quiz": {
        "question": "What happens if a worker catches Exception vs BaseException (which includes CancelledError) and ignores it?",
        "options": [
          "Nothing bad",
          "Swallowing CancelledError breaks task cancellation and hangs shutdown",
          "It speeds up TaskGroup"
        ],
        "answer": 1,
        "explanation": "CancelledError inherits from BaseException (since 3.8); always re-raise it after cleanup."
      }
    },
    {
      "id": "py-27",
      "unit": "Concurrency & Systems",
      "title": "Subprocesses, CLI Tools & Argparse",
      "duration": "11 min",
      "intro": "Spawn OS commands safely without shell injection and build clean CLIs with argparse/Typer.",
      "sections": [
        {
          "heading": "Never Pass Untrusted Input with shell=True",
          "body": "Pass command arguments as a list with shell=False (the default) and check=True so OS arguments never undergo shell metacharacter parsing.",
          "codeTitle": "safe_subproc.py",
          "codeLang": "python",
          "code": "import subprocess\n\ndef git_head_sha() -> str:\n    res = subprocess.run(\n        [\"git\", \"rev-parse\", \"--short\", \"HEAD\"],\n        capture_output=True,\n        text=True,\n        check=True,\n        timeout=5,\n    )\n    return res.stdout.strip()"
        },
        {
          "heading": "Timeouts on External Commands",
          "body": "Always pass timeout= to subprocess.run so a hung child process cannot stall your pipeline indefinitely.",
          "note": "Use sys.exit(code) in main() rather than deeply nested exit calls inside library functions."
        }
      ],
      "quiz": {
        "question": "Why pass commands as a list ['ls', path] with shell=False instead of a single string with shell=True?",
        "options": [
          "To bypass OS permissions",
          "To prevent command injection attacks when path contains spaces or shell characters",
          "Because shell=True is deprecated syntax"
        ],
        "answer": 1,
        "explanation": "Passing an argument array executes the binary directly via execve without shell interpretation."
      }
    },
    {
      "id": "py-28",
      "unit": "Concurrency & Systems",
      "title": "Garbage Collection, Weakrefs & Leaks",
      "duration": "11 min",
      "intro": "Understand reference counting, cyclic GC generations, tracemalloc, and weakref caches.",
      "sections": [
        {
          "heading": "Refcounting + Cyclic Garbage Collector",
          "body": "CPython frees objects immediately when their reference count hits zero. A generational cyclic collector periodically sweeps reference cycles (A -> B -> A) that refcounting alone cannot reclaim.",
          "codeTitle": "memory_trace.py",
          "codeLang": "python",
          "code": "import tracemalloc\n\ntracemalloc.start()\ndata = [bytes(1024) for _ in range(500)]\ncurrent, peak = tracemalloc.get_traced_memory()\nprint(f\"Current: {current/1024:.1f} KB, Peak: {peak/1024:.1f} KB\")\ntracemalloc.stop()",
          "diagram": {
            "title": "Generational GC + Reference Counting Defense",
            "kind": "Memory Architecture",
            "type": "layers",
            "tiers": [
              {
                "name": "Refcount == 0",
                "items": [
                  "Immediate Deterministic Deallocation",
                  "Handles ~95% Objects Acyclically"
                ],
                "highlight": true
              },
              {
                "name": "Cyclic GC Gen 0/1/2",
                "items": [
                  "Detects Reference Cycles (a.next = b)",
                  "Reclaims Unreachable Islands"
                ]
              }
            ]
          }
        },
        {
          "heading": "WeakValueDictionary for Caches",
          "body": "When caching objects by ID without wanting the cache itself to prevent garbage collection, use weakref.WeakValueDictionary.",
          "note": "Global module-level lists/dicts that only append and never evict are the #1 cause of Python memory leaks."
        }
      ],
      "quiz": {
        "question": "Why does CPython include a cyclic garbage collector alongside reference counting?",
        "options": [
          "Refcounting cannot free objects referencing each other in a cycle",
          "Refcounting only works on integers",
          "Cyclic GC replaces stack frames"
        ],
        "answer": 0,
        "explanation": "Objects in a reference cycle keep refcounts >= 1 even when unreachable from roots; cyclic GC collects them."
      }
    },
    {
      "id": "py-29",
      "unit": "Testing & Production",
      "title": "Structured Logging & Observability",
      "duration": "11 min",
      "intro": "Replace print() debugging with structured logging, log levels, rotation, and correlation IDs.",
      "sections": [
        {
          "heading": "ContextVars for Request Correlation",
          "body": "Use contextvars.ContextVar to attach request_id / tenant_id transparently across async tasks so every downstream log line traces back to one HTTP call.",
          "codeTitle": "logging_setup.py",
          "codeLang": "python",
          "code": "import logging, contextvars\n\nreq_id_var = contextvars.ContextVar(\"req_id\", default=\"-\")\nlogging.basicConfig(level=logging.INFO, format=\"%(asctime)s %(levelname)s %(message)s\")\nlogger = logging.getLogger(\"globalx\")\n\ndef handle(req_id: str):\n    token = req_id_var.set(req_id)\n    try:\n        logger.info(\"request_processed req_id=%s\", req_id_var.get())\n    finally:\n        req_id_var.reset(token)"
        },
        {
          "heading": "Lazy Formatting in Log Calls",
          "body": "Pass logger.debug('payload=%s', data) instead of an f-string so Python skips string interpolation when debug logging is disabled.",
          "note": "Never log passwords, session tokens, or full credit-card numbers."
        }
      ],
      "quiz": {
        "question": "Why prefer contextvars.ContextVar over threading.local in async Python?",
        "options": [
          "ContextVar isolates state per asyncio task even when thousands of tasks share one thread",
          "threading.local is faster in asyncio",
          "ContextVar persists to disk"
        ],
        "answer": 0,
        "explanation": "Many asyncio tasks share one OS thread; ContextVar follows each logical coroutine task cleanly."
      }
    },
    {
      "id": "py-30",
      "unit": "Testing & Production",
      "title": "Pytest Fixtures, Parametrize & Mocking",
      "duration": "13 min",
      "intro": "Write fast, isolated test suites using fixtures, monkeypatch, unittest.mock, and coverage.",
      "sections": [
        {
          "heading": "Dependency Injection & Fixtures",
          "body": "Pytest fixtures declare setup/teardown cleanly via yield and compose hierarchically. Mock external HTTP/DB boundaries—never mock the unit under test itself.",
          "codeTitle": "test_service.py",
          "codeLang": "python",
          "code": "import pytest\n\n@pytest.fixture\ndef sample_users():\n    return [{\"id\": 1, \"role\": \"admin\"}, {\"id\": 2, \"role\": \"user\"}]\n\ndef test_admin_filter(sample_users):\n    admins = [u for u in sample_users if u[\"role\"] == \"admin\"]\n    assert len(admins) == 1"
        },
        {
          "heading": "Deterministic Clocks & Randomness",
          "body": "Inject clock functions or freeze time in tests instead of calling time.sleep(2) so unit suites stay under 1 second.",
          "note": "Run pytest -q --maxfail=3 for tight feedback loops during development."
        }
      ],
      "quiz": {
        "question": "In a pytest fixture using 'yield resource', when does code after 'yield' execute?",
        "options": [
          "Before the test starts",
          "During teardown after the test finishes (even if it fails)",
          "Only when tests pass"
        ],
        "answer": 1,
        "explanation": "Pytest resumes the fixture generator after the test completes to perform deterministic teardown."
      }
    },
    {
      "id": "py-31",
      "unit": "Testing & Production",
      "title": "HTTP Clients & FastAPI Web Services",
      "duration": "13 min",
      "intro": "Build typed, async REST APIs with FastAPI + Pydantic v2 and consume upstream APIs with httpx.",
      "sections": [
        {
          "heading": "Schema-Validated Endpoints",
          "body": "FastAPI inspects Python type hints and Pydantic models to validate request payloads, serialize responses, and auto-generate OpenAPI documentation.",
          "codeTitle": "fastapi_app.py",
          "codeLang": "python",
          "code": "from fastapi import FastAPI\nfrom pydantic import BaseModel, Field\n\napp = FastAPI()\n\nclass JobRequest(BaseModel):\n    name: str = Field(min_length=2, max_length=64)\n    priority: int = Field(default=1, ge=1, le=10)\n\n@app.post(\"/jobs\")\nasync def create_job(req: JobRequest):\n    return {\"accepted\": True, \"job\": req.name}"
        },
        {
          "heading": "Reuse Shared httpx.AsyncClient",
          "body": "Initialize one httpx.AsyncClient inside FastAPI's lifespan context rather than opening a fresh connection pool per request.",
          "note": "Use 'async def' routes only for non-blocking awaitables; use plain 'def' routes when calling synchronous libraries so FastAPI runs them in a threadpool automatically."
        }
      ],
      "quiz": {
        "question": "How does FastAPI execute a synchronous 'def route():' endpoint?",
        "options": [
          "It blocks the main event loop",
          "It runs it in an AnyIO worker threadpool automatically so the event loop stays responsive",
          "It rejects the route at startup"
        ],
        "answer": 1,
        "explanation": "FastAPI dispatches plain 'def' endpoints to a threadpool while running 'async def' directly on the event loop."
      }
    },
    {
      "id": "py-32",
      "unit": "Testing & Production",
      "title": "SQLite, PostgreSQL & SQLAlchemy 2.0",
      "duration": "13 min",
      "intro": "Write parameterized SQL, manage connection pools, and model async SQLAlchemy 2.0 repositories.",
      "sections": [
        {
          "heading": "Typed SQLAlchemy 2.0 Queries",
          "body": "SQLAlchemy 2.0 unifies sync and async APIs around explicit select() statements and mapped_column() type inference.",
          "codeTitle": "db_query.py",
          "codeLang": "python",
          "code": "import sqlite3\n\nwith sqlite3.connect(\":memory:\") as conn:\n    conn.execute(\"CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT)\")\n    conn.execute(\"INSERT INTO items (name) VALUES (?)\", (\"Gateway\",))\n    rows = conn.execute(\"SELECT id, name FROM items WHERE name = ?\", (\"Gateway\",)).fetchall()\n    print(rows)"
        },
        {
          "heading": "Always Use Explicit Transaction Boundaries",
          "body": "Commit or rollback cleanly per unit of work and enforce pool_pre_ping=True on long-lived DB pools to recover gracefully from dropped idle sockets.",
          "note": "Never interpolate f-strings into SQL—always bind parameters with placeholders."
        }
      ],
      "quiz": {
        "question": "What does pool_pre_ping=True prevent in long-running SQLAlchemy services?",
        "options": [
          "SQL syntax errors",
          "Stale/closed database socket errors after firewall idle timeouts",
          "Missing primary keys"
        ],
        "answer": 1,
        "explanation": "Pre-ping tests checked-out connections with a lightweight ping and recycles dead sockets automatically."
      }
    },
    {
      "id": "py-33",
      "unit": "Testing & Production",
      "title": "Profiling, Cython/NumPy & Performance",
      "duration": "12 min",
      "intro": "Measure bottlenecks with cProfile/py-spy and vectorize math 100x faster using NumPy.",
      "sections": [
        {
          "heading": "Profile Before Optimizing",
          "body": "90% of CPU time usually hides in 5% of functions. Profile realistic workloads with cProfile or sampling profiler py-spy, then vectorize tight numerical loops in C-backed NumPy.",
          "codeTitle": "vectorized.py",
          "codeLang": "python",
          "code": "import numpy as np\n\narr = np.arange(1_000_000, dtype=np.float64)\n# Runs in compiled C SIMD loop (~2ms instead of ~120ms Python loop)\nnorm = np.sqrt(np.sum(arr * arr))"
        },
        {
          "heading": "Algorithmic Wins Beat Micro-Tweaks",
          "body": "Switching an O(n^2) list membership scan to an O(n) set lookup yields 1,000x larger gains than any syntax micro-optimization.",
          "note": "Use bisect for sorted searches and heapq for streaming top-K before reaching for C extensions."
        }
      ],
      "quiz": {
        "question": "Why is NumPy array math dramatically faster than pure Python for-loops?",
        "options": [
          "NumPy skips floating-point math",
          "Operations execute over contiguous typed memory in compiled C/SIMD loops without per-element Python object boxing",
          "NumPy disables RAM caches"
        ],
        "answer": 1,
        "explanation": "Vectorized C routines bypass Python bytecode dispatch and object allocation per number."
      }
    },
    {
      "id": "py-34",
      "unit": "Testing & Production",
      "title": "Packaging (pyproject.toml), Ruff & CI/CD",
      "duration": "11 min",
      "intro": "Build reproducible Python packages, enforce Ruff lint/format rules, and automate releases in CI.",
      "sections": [
        {
          "heading": "Modern Unified Tooling",
          "body": "Define dependencies, build backend (hatchling/setuptools), Ruff rules, and pytest settings inside one clean pyproject.toml. Lock exact versions for reproducible production Docker builds.",
          "codeTitle": "pyproject.toml",
          "codeLang": "toml",
          "code": "[project]\nname = \"globalx-core\"\nversion = \"1.0.0\"\nrequires-python = \">=3.11\"\ndependencies = [\"httpx>=0.27\", \"pydantic>=2.7\"]\n\n[tool.ruff]\nline-length = 100\ntarget-version = \"py311\""
        },
        {
          "heading": "Production Readiness Checklist",
          "body": "CI runs ruff check, mypy, and pytest on every pull request; production containers run non-root with pinned lockfiles and health endpoints.",
          "note": "Congratulations—you now have the complete Python engineering foundation from bytecode internals to production FastAPI services."
        }
      ],
      "quiz": {
        "question": "What does Ruff replace in modern Python CI pipelines?",
        "options": [
          "The Python interpreter",
          "Multiple slower linters/formatters (flake8, isort, black) in one fast Rust tool",
          "PostgreSQL"
        ],
        "answer": 1,
        "explanation": "Ruff runs linting, import sorting, and formatting orders of magnitude faster in a single binary."
      }
    }
  ]
};
