window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["java-spring"] = {
  "id": "java-spring",
  "title": "Java & Spring Boot",
  "icon": "fa-mug-hot",
  "description": "Complete 34-module JVM & Spring Boot track from bytecode and Virtual Threads to JPA, Security, and Docker.",
  "modules": [
    {
      "id": "jv-01",
      "unit": "JVM Foundations",
      "title": "JDK, JRE, Bytecode & HotSpot JIT",
      "duration": "10 min",
      "intro": "Understand how javac compiles .java files to bytecode, how ClassLoaders link classes, and how the HotSpot JIT optimizes hot loops.",
      "sections": [
        {
          "heading": "Interpreter + Tiered JIT Compilation",
          "body": "Unlike purely ahead-of-time C++, Java compiles source into portable JVM bytecode (.class). At runtime, the JVM initially interprets bytecode while profiling call counts, then HotSpot's C1/C2 compilers dynamically compile hot methods to native machine instructions with speculative inlining.",
          "points": [
            {
              "label": "ClassLoader",
              "desc": "Loads, links, and initializes .class files on demand via delegation."
            },
            {
              "label": "Bytecode",
              "desc": "Platform-neutral stack-machine instructions runnable on any OS."
            },
            {
              "label": "JIT Warmup",
              "desc": "Hot paths optimize dynamically after initial execution warmup."
            }
          ],
          "diagram": {
            "title": "Java Compilation to Adaptive HotSpot JIT Execution",
            "kind": "VM Pipeline",
            "type": "flow",
            "steps": [
              {
                "label": "Source (.java)",
                "sub": "javac type checking"
              },
              {
                "label": "Bytecode (.class)",
                "sub": "Platform-neutral ops"
              },
              {
                "label": "Interpreter",
                "sub": "Profiles hot loops"
              },
              {
                "label": "C1 / C2 JIT Native",
                "sub": "Inlined machine code",
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Minimal Modern Java Entrypoint",
          "body": "Modern Java (21+) supports concise entrypoints, var local type inference, and records cleanly without verbose boilerplate.",
          "codeTitle": "BootCheck.java",
          "codeLang": "java",
          "code": "public class BootCheck {\n    public static void main(String[] args) {\n        var runtime = Runtime.version();\n        System.out.println(\"JVM Version: \" + runtime);\n    }\n}"
        },
        {
          "heading": "Engineering Note",
          "body": "Because HotSpot needs warmup iterations to inline virtual calls and eliminate allocations via Escape Analysis, always benchmark Java with JMH after warmup iterations—never time a single cold invocation.",
          "note": "Standardize production services on Long-Term Support (LTS) JDKs such as Java 21."
        }
      ],
      "quiz": {
        "question": "What does the HotSpot JIT compiler do after profiling frequently executed bytecode?",
        "options": [
          "Converts it back to .java files",
          "Compiles hot methods into optimized native CPU machine code",
          "Disables garbage collection"
        ],
        "answer": 1,
        "explanation": "JIT profiling identifies hot paths and compiles them into native instructions with aggressive inlining."
      }
    },
    {
      "id": "jv-02",
      "unit": "JVM Foundations",
      "title": "JVM Memory Areas: Stack, Heap & Metaspace",
      "duration": "11 min",
      "intro": "Distinguish thread-private Stack frames from the shared Heap, Metaspace, and Generational Garbage Collection.",
      "sections": [
        {
          "heading": "Where Primitives and Objects Live",
          "body": "Each thread owns a private Stack storing local primitives and object references. Every 'new' object lives on the shared Heap (unless Escape Analysis scalar-replaces it on the stack). Class metadata lives in native Metaspace.",
          "codeTitle": "MemoryLayout.java",
          "codeLang": "java",
          "code": "public class MemoryLayout {\n    public static void process() {\n        int localCount = 42;             // Stack primitive\n        String tag = new String(\"prod\"); // Reference on Stack -> Object on Heap\n        System.out.println(localCount + \":\" + tag);\n    }\n}",
          "diagram": {
            "title": "JVM Runtime Memory Topology",
            "kind": "Memory Architecture",
            "type": "layers",
            "tiers": [
              {
                "name": "Per-Thread Stacks",
                "items": [
                  "Stack Frames & Locals",
                  "Primitive Values",
                  "Obj References"
                ]
              },
              {
                "name": "Managed Heap (G1 / ZGC)",
                "items": [
                  "Young Gen (Eden + Survivor)",
                  "Old / Tenured Gen"
                ],
                "highlight": true
              },
              {
                "name": "Metaspace (Native)",
                "items": [
                  "Loaded Class Bytecode",
                  "JIT Compiled Machine Code"
                ]
              }
            ]
          }
        },
        {
          "heading": "Generational Hypothesis & GC",
          "body": "Most objects die young (HTTP DTOs, iterators). G1GC and ZGC collect young Eden/Survivor regions frequently in milliseconds while keeping long-lived tenured objects separate.",
          "note": "Set -XX:MaxRAMPercentage=75.0 inside Docker containers so the JVM respects container cgroup memory limits."
        }
      ],
      "quiz": {
        "question": "Where do Java class definitions and method bytecode metadata live since Java 8?",
        "options": [
          "Stack",
          "Metaspace (native memory)",
          "CPU registers"
        ],
        "answer": 1,
        "explanation": "Metaspace replaced PermGen and stores class metadata in native OS memory."
      }
    },
    {
      "id": "jv-03",
      "unit": "JVM Foundations",
      "title": "Primitives, Wrappers, Autoboxing & BigDecimal",
      "duration": "10 min",
      "intro": "Avoid hidden autoboxing allocations and IEEE-754 float errors in financial math.",
      "sections": [
        {
          "heading": "Hidden Cost of Autoboxing",
          "body": "Summing numbers in a List<Integer> or Long sum = 0L; inside a loop repeatedly boxes primitives into heap objects, creating GC pressure. Prefer primitives (long, int, double) and IntStream/LongStream in hot paths.",
          "codeTitle": "ExactMoney.java",
          "codeLang": "java",
          "code": "import java.math.BigDecimal;\nimport java.math.RoundingMode;\n\npublic class ExactMoney {\n    public static BigDecimal addTax(BigDecimal net, BigDecimal rate) {\n        return net.add(net.multiply(rate)).setScale(2, RoundingMode.HALF_UP);\n    }\n}"
        },
        {
          "heading": "Integer Cache Pitfall",
          "body": "Integer.valueOf() caches values from -128 to 127, so == appears to work on small boxed Integers and fails silently above 127. Always compare wrapper objects with .equals().",
          "note": "Always construct BigDecimal from Strings (new BigDecimal('19.99')) or BigDecimal.valueOf(long, scale)."
        }
      ],
      "quiz": {
        "question": "Why can 'Integer a = 200; Integer b = 200; a == b' evaluate to false in Java?",
        "options": [
          "200 overflows Integer",
          "== compares object references, and Java only caches boxed Integers in [-128, 127] by default",
          "Integer is mutable"
        ],
        "answer": 1,
        "explanation": "Outside the [-128, 127] cache, autoboxing creates two distinct Integer objects; always use .equals()."
      }
    },
    {
      "id": "jv-04",
      "unit": "JVM Foundations",
      "title": "Strings, StringBuilder & Text Blocks",
      "duration": "10 min",
      "intro": "Understand String immutability, the String Pool, compact strings, and Java 15+ Text Blocks.",
      "sections": [
        {
          "heading": "String Pool & StringBuilder",
          "body": "String literals live in the interned String Pool and are immutable (thread-safe and safe as Map keys). Inside loops, string concatenation allocates new arrays repeatedly; accumulate into StringBuilder instead.",
          "codeTitle": "TextBlocks.java",
          "codeLang": "java",
          "code": "String json = \"\"\"\n        {\n          \"service\": \"globalx-auth\",\n          \"status\": \"healthy\"\n        }\n        \"\"\";\nvar sb = new StringBuilder();\nfor (int i = 0; i < 5; i++) sb.append(i).append(\",\");"
        },
        {
          "heading": "Compact Strings (Java 9+)",
          "body": "CPython-like Latin-1 encoding stores ASCII-range Strings in 1 byte per char instead of 2-byte UTF-16, cutting String heap footprint nearly in half.",
          "note": "Compare Strings with .equals() or Objects.equals(a, b) for null safety."
        }
      ],
      "quiz": {
        "question": "Which class should be used to build strings incrementally inside a loop in a single thread?",
        "options": [
          "String",
          "StringBuilder",
          "StringTokenizer"
        ],
        "answer": 1,
        "explanation": "StringBuilder mutates an internal resizable char/byte buffer without allocating intermediate Strings."
      }
    },
    {
      "id": "jv-05",
      "unit": "JVM Foundations",
      "title": "Control Flow, Switch Expressions & Pattern Matching",
      "duration": "10 min",
      "intro": "Write exhaustive switch expressions and Java 21 pattern matching with guarded 'when' clauses.",
      "sections": [
        {
          "heading": "Expression-Style Switch",
          "body": "Arrow switch expressions return values directly, never fall through silently, and enforce exhaustiveness at compile time when switching over enums or sealed types.",
          "codeTitle": "SwitchPattern.java",
          "codeLang": "java",
          "code": "static String describe(Object obj) {\n    return switch (obj) {\n        case Integer i when i > 100 -> \"Large int: \" + i;\n        case Integer i -> \"Small int: \" + i;\n        case String s -> \"Text(\" + s.length() + \")\";\n        case null -> \"Null value\";\n        default -> \"Other\";\n    };\n}"
        },
        {
          "heading": "Null Safety in Switch",
          "body": "Adding an explicit 'case null ->' handles null inputs cleanly inside switch without throwing NullPointerException before entering.",
          "note": "Avoid legacy colon 'case X:' fall-through switches—prefer arrow 'case X ->' expressions."
        }
      ],
      "quiz": {
        "question": "What advantage do arrow switch expressions ('case A -> ...') have over legacy 'case A: ... break;'?",
        "options": [
          "They require fewer imports",
          "No accidental fall-through bugs and compiler exhaustiveness checking",
          "They mutate inputs"
        ],
        "answer": 1,
        "explanation": "Arrow cases execute only the matched branch and enforce complete coverage when returning a value."
      }
    },
    {
      "id": "jv-06",
      "unit": "OOP & Modern Java",
      "title": "Classes, Encapsulation & Immutability",
      "duration": "11 min",
      "intro": "Design clean constructors, defensive copies, final fields, and value objects.",
      "sections": [
        {
          "heading": "Why Immutability Simplifies Concurrency",
          "body": "An immutable object (final class, private final fields, no setters, defensive copies on mutable inputs) can be shared freely across 1,000 threads without synchronization locks.",
          "codeTitle": "MoneyValue.java",
          "codeLang": "java",
          "code": "public final class MoneyValue {\n    private final long cents;\n    private final String currency;\n\n    public MoneyValue(long cents, String currency) {\n        if (cents < 0) throw new IllegalArgumentException(\"Negative amount\");\n        this.cents = cents;\n        this.currency = java.util.Objects.requireNonNull(currency);\n    }\n    public long cents() { return cents; }\n}"
        },
        {
          "heading": "Builder Pattern for Complex Configs",
          "body": "When a class has 5+ optional parameters, replace telescoping constructors with a clean static Builder.",
          "note": "Validate invariants right inside the constructor so invalid objects can never exist."
        }
      ],
      "quiz": {
        "question": "What must an immutable class do if its constructor receives a mutable java.util.List?",
        "options": [
          "Store the caller's list directly",
          "Make a defensive copy (List.copyOf(input)) so caller mutations cannot alter internal state",
          "Make the list public"
        ],
        "answer": 1,
        "explanation": "List.copyOf() creates an unmodifiable snapshot immune to external list modifications."
      }
    },
    {
      "id": "jv-07",
      "unit": "OOP & Modern Java",
      "title": "Inheritance vs Composition & Interfaces",
      "duration": "11 min",
      "intro": "Favor composition and narrow interfaces over fragile base-class inheritance.",
      "sections": [
        {
          "heading": "Favor Composition Over Inheritance",
          "body": "Inheriting concrete classes couples subclasses tightly to internal implementation details ('fragile base class'). Injecting interface dependencies via composition lets you swap implementations and mock tests cleanly.",
          "codeTitle": "CompositionDemo.java",
          "codeLang": "java",
          "code": "interface AuditSink { void write(String event); }\n\nclass OrderProcessor {\n    private final AuditSink sink;\n    OrderProcessor(AuditSink sink) { this.sink = sink; }\n    void complete(String id) { sink.write(\"ORDER_DONE:\" + id); }\n}"
        },
        {
          "heading": "Default & Private Interface Methods",
          "body": "Interfaces can define default helper methods and private shared helpers while remaining pure behavioral contracts without instance state.",
          "note": "Always annotate overridden methods with @Override so typos fail at compile time."
        }
      ],
      "quiz": {
        "question": "Why is interface-based composition usually preferred over concrete class inheritance?",
        "options": [
          "Java does not support inheritance",
          "Composition decouples behavior, avoids fragile superclass coupling, and supports multiple contracts",
          "Interfaces run without JVM"
        ],
        "answer": 1,
        "explanation": "Composition lets classes depend on abstract contracts and swap collaborators easily."
      }
    },
    {
      "id": "jv-08",
      "unit": "OOP & Modern Java",
      "title": "Java 21 Records & Sealed Hierarchies",
      "duration": "11 min",
      "intro": "Model algebraic data types (ADTs) safely with records and sealed interfaces.",
      "sections": [
        {
          "heading": "Data-Oriented Programming in Java",
          "body": "Combining sealed interfaces + records + exhaustive switch gives Java full algebraic data types—the compiler errors out immediately if a new variant is added and a switch forgets to handle it.",
          "codeTitle": "ResultAdt.java",
          "codeLang": "java",
          "code": "public sealed interface Result<T> permits Result.Ok, Result.Err {\n    record Ok<T>(T value) implements Result<T> {}\n    record Err<T>(String error) implements Result<T> {}\n}"
        },
        {
          "heading": "Compact Constructors for Validation",
          "body": "Records allow a compact constructor 'public UserRecord { Objects.requireNonNull(email); }' to validate arguments before fields are assigned.",
          "note": "Never wrap mutable JPA @Entity classes as records—JPA proxies require no-arg constructors and mutable fields; use records for DTOs!"
        }
      ],
      "quiz": {
        "question": "Why are Java records great for API DTOs but unsuitable for JPA @Entity classes?",
        "options": [
          "Records cannot hold Strings",
          "Records are implicitly final and immutable, whereas JPA proxies require mutable fields and non-final classes",
          "Records cannot serialize to JSON"
        ],
        "answer": 1,
        "explanation": "JPA/Hibernate requires a non-final class with a no-arg constructor and mutable state."
      }
    },
    {
      "id": "jv-09",
      "unit": "OOP & Modern Java",
      "title": "Enums, Annotations & Reflection Basics",
      "duration": "10 min",
      "intro": "Attach behavior to rich Java enums and understand how Spring/Jackson read annotations.",
      "sections": [
        {
          "heading": "Rich Enums With Methods",
          "body": "Java enums are full singleton classes capable of holding fields, constructors, and abstract/overridden methods—ideal for strategy tables.",
          "codeTitle": "TierEnum.java",
          "codeLang": "java",
          "code": "public enum PlanTier {\n    FREE(100), PRO(5000), ENTERPRISE(100000);\n    private final int rpmLimit;\n    PlanTier(int rpmLimit) { this.rpmLimit = rpmLimit; }\n    public int rpmLimit() { return rpmLimit; }\n}"
        },
        {
          "heading": "Runtime Annotations",
          "body": "Frameworks like Spring and Jackson inspect @Retention(RetentionPolicy.RUNTIME) annotations during startup or via generated bytecode.",
          "note": "Use EnumSet and EnumMap whenever keys/elements are enum constants—they use ultra-fast bitvectors/arrays internally."
        }
      ],
      "quiz": {
        "question": "Which Map implementation is fastest and most memory-compact when keys are Enum constants?",
        "options": [
          "HashMap",
          "EnumMap",
          "TreeMap"
        ],
        "answer": 1,
        "explanation": "EnumMap backs entries with a direct array indexed by enum ordinal—O(1) with zero hashing."
      }
    },
    {
      "id": "jv-10",
      "unit": "OOP & Modern Java",
      "title": "Exceptions, Optional & Defensive APIs",
      "duration": "11 min",
      "intro": "Distinguish checked vs unchecked exceptions, apply try-with-resources, and use Optional properly.",
      "sections": [
        {
          "heading": "Domain Exceptions & Optional Return Types",
          "body": "Modern Java backends favor meaningful unchecked RuntimeExceptions for unrecoverable/domain errors mapped in a global @RestControllerAdvice, and Optional<T> strictly for method return values that may legitimately be absent.",
          "codeTitle": "OptionalSafe.java",
          "codeLang": "java",
          "code": "import java.util.Optional;\n\npublic class UserRepo {\n    Optional<String> findRole(String uid) {\n        return \"u1\".equals(uid) ? Optional.of(\"ADMIN\") : Optional.empty();\n    }\n    String roleOrDefault(String uid) {\n        return findRole(uid).orElse(\"GUEST\");\n    }\n}"
        },
        {
          "heading": "Optional Anti-Patterns",
          "body": "Never pass Optional as a method parameter or store it in a field, and never call .get() without checking or using .orElseThrow().",
          "note": "Prefer .orElseGet(() -> compute()) over .orElse(compute()) when the fallback is expensive, because .orElse() evaluates eagerly."
        }
      ],
      "quiz": {
        "question": "What is the subtle difference between opt.orElse(expensive()) and opt.orElseGet(() -> expensive())?",
        "options": [
          "None",
          "orElse() calls expensive() eagerly even when opt is present; orElseGet() is lazy",
          "orElseGet() throws if opt is present"
        ],
        "answer": 1,
        "explanation": "Java evaluates method arguments before calling orElse(), whereas orElseGet() invokes the Supplier only on empty."
      }
    },
    {
      "id": "jv-11",
      "unit": "Collections & Streams",
      "title": "Lists, Sets & ArrayDeque Internals",
      "duration": "11 min",
      "intro": "Choose ArrayList vs LinkedList vs ArrayDeque vs HashSet based on memory layout and complexity.",
      "sections": [
        {
          "heading": "ArrayList Almost Always Beats LinkedList",
          "body": "Despite LinkedList's O(1) theoretical middle removal once positioned, chasing heap node pointers destroys CPU cache locality. ArrayList and ArrayDeque outperform LinkedList in nearly every benchmark.",
          "codeTitle": "DequeStack.java",
          "codeLang": "java",
          "code": "import java.util.ArrayDeque;\nimport java.util.Deque;\n\nDeque<String> stack = new ArrayDeque<>();\nstack.push(\"step1\");\nstack.push(\"step2\");\nSystem.out.println(stack.pop()); // step2"
        },
        {
          "heading": "Unmodifiable Collections",
          "body": "Use List.of(...) and Set.of(...) for concise immutable collections (they reject nulls intentionally to prevent NPE surprises).",
          "note": "Pre-size collections like new ArrayList<>(expectedSize) when loading known counts."
        }
      ],
      "quiz": {
        "question": "Why does ArrayList usually outperform LinkedList even for moderate insertions?",
        "options": [
          "ArrayList skips bounds checks",
          "Contiguous array backing aligns with CPU cache lines whereas LinkedList chases scattered heap pointers",
          "LinkedList cannot store objects"
        ],
        "answer": 1,
        "explanation": "Hardware prefetchers and L1/L2 caches strongly favor contiguous arrays."
      }
    },
    {
      "id": "jv-12",
      "unit": "Collections & Streams",
      "title": "HashMap, equals/hashCode & TreeMap",
      "duration": "12 min",
      "intro": "Understand HashMap treeification, the equals/hashCode contract, and sorted NavigableMaps.",
      "sections": [
        {
          "heading": "The Golden equals() and hashCode() Contract",
          "body": "If a.equals(b) is true, a.hashCode() MUST equal b.hashCode(). Violating this breaks HashMap and HashSet lookups completely. Always override both together (or use a record).",
          "codeTitle": "HashMapOps.java",
          "codeLang": "java",
          "code": "import java.util.*;\n\nMap<String, Integer> hits = new HashMap<>();\nhits.merge(\"/api/auth\", 1, Integer::sum);\nhits.computeIfAbsent(\"/api/health\", k -> 0);",
          "diagram": {
            "title": "Java 8+ HashMap Bucket Collision Resolution",
            "kind": "Hash Architecture",
            "type": "layers",
            "tiers": [
              {
                "name": "Hash Spread & Index",
                "items": [
                  "(h = key.hashCode()) ^ (h >>> 16)",
                  "table[index = (N - 1) & h]"
                ]
              },
              {
                "name": "Bucket Node (<=7)",
                "items": [
                  "Singly Linked Node Chain",
                  "O(1) Expected Lookup"
                ]
              },
              {
                "name": "TreeNode (>=8 Nodes)",
                "items": [
                  "Auto-Balances to Red-Black Tree",
                  "Guarantees O(log n) Worst Case"
                ],
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Java 8+ Bucket Treeification",
          "body": "When 8+ colliding keys land in the same bucket (and capacity >= 64), HashMap converts that bucket's list into a Red-Black tree—capping lookup at O(log n) against hash-flooding DoS.",
          "note": "Use ConcurrentHashMap instead of Collections.synchronizedMap() in multithreaded code."
        }
      ],
      "quiz": {
        "question": "What happens in a HashMap if a class overrides equals() without overriding hashCode()?",
        "options": [
          "Compile error",
          "Two logically equal objects can produce different hashCodes and fail to match in HashMap/HashSet",
          "HashMap sorts keys alphabetically"
        ],
        "answer": 1,
        "explanation": "HashMap routes lookups to the bucket matching hashCode() before calling equals()."
      }
    },
    {
      "id": "jv-13",
      "unit": "Collections & Streams",
      "title": "Generics, Wildcards (PECS) & Type Erasure",
      "duration": "12 min",
      "intro": "Master upper/lower bounded wildcards (? extends T / ? super T) and understand JVM type erasure.",
      "sections": [
        {
          "heading": "PECS: Producer Extends, Consumer Super",
          "body": "If a parameter only produces T items you read from, declare List<? extends T>. If it consumes T items you write into it, declare List<? super T>.",
          "codeTitle": "PecsUtil.java",
          "codeLang": "java",
          "code": "import java.util.List;\n\npublic class PecsUtil {\n    public static double sumNumbers(List<? extends Number> src) {\n        return src.stream().mapToDouble(Number::doubleValue).sum();\n    }\n    public static void addIntegers(List<? super Integer> dest) {\n        dest.add(10);\n        dest.add(20);\n    }\n}"
        },
        {
          "heading": "Type Erasure",
          "body": "At runtime, List<String> and List<Integer> both erase to raw List—so you cannot write 'new T()' or 'obj instanceof List<String>'.",
          "note": "Pass Class<T> tokens explicitly when frameworks need runtime type metadata."
        }
      ],
      "quiz": {
        "question": "According to the PECS rule, how should a method parameter that only reads Numbers from a list be typed?",
        "options": [
          "List<? super Number>",
          "List<? extends Number>",
          "List<?>"
        ],
        "answer": 1,
        "explanation": "Producer Extends allows passing List<Integer>, List<Double>, or List<Number> safely for reading."
      }
    },
    {
      "id": "jv-14",
      "unit": "Collections & Streams",
      "title": "Functional Interfaces & Method References",
      "duration": "10 min",
      "intro": "Use Function, Predicate, Consumer, Supplier, and concise method references cleanly.",
      "sections": [
        {
          "heading": "Standard Functional Interfaces",
          "body": "java.util.function provides Function<T,R>, Predicate<T>, Consumer<T>, and Supplier<T>—the building blocks for Streams, Optional, and Spring callbacks.",
          "codeTitle": "FuncCompose.java",
          "codeLang": "java",
          "code": "import java.util.function.Function;\nimport java.util.function.Predicate;\n\nPredicate<String> nonBlank = s -> s != null && !s.isBlank();\nFunction<String, String> normalize = String::trim;\nFunction<String, String> lower = normalize.andThen(String::toLowerCase);"
        },
        {
          "heading": "Effectively Final Capture",
          "body": "Lambdas can capture local variables only if they are final or effectively final, preventing subtle race bugs across async threads.",
          "note": "Prefer method references (User::id) over verbose lambdas (u -> u.id()) when no extra logic runs."
        }
      ],
      "quiz": {
        "question": "Which standard functional interface takes one argument T and returns a boolean?",
        "options": [
          "Supplier<T>",
          "Predicate<T>",
          "Consumer<T>"
        ],
        "answer": 1,
        "explanation": "Predicate<T> defines boolean test(T t)."
      }
    },
    {
      "id": "jv-15",
      "unit": "Collections & Streams",
      "title": "Stream API, Collectors & Grouping",
      "duration": "12 min",
      "intro": "Master lazy pipelines, flatMap, Collectors.groupingBy, partitioningBy, and parallel stream caveats.",
      "sections": [
        {
          "heading": "Rich Grouping & Mapping Collectors",
          "body": "Streams excel at transforming and summarizing data declaratively. Use flatMap to flatten nested collections and Collectors.toMap / groupingBy to build lookup indices.",
          "codeTitle": "StreamReports.java",
          "codeLang": "java",
          "code": "import java.util.*;\nimport java.util.stream.Collectors;\n\nrecord Tx(String tenant, long cents) {}\n\nMap<String, Long> totals = txs.stream().collect(\n    Collectors.groupingBy(Tx::tenant, Collectors.summingLong(Tx::cents))\n);",
          "diagram": {
            "title": "Lazy Stream Execution (Fused Loop per Element)",
            "kind": "Stream Pipeline",
            "type": "flow",
            "steps": [
              {
                "label": "Collection Source",
                "sub": "Spliterator feed"
              },
              {
                "label": ".filter() Lazy",
                "sub": "Drops non-matching early"
              },
              {
                "label": ".map() Lazy",
                "sub": "Transforms passing item",
                "highlight": true
              },
              {
                "label": ".collect() Terminal",
                "sub": "Triggers whole pipeline"
              }
            ]
          }
        },
        {
          "heading": "When to Avoid .parallelStream()",
          "body": "Parallel streams share the global ForkJoinPool.commonPool(). Calling blocking I/O (HTTP/DB) inside parallelStream() starves the entire JVM! Reserve parallelStream strictly for pure CPU work on large datasets.",
          "note": "Never mutate external Lists inside .forEach()—always collect cleanly with .toList() or .collect()."
        }
      ],
      "quiz": {
        "question": "Why should you NEVER execute blocking database or HTTP calls inside .parallelStream()?",
        "options": [
          "Streams cannot make HTTP calls",
          "It blocks the shared JVM ForkJoinPool.commonPool() used by the whole application",
          "It converts Strings to bytes"
        ],
        "answer": 1,
        "explanation": "Use dedicated Executors or Java 21 Virtual Threads for blocking I/O, never commonPool parallel streams."
      }
    },
    {
      "id": "jv-16",
      "unit": "Concurrency & I/O",
      "title": "Threads, Synchronized & Memory Visibility",
      "duration": "12 min",
      "intro": "Understand race conditions, volatile happens-before guarantees, synchronized monitors, and ReentrantLock.",
      "sections": [
        {
          "heading": "Atomicity vs Visibility (volatile)",
          "body": "Marking a flag 'volatile boolean running = true' guarantees updates are visible immediately across CPU cores, but does NOT make compound read-modify-write operations like count++ atomic. Use AtomicLong or locks for counters.",
          "codeTitle": "AtomicCounter.java",
          "codeLang": "java",
          "code": "import java.util.concurrent.atomic.AtomicLong;\n\npublic class Metrics {\n    private final AtomicLong requests = new AtomicLong();\n    public long hit() { return requests.incrementAndGet(); }\n}"
        },
        {
          "heading": "Keep Critical Sections Tiny",
          "body": "Never hold a synchronized lock while performing network calls or disk I/O—other threads pile up behind the monitor.",
          "note": "Java 21 Virtual Threads can pin carrier threads inside synchronized blocks during I/O; prefer ReentrantLock around blocking sections (resolved further in Java 24 JEP 491)."
        }
      ],
      "quiz": {
        "question": "Does marking 'volatile int count = 0' make 'count++' thread-safe?",
        "options": [
          "Yes completely",
          "No—count++ is a non-atomic read-modify-write; use AtomicInteger or a lock",
          "Only on 64-bit CPUs"
        ],
        "answer": 1,
        "explanation": "volatile ensures visibility across threads, not atomicity for compound increments."
      }
    },
    {
      "id": "jv-17",
      "unit": "Concurrency & I/O",
      "title": "ExecutorService & CompletableFuture",
      "duration": "12 min",
      "intro": "Compose async non-blocking workflows with CompletableFuture, timeouts, and bounded thread pools.",
      "sections": [
        {
          "heading": "Composing Parallel Service Calls",
          "body": "Use CompletableFuture.supplyAsync(..., executor) with orTimeout() and thenCombine() to fan out independent microservice lookups in parallel and merge results cleanly.",
          "codeTitle": "AsyncCompose.java",
          "codeLang": "java",
          "code": "import java.util.concurrent.*;\n\nCompletableFuture<String> profile = CompletableFuture.supplyAsync(() -> \"User:Ali\");\nCompletableFuture<String> plan = CompletableFuture.supplyAsync(() -> \"Plan:Pro\");\n\nString combined = profile.thenCombine(plan, (u, p) -> u + \" | \" + p)\n    .orTimeout(2, TimeUnit.SECONDS)\n    .join();"
        },
        {
          "heading": "Always Shut Down Executors Gracefully",
          "body": "In Java 19+, ExecutorService implements AutoCloseable so try-with-resources awaits running tasks cleanly on exit.",
          "note": "Never leave unbounded queues + unbounded thread pools in production—always bound pools explicitly."
        }
      ],
      "quiz": {
        "question": "What does CompletableFuture.orTimeout(2, TimeUnit.SECONDS) do if the stage hasn't finished in 2s?",
        "options": [
          "Retries infinitely",
          "Completes the future exceptionally with TimeoutException",
          "Cancels the JVM"
        ],
        "answer": 1,
        "explanation": "orTimeout fails the CompletableFuture with TimeoutException once the deadline expires."
      }
    },
    {
      "id": "jv-18",
      "unit": "Concurrency & I/O",
      "title": "Java 21 Virtual Threads (Project Loom)",
      "duration": "13 min",
      "intro": "Scale high-concurrency Spring Boot 3.2+ apps to tens of thousands of simultaneous requests cleanly.",
      "sections": [
        {
          "heading": "M:N Scheduling in the JVM",
          "body": "Virtual threads are lightweight JVM user-mode threads mounted onto a small pool of OS carrier threads. Blocking on socket I/O unmounts the virtual thread cheaply in nanoseconds instead of wasting a 1MB OS thread.",
          "codeTitle": "LoomDemo.java",
          "codeLang": "java",
          "code": "import java.util.concurrent.Executors;\n\ntry (var exec = Executors.newVirtualThreadPerTaskExecutor()) {\n    for (int i = 0; i < 10_000; i++) {\n        exec.submit(() -> { Thread.sleep(20); return 1; });\n    }\n}",
          "diagram": {
            "title": "Throughput Scaling: Platform Threads vs Java 21 Virtual Threads",
            "kind": "Concurrency Curve",
            "type": "curve",
            "xLabel": "Concurrent I/O Requests",
            "yLabel": "Active Concurrent Capacity",
            "series": [
              {
                "label": "Virtual Threads (M:N Unmounts)",
                "color": "#34D399",
                "points": [
                  [
                    0,
                    5
                  ],
                  [
                    25,
                    28
                  ],
                  [
                    50,
                    56
                  ],
                  [
                    75,
                    80
                  ],
                  [
                    100,
                    96
                  ]
                ]
              },
              {
                "label": "Fixed Platform Pool (1MB/thread)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    5
                  ],
                  [
                    20,
                    22
                  ],
                  [
                    35,
                    24
                  ],
                  [
                    70,
                    22
                  ],
                  [
                    100,
                    18
                  ]
                ]
              }
            ]
          }
        },
        {
          "heading": "Never Pool Virtual Threads",
          "body": "Virtual threads cost practically nothing—spawn a new virtual thread per task rather than pooling them, and use Semaphores if you need to rate-limit concurrency against a downstream database.",
          "note": "Enable virtual threads across Spring Boot 3.2+ with one line: spring.threads.virtual.enabled=true."
        }
      ],
      "quiz": {
        "question": "Should you put Virtual Threads inside a fixed-size thread pool to reuse them?",
        "options": [
          "Yes, like platform threads",
          "No—virtual threads are cheap disposable tasks; create one per task and use Semaphores for concurrency limits",
          "Only on Windows"
        ],
        "answer": 1,
        "explanation": "Pooling virtual threads defeats their one-thread-per-request model; use Semaphores to cap downstream load."
      }
    },
    {
      "id": "jv-19",
      "unit": "Concurrency & I/O",
      "title": "Modern File I/O (NIO.2) & HTTP Client",
      "duration": "11 min",
      "intro": "Read/write files cleanly with java.nio.file.Files and call APIs with java.net.http.HttpClient.",
      "sections": [
        {
          "heading": "Standard Library HttpClient (Java 11+)",
          "body": "Java includes a built-in HTTP/2-capable HttpClient supporting timeouts, async CompletableFutures, and connection reuse without needing external HTTP dependencies for simple clients.",
          "codeTitle": "HttpFetch.java",
          "codeLang": "java",
          "code": "import java.net.URI;\nimport java.net.http.*;\nimport java.time.Duration;\n\nvar client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();\nvar req = HttpRequest.newBuilder(URI.create(\"https://api.example.com/health\"))\n    .timeout(Duration.ofSeconds(5)).GET().build();"
        },
        {
          "heading": "Streaming Large Files",
          "body": "Use Files.lines(path) inside a try-with-resources block to stream multi-gigabyte log files lazily line-by-line rather than loading everything into RAM with Files.readString().",
          "note": "Always close Files.lines() streams with try-with-resources so underlying file descriptors release promptly."
        }
      ],
      "quiz": {
        "question": "Why must Stream<String> returned by Files.lines(path) be wrapped in try-with-resources?",
        "options": [
          "To convert text to uppercase",
          "Because the stream holds an open OS file handle until closed",
          "To enable regex"
        ],
        "answer": 1,
        "explanation": "Streams backed by I/O channels require explicit closing via try-with-resources to avoid file-descriptor leaks."
      }
    },
    {
      "id": "jv-20",
      "unit": "Concurrency & I/O",
      "title": "JDBC, PreparedStatements & HikariCP",
      "duration": "11 min",
      "intro": "Execute SQL safely without injection and tune HikariCP database connection pools.",
      "sections": [
        {
          "heading": "Connection Pool Sizing Formula",
          "body": "Bigger connection pools actually hurt throughput due to database context-switching and lock contention. PostgreSQL performs best with modest pool sizes (e.g. cores * 2 + disk spindles, often 10-30 connections per service).",
          "codeTitle": "SafeJdbc.java",
          "codeLang": "java",
          "code": "String sql = \"SELECT id, email FROM users WHERE tenant_id = ? AND active = ?\";\ntry (var ps = conn.prepareStatement(sql)) {\n    ps.setString(1, tenantId);\n    ps.setBoolean(2, true);\n    try (var rs = ps.executeQuery()) {\n        while (rs.next()) { /* map row */ }\n    }\n}"
        },
        {
          "heading": "Mandatory Parameter Binding",
          "body": "Never use plain Statement with concatenated SQL strings—always use PreparedStatement.",
          "note": "Set HikariCP leakDetectionThreshold in staging to catch unclosed connections immediately."
        }
      ],
      "quiz": {
        "question": "Why can setting HikariCP maximumPoolSize to 500 degrade database performance?",
        "options": [
          "TCP ports run out at 100",
          "Excessive active DB connections cause severe CPU context switching and lock contention",
          "HikariCP only allows 5 connections"
        ],
        "answer": 1,
        "explanation": "Databases serve more throughput when a small pool queues bursts briefly instead of thrashing hundreds of active backends."
      }
    },
    {
      "id": "jv-21",
      "unit": "Spring Boot Core & Data",
      "title": "Maven/Gradle Builds & Spring Boot Starters",
      "duration": "10 min",
      "intro": "Understand Spring Boot auto-configuration, BOM dependency management, and thin/layered JARs.",
      "sections": [
        {
          "heading": "Auto-Configuration & Opinionated Defaults",
          "body": "@SpringBootApplication combines @Configuration, @EnableAutoConfiguration, and @ComponentScan. Boot inspects classpath jars (e.g. spring-boot-starter-web, Postgres driver) and wires Tomcat, Jackson, and DataSource beans automatically unless overridden.",
          "note": "Keep @SpringBootApplication in your root package (com.globalx.app) so component scanning finds all sub-packages cleanly."
        }
      ],
      "quiz": {
        "question": "Where should your main @SpringBootApplication class live in the package hierarchy?",
        "options": [
          "In a deep sub-package",
          "At the root package above controllers, services, and repositories",
          "Inside src/test/java"
        ],
        "answer": 1,
        "explanation": "@ComponentScan defaults to scanning the main class's package and all sub-packages below it."
      }
    },
    {
      "id": "jv-22",
      "unit": "Spring Boot Core & Data",
      "title": "IoC Container, Beans & Constructor Injection",
      "duration": "12 min",
      "intro": "Master Spring ApplicationContext lifecycle, bean scopes, and clean constructor dependency injection.",
      "sections": [
        {
          "heading": "Constructor Injection Is Mandatory Best Practice",
          "body": "With a single constructor, @Autowired isn't even needed—Spring wires final fields automatically, enforcing non-null invariants and effortless Mockito unit testing.",
          "codeTitle": "InvoiceService.java",
          "codeLang": "java",
          "code": "@Service\npublic class InvoiceService {\n    private final InvoiceRepo repo;\n    private final TaxClient taxClient;\n\n    public InvoiceService(InvoiceRepo repo, TaxClient taxClient) {\n        this.repo = repo;\n        this.taxClient = taxClient;\n    }\n}"
        },
        {
          "heading": "Default Singleton Scope Awareness",
          "body": "Spring beans are singletons by default—never store per-request mutable user state in service instance fields!",
          "note": "Avoid circular bean dependencies (A -> B -> A) by extracting shared logic into a third domain service."
        }
      ],
      "quiz": {
        "question": "Why must Spring @Service classes remain stateless (no per-request mutable fields)?",
        "options": [
          "Spring classes cannot have constructors",
          "Beans default to Singleton scope and serve concurrent HTTP threads simultaneously",
          "Tomcat blocks private fields"
        ],
        "answer": 1,
        "explanation": "One shared singleton instance handles concurrent requests across threads simultaneously."
      }
    },
    {
      "id": "jv-23",
      "unit": "Spring Boot Core & Data",
      "title": "Externalized Configuration & Profiles",
      "duration": "10 min",
      "intro": "Bind typed configs with @ConfigurationProperties, environment overrides, and Spring Profiles.",
      "sections": [
        {
          "heading": "Type-Safe @ConfigurationProperties",
          "body": "Instead of scattering @Value('${...}') strings everywhere, bind an entire YAML prefix into a validated record.",
          "codeTitle": "AppProps.java",
          "codeLang": "java",
          "code": "@ConfigurationProperties(prefix = \"globalx.billing\")\npublic record BillingProperties(\n    String providerUrl,\n    int timeoutMs\n) {}"
        },
        {
          "heading": "12-Factor Env Overrides",
          "body": "Spring maps environment variables like GLOBALX_BILLING_TIMEOUT_MS directly onto globalx.billing.timeout-ms cleanly across dev, staging, and prod.",
          "note": "Never commit production secrets into application.yml—inject them via env vars or Vault."
        }
      ],
      "quiz": {
        "question": "Why prefer @ConfigurationProperties records over scattered @Value annotations?",
        "options": [
          "Type safety, IDE autocomplete, JSR-303 validation, and grouped immutability",
          "@Value is removed in Java 21",
          "YAML does not support @Value"
        ],
        "answer": 0,
        "explanation": "@ConfigurationProperties binds structured config hierarchies cleanly into validated Java types."
      }
    },
    {
      "id": "jv-24",
      "unit": "Spring Boot Core & Data",
      "title": "REST Controllers, DTOs & Bean Validation",
      "duration": "12 min",
      "intro": "Build crisp REST endpoints with @Valid DTOs, ResponseEntity, and ProblemDetail (RFC 9457) errors.",
      "sections": [
        {
          "heading": "Never Expose JPA Entities Directly in Controllers",
          "body": "Separate API request/response DTO records from internal @Entity classes so database schema tweaks don't break public JSON contracts or trigger lazy-loading leaks.",
          "codeTitle": "UserController.java",
          "codeLang": "java",
          "code": "@RestController\n@RequestMapping(\"/api/v1/users\")\npublic class UserController {\n    @PostMapping\n    public ResponseEntity<UserDto> create(@Valid @RequestBody CreateUserReq req) {\n        return ResponseEntity.status(HttpStatus.CREATED).body(new UserDto(\"1\", req.email()));\n    }\n}",
          "diagram": {
            "title": "Spring MVC Request Lifecycle Through Container Layers",
            "kind": "Framework Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Security FilterChain",
                "sub": "Auth / JWT / CORS"
              },
              {
                "label": "DispatcherServlet",
                "sub": "Route handler mapping"
              },
              {
                "label": "@RestController + DTO",
                "sub": "@Valid bean validation",
                "highlight": true
              },
              {
                "label": "@Service + Jackson",
                "sub": "Serialized JSON HTTP body"
              }
            ]
          }
        },
        {
          "heading": "Global Exception Handling",
          "body": "Use @RestControllerAdvice to translate validation and domain exceptions into consistent RFC 9457 ProblemDetail JSON responses.",
          "note": "Use @Valid on @RequestBody DTOs with constraints like @NotBlank, @Email, and @Min."
        }
      ],
      "quiz": {
        "question": "What does @RestControllerAdvice centralize across all Spring REST controllers?",
        "options": [
          "Database indexing",
          "Global exception handling and consistent error response formatting",
          "Docker builds"
        ],
        "answer": 1,
        "explanation": "@RestControllerAdvice intercepts exceptions thrown by any controller and maps them to uniform HTTP error bodies."
      }
    },
    {
      "id": "jv-25",
      "unit": "Spring Boot Core & Data",
      "title": "Spring Data JPA, Entities & Repositories",
      "duration": "13 min",
      "intro": "Model JPA entities cleanly, define derived/JPQL queries, and paginate large tables with Pageable.",
      "sections": [
        {
          "heading": "Keyset & Slice Pagination",
          "body": "Returning List<Order> from an unbounded table crashes servers under growth. Use Pageable / Slice or keyset pagination on indexed columns.",
          "codeTitle": "OrderRepo.java",
          "codeLang": "java",
          "code": "public interface OrderRepo extends JpaRepository<OrderEntity, UUID> {\n    Slice<OrderEntity> findByTenantIdOrderByCreatedAtDesc(UUID tenantId, Pageable page);\n}"
        },
        {
          "heading": "DTO Projections for Read Endpoints",
          "body": "When an endpoint only needs 3 columns out of 25, select a record projection directly in JPQL instead of hydrating full managed entities.",
          "note": "Prefer Slice over Page when total count isn't needed—it avoids running an expensive SELECT COUNT(*) query."
        }
      ],
      "quiz": {
        "question": "Why use Slice<T> instead of Page<T> for 'Load More' infinite-scroll APIs?",
        "options": [
          "Page cannot sort",
          "Slice skips the extra SELECT COUNT(*) query and only checks whether a next page exists",
          "Slice disables indexes"
        ],
        "answer": 1,
        "explanation": "Counting millions of filtered rows just to show a Next button wastes DB I/O; Slice fetches size+1 rows."
      }
    },
    {
      "id": "jv-26",
      "unit": "Spring Boot Core & Data",
      "title": "Solving N+1 Queries & Hibernate Tuning",
      "duration": "13 min",
      "intro": "Diagnose Hibernate SQL counts, fix N+1 lazy traps with @EntityGraph, and keep OSIV disabled.",
      "sections": [
        {
          "heading": "Disable Open-Session-In-View (OSIV)",
          "body": "Spring Boot enables spring.jpa.open-in-view=true by default, keeping a DB connection checked out throughout JSON serialization! Turn it OFF in production and fetch needed associations explicitly inside @Transactional services using JOIN FETCH or @EntityGraph.",
          "codeTitle": "FetchGraph.java",
          "codeLang": "java",
          "code": "@EntityGraph(attributePaths = {\"items\"})\n@Query(\"select o from OrderEntity o where o.id = :id\")\nOptional<OrderEntity> findWithItems(@Param(\"id\") UUID id);",
          "diagram": {
            "title": "JPA Query Explosion: N+1 Lazy Trap vs JOIN FETCH",
            "kind": "Latency Curve",
            "type": "curve",
            "xLabel": "Parent Entities Returned (N)",
            "yLabel": "SQL Round Trips Fired",
            "series": [
              {
                "label": "JOIN FETCH / @EntityGraph (1 query)",
                "color": "#34D399",
                "points": [
                  [
                    0,
                    4
                  ],
                  [
                    25,
                    4
                  ],
                  [
                    50,
                    4
                  ],
                  [
                    75,
                    4
                  ],
                  [
                    100,
                    4
                  ]
                ]
              },
              {
                "label": "Default N+1 Lazy Loops (1 + N)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    4
                  ],
                  [
                    25,
                    26
                  ],
                  [
                    50,
                    50
                  ],
                  [
                    75,
                    74
                  ],
                  [
                    100,
                    98
                  ]
                ]
              }
            ]
          }
        },
        {
          "heading": "Batch Writes",
          "body": "Configure hibernate.jdbc.batch_size=50 with order_inserts/order_updates so bulk saves flush in batched round-trips.",
          "note": "Never use GenerationType.IDENTITY if you rely on Hibernate JDBC batching; SEQUENCE allows pre-allocating IDs and batching INSERTs."
        }
      ],
      "quiz": {
        "question": "Why do senior Spring teams set spring.jpa.open-in-view=false?",
        "options": [
          "To disable SQL",
          "To prevent controllers/JSON views from holding DB connections open or firing surprise N+1 queries during serialization",
          "To make entities immutable"
        ],
        "answer": 1,
        "explanation": "Closing the Hibernate session after the service transaction keeps DB connection hold times short and predictable."
      }
    },
    {
      "id": "jv-27",
      "unit": "Spring Boot Core & Data",
      "title": "Transactions (@Transactional) & Flyway Migrations",
      "duration": "13 min",
      "intro": "Understand proxy self-invocation pitfalls, rollback rules, isolation levels, and Flyway schema versioning.",
      "sections": [
        {
          "heading": "@Transactional Proxy Pitfall",
          "body": "Spring implements @Transactional using runtime AOP proxies. Calling a @Transactional method from another method inside the SAME class bypasses the proxy completely! Extract transactional boundaries to a separate bean.",
          "note": "Use Flyway or Liquibase for versioned SQL migrations in production—NEVER use spring.jpa.hibernate.ddl-auto=update on prod!"
        }
      ],
      "quiz": {
        "question": "What happens if methodA() in a Spring bean calls this.methodB() annotated with @Transactional?",
        "options": [
          "A new transaction always starts",
          "The @Transactional proxy is bypassed on self-invocation",
          "Spring throws a compile error"
        ],
        "answer": 1,
        "explanation": "Internal 'this.' calls bypass the Spring AOP proxy wrapper around the bean."
      }
    },
    {
      "id": "jv-28",
      "unit": "Security, Testing & Production",
      "title": "Spring Security 6, Stateless JWT & Filters",
      "duration": "14 min",
      "intro": "Configure SecurityFilterChain, BCrypt/Argon2 password encoders, method security, and CORS.",
      "sections": [
        {
          "heading": "Modern Lambda DSL SecurityFilterChain",
          "body": "Spring Security 6 replaces WebSecurityConfigurerAdapter with clean functional SecurityFilterChain beans and @EnableMethodSecurity for @PreAuthorize checks.",
          "codeTitle": "SecurityConfig.java",
          "codeLang": "java",
          "code": "@Bean\nSecurityFilterChain filterChain(HttpSecurity http) throws Exception {\n    return http\n        .csrf(AbstractHttpConfigurer::disable)\n        .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))\n        .authorizeHttpRequests(a -> a\n            .requestMatchers(\"/actuator/health/**\", \"/api/auth/**\").permitAll()\n            .anyRequest().authenticated())\n        .build();\n}"
        },
        {
          "heading": "Method-Level Authorization",
          "body": "Pair URL rules with @PreAuthorize('hasRole(\"ADMIN\")') on sensitive service methods for defense-in-depth.",
          "note": "Use PasswordEncoderFactories.createDelegatingPasswordEncoder() (BCrypt/Argon2) for stored credentials."
        }
      ],
      "quiz": {
        "question": "Which session policy should stateless JWT REST APIs configure in Spring Security?",
        "options": [
          "SessionCreationPolicy.ALWAYS",
          "SessionCreationPolicy.STATELESS",
          "SessionCreationPolicy.IF_REQUIRED"
        ],
        "answer": 1,
        "explanation": "STATELESS instructs Spring Security never to create or rely on HTTP server sessions."
      }
    },
    {
      "id": "jv-29",
      "unit": "Security, Testing & Production",
      "title": "Caching (Redis / Caffeine) & Async Events",
      "duration": "12 min",
      "intro": "Accelerate hot reads with @Cacheable and decouple side effects with @TransactionalEventListener.",
      "sections": [
        {
          "heading": "Run Side Effects AFTER DB Commit",
          "body": "Sending a welcome email or Kafka event before a DB transaction commits risks firing emails for rolled-back transactions! Annotate listeners with @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT).",
          "codeTitle": "OrderEvents.java",
          "codeLang": "java",
          "code": "@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)\npublic void onOrderCreated(OrderCreatedEvent evt) {\n    // Runs only if the DB transaction committed cleanly\n}"
        },
        {
          "heading": "Cache Eviction Discipline",
          "body": "Pair @Cacheable on reads with @CacheEvict on updates/deletes and set explicit TTLs in Caffeine or Redis.",
          "note": "Never rely on infinite default cache TTLs—every cache entry needs an eviction or expiration policy."
        }
      ],
      "quiz": {
        "question": "Why use @TransactionalEventListener(phase = AFTER_COMMIT) for emails or message publishing?",
        "options": [
          "It skips database locks",
          "It guarantees the side effect only fires if the database transaction actually committed",
          "It compiles faster"
        ],
        "answer": 1,
        "explanation": "Wait-for-commit listeners prevent ghost notifications when transactions roll back."
      }
    },
    {
      "id": "jv-30",
      "unit": "Security, Testing & Production",
      "title": "Spring WebClient / RestClient & Resilience4j",
      "duration": "12 min",
      "intro": "Call external HTTP APIs safely using Spring 6.1 RestClient, timeouts, retries, and circuit breakers.",
      "sections": [
        {
          "heading": "Synchronous RestClient + Circuit Breakers",
          "body": "Paired with Java 21 Virtual Threads, Spring 6.1's fluent RestClient gives readable blocking code with non-blocking scale. Always wrap outbound calls with connect/read timeouts and Resilience4j CircuitBreaker.",
          "codeTitle": "RestCall.java",
          "codeLang": "java",
          "code": "String body = RestClient.create(\"https://api.example.com\")\n    .get()\n    .uri(\"/status/{id}\", \"core\")\n    .retrieve()\n    .body(String.class);"
        },
        {
          "heading": "Retry Only Idempotent Operations",
          "body": "Automatic retries on non-idempotent POST endpoints double-charge users—retry only GETs or calls carrying an Idempotency-Key.",
          "note": "Use exponential backoff with jitter on retries to avoid hammering recovering upstreams."
        }
      ],
      "quiz": {
        "question": "What does a Resilience4j CircuitBreaker do when an upstream API starts timing out 70% of calls?",
        "options": [
          "Increases timeout to 10 minutes",
          "Opens the circuit to fail fast immediately, giving the upstream time to recover without exhausting local threads",
          "Restarts the database"
        ],
        "answer": 1,
        "explanation": "Open circuit breakers short-circuit failing calls in sub-milliseconds and probe recovery in half-open state."
      }
    },
    {
      "id": "jv-31",
      "unit": "Security, Testing & Production",
      "title": "Unit Testing (JUnit 5 & Mockito) & @WebMvcTest",
      "duration": "12 min",
      "intro": "Test business logic fast in plain JUnit 5 and test JSON/validation/security slices with @WebMvcTest.",
      "sections": [
        {
          "heading": "Fast Sliced Tests Over Full Context Boots",
          "body": "Booting @SpringBootTest for every controller test wastes minutes. Use @ExtendWith(MockitoExtension.class) for instant millisecond service unit tests and @WebMvcTest(MyController.class) for HTTP serialization/validation slices.",
          "codeTitle": "InvoiceServiceTest.java",
          "codeLang": "java",
          "code": "@ExtendWith(MockitoExtension.class)\nclass InvoiceServiceTest {\n    @Mock InvoiceRepo repo;\n    @InjectMocks InvoiceService service;\n\n    @Test\n    void throwsWhenMissing() {\n        when(repo.findById(\"404\")).thenReturn(Optional.empty());\n        assertThrows(NotFoundException.class, () -> service.get(\"404\"));\n    }\n}"
        },
        {
          "heading": "AssertJ Fluent Assertions",
          "body": "AssertJ's assertThat(list).hasSize(2).extracting(User::email) produces far clearer failure diagnostics than raw assertEquals.",
          "note": "Keep unit tests deterministic with injected Clock instances."
        }
      ],
      "quiz": {
        "question": "What does @WebMvcTest load compared to @SpringBootTest?",
        "options": [
          "Only the web MVC slice (controllers, filters, validation, Jackson) without booting the full DB/service context",
          "Only PostgreSQL",
          "Only static HTML"
        ],
        "answer": 0,
        "explanation": "Test slices boot quickly by loading only the relevant Spring layer."
      }
    },
    {
      "id": "jv-32",
      "unit": "Security, Testing & Production",
      "title": "Integration Testing with Testcontainers",
      "duration": "12 min",
      "intro": "Verify real PostgreSQL SQL, Flyway migrations, and Redis queries in CI using ephemeral Docker containers.",
      "sections": [
        {
          "heading": "Why H2 In-Memory DBs Lie",
          "body": "Testing PostgreSQL queries against H2 misses Postgres-specific SQL syntax, JSONB operators, locking, and Flyway quirks. Testcontainers + Spring Boot @ServiceConnection spins up real ephemeral PostgreSQL containers seamlessly.",
          "codeTitle": "RepoIntegrationTest.java",
          "codeLang": "java",
          "code": "@Testcontainers\n@DataJpaTest\nclass OrderRepoIT {\n    @Container\n    @ServiceConnection\n    static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>(\"postgres:16-alpine\");\n}"
        },
        {
          "heading": "Reuse Static Container Per Test Class",
          "body": "Declaring the container static starts Postgres once for the whole test class rather than restarting per test method.",
          "note": "Never mock your own SQL queries when Testcontainers can verify them against real Postgres in seconds."
        }
      ],
      "quiz": {
        "question": "What problem does Spring Boot @ServiceConnection solve with Testcontainers?",
        "options": [
          "Compiles Java to C++",
          "Automatically wires the container's dynamic JDBC URL/port/credentials into Spring Boot without manual @DynamicPropertySource boilerplate",
          "Replaces JUnit"
        ],
        "answer": 1,
        "explanation": "@ServiceConnection auto-configures DataSource/Redis connection details straight from the Testcontainer."
      }
    },
    {
      "id": "jv-33",
      "unit": "Security, Testing & Production",
      "title": "Actuator, Micrometer Metrics & Tracing",
      "duration": "11 min",
      "intro": "Expose /actuator/health/liveness and readiness probes, Prometheus metrics, and distributed trace IDs.",
      "sections": [
        {
          "heading": "Kubernetes Liveness vs Readiness in Actuator",
          "body": "Enable management.endpoint.health.probes.enabled=true so Kubernetes checks /actuator/health/readiness (DB/Redis alive) separately from /liveness (JVM healthy).",
          "note": "Never expose sensitive Actuator endpoints like /env or /heapdump publicly on the internet—bind management port internally or lock behind admin auth."
        }
      ],
      "quiz": {
        "question": "Why keep /actuator/health/liveness independent from external database checks?",
        "options": [
          "So a temporary DB hiccup removes traffic via readiness without causing Kubernetes to kill-loop every app Pod via liveness",
          "Because liveness cannot return JSON",
          "To disable metrics"
        ],
        "answer": 0,
        "explanation": "Restarting healthy Pods during a downstream DB outage makes recovery harder; readiness stops traffic gracefully."
      }
    },
    {
      "id": "jv-34",
      "unit": "Security, Testing & Production",
      "title": "Layered Docker Builds & Graceful Shutdown",
      "duration": "12 min",
      "intro": "Package Spring Boot layered JARs for fast container pushes and enable server.shutdown=graceful.",
      "sections": [
        {
          "heading": "Zero-Downtime Graceful Shutdown",
          "body": "Configure server.shutdown=graceful and spring.lifecycle.timeout-per-shutdown-phase=30s so rolling deploys stop accepting new traffic while finishing active HTTP requests cleanly before SIGTERM exits.",
          "codeTitle": "Dockerfile",
          "codeLang": "dockerfile",
          "code": "FROM eclipse-temurin:21-jre-alpine\nRUN addgroup -S app && adduser -S app -G app\nUSER app\nWORKDIR /app\nCOPY target/*.jar app.jar\nENTRYPOINT [\"java\", \"-XX:MaxRAMPercentage=75.0\", \"-jar\", \"app.jar\"]"
        },
        {
          "heading": "CDS & GraalVM Native Options",
          "body": "Spring Boot 3.3+ supports Class Data Sharing (CDS) and AOT optimizations for sub-second startup while retaining full HotSpot JIT peak throughput.",
          "note": "You now have end-to-end JVM & Spring Boot mastery—from HotSpot internals to resilient containerized microservices."
        }
      ],
      "quiz": {
        "question": "What does setting server.shutdown=graceful do when Kubernetes sends SIGTERM?",
        "options": [
          "Kills active HTTP requests immediately",
          "Stops accepting new requests while allowing in-flight requests a grace window to finish cleanly",
          "Deletes database tables"
        ],
        "answer": 1,
        "explanation": "Graceful shutdown prevents 502/broken responses during rolling deployments."
      }
    }
  ]
};
