window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["cpp"] = {
  "id": "cpp",
  "title": "C++ Systems Programming",
  "icon": "fa-microchip",
  "description": "Complete 32-module systems track: memory layout, RAII, templates, move semantics, concurrency, and profiling.",
  "modules": [
    {
      "id": "cpp-01",
      "unit": "Memory & Types",
      "title": "Compilation Pipeline: Preprocess, Compile & Link",
      "duration": "10 min",
      "intro": "Trace how headers, translation units, object files, and static/dynamic linkers build native binaries.",
      "sections": [
        {
          "heading": "Header Inclusion vs Linking",
          "body": "The preprocessor expands #include headers into each .cpp translation unit. The compiler emits .o object code per unit, and the linker resolves cross-file symbols. Missing declarations cause compiler errors; missing definitions cause linker 'undefined reference' errors.",
          "points": [
            {
              "label": "Preprocessor",
              "desc": "Expands macros and #include directives into pure C++ text."
            },
            {
              "label": "Compiler",
              "desc": "Translates each .cpp file independently into machine object code."
            },
            {
              "label": "Linker",
              "desc": "Connects function/global symbol references across object files and libraries."
            }
          ],
          "diagram": {
            "title": "C++ Build Pipeline: Source to Linked Native Executable",
            "kind": "Toolchain Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Preprocessor",
                "sub": "Expand #include & macros"
              },
              {
                "label": "Compiler (Frontend/LLVM)",
                "sub": "AST → IR → Assembly"
              },
              {
                "label": "Object Files (.o)",
                "sub": "Compiled translation units"
              },
              {
                "label": "Linker (ld / lld)",
                "sub": "Resolve symbols → Binary",
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Header Guards & Compile Speed",
          "body": "Always protect headers with #pragma once (or traditional #ifndef guards) and use forward declarations instead of heavy #includes whenever only pointers/references appear in a header.",
          "codeTitle": "engine.hpp",
          "codeLang": "cpp",
          "code": "#pragma once\n#include <cstdint>\n\nclass Buffer; // Forward declaration avoids pulling buffer.hpp here\n\nclass Engine {\npublic:\n    void submit(const Buffer& buf);\n    std::uint64_t processed() const noexcept;\n};"
        },
        {
          "heading": "Compiler Warning Discipline",
          "body": "Enable strict warnings (-Wall -Wextra -Wpedantic) in CMake so subtle signed/unsigned mismatches and uninitialized reads surface immediately.",
          "note": "Never define non-inline functions inside .hpp files included by multiple .cpp files—that causes ODR (One Definition Rule) linker collisions."
        }
      ],
      "quiz": {
        "question": "What causes an 'undefined reference' linker error in C++?",
        "options": [
          "A missing semicolon",
          "A function was declared in a header, called, yet never defined in any linked .cpp or library",
          "An unused variable"
        ],
        "answer": 1,
        "explanation": "The compiler trusts declarations, then the linker fails if no object file supplies the symbol's definition."
      }
    },
    {
      "id": "cpp-02",
      "unit": "Memory & Types",
      "title": "Fixed-Width Types, Struct Padding & Alignment",
      "duration": "10 min",
      "intro": "Understand sizeof, alignment requirements, struct field ordering, and undefined behavior.",
      "sections": [
        {
          "heading": "Minimize Padding by Ordering Fields",
          "body": "CPUs align primitives to natural boundaries (e.g., 8-byte uint64_t on 8-byte offsets). Interleaving 1-byte bools and 8-byte integers forces hidden padding bytes. Ordering fields from largest alignment to smallest packs structs tightly.",
          "codeTitle": "alignment.cpp",
          "codeLang": "cpp",
          "code": "#include <cstdint>\n\nstruct Loose { bool a; std::uint64_t b; bool c; }; // Typically 24 bytes\nstruct Tight { std::uint64_t b; bool a; bool c; }; // Typically 16 bytes\nstatic_assert(sizeof(Tight) <= sizeof(Loose));",
          "diagram": {
            "title": "Struct Field Reordering Eliminates Alignment Padding",
            "kind": "Memory Layout",
            "type": "layers",
            "tiers": [
              {
                "name": "Naive Order (24 Bytes)",
                "items": [
                  "char a (1B)",
                  "3B Wasted Pad",
                  "double b (8B) + int c (4B)+4B"
                ]
              },
              {
                "name": "Sorted Descending (16B)",
                "items": [
                  "double b (8B)",
                  "int c (4B)",
                  "char a (1B) + 3B tail"
                ],
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Avoid Signed Overflow Undefined Behavior",
          "body": "Signed integer overflow in C++ is Undefined Behavior (UB), whereas unsigned arithmetic wraps modulo 2^N cleanly. Use <cstdint> (int32_t, uint64_t, size_t) for binary wire formats.",
          "note": "Check assumptions at compile time using static_assert(sizeof(Header) == 16)."
        }
      ],
      "quiz": {
        "question": "How can you reduce struct padding bytes without changing field types?",
        "options": [
          "Use global variables",
          "Order struct members from largest alignment (e.g. uint64_t) down to smallest (bool/char)",
          "Remove const"
        ],
        "answer": 1,
        "explanation": "Grouping smaller fields together lets them pack inside a single aligned word."
      }
    },
    {
      "id": "cpp-03",
      "unit": "Memory & Types",
      "title": "Stack vs Heap & Memory Ownership",
      "duration": "11 min",
      "intro": "Compare deterministic stack allocation with dynamic heap allocation and cache implications.",
      "sections": [
        {
          "heading": "Why Stack Allocation Is Virtually Free",
          "body": "Allocating stack variables adjusts the CPU stack pointer register by a constant offset—1 instruction, zero fragmentation, and hot L1 cache residency. Heap new/malloc searches free lists, takes allocator locks, and scatters objects across RAM.",
          "note": "Default to stack/value objects first; allocate on the heap only when size is dynamic, large (>1MB), or outlives the function scope.",
          "diagram": {
            "title": "Stack Deterministic Lifetimes (RAII) vs Manual Heap Allocation",
            "kind": "Memory Layout",
            "type": "layers",
            "tiers": [
              {
                "name": "Stack Frame (LIFO Fast)",
                "items": [
                  "std::unique_ptr handle",
                  "Deterministic ~dtor() on scope exit"
                ],
                "highlight": true
              },
              {
                "name": "Heap Free Store",
                "items": [
                  "Dynamic Buffer / Object",
                  "Owned uniquely — freed zero-leak"
                ]
              }
            ]
          }
        }
      ],
      "quiz": {
        "question": "Why is stack allocation dramatically faster than heap allocation?",
        "options": [
          "Stack skips RAM entirely",
          "It just shifts the CPU stack pointer register without searching free-lists or taking heap locks",
          "Heap memory is read-only"
        ],
        "answer": 1,
        "explanation": "Stack frames push/pop in O(1) deterministic instructions with tight cache locality."
      }
    },
    {
      "id": "cpp-04",
      "unit": "Memory & Types",
      "title": "Const, Constexpr, Consteval & Auto",
      "duration": "10 min",
      "intro": "Enforce immutability with const correctness and move pure computations to compile time.",
      "sections": [
        {
          "heading": "Const Correctness & Compile-Time Math",
          "body": "Mark every read-only method and reference parameter 'const'. Use constexpr for functions/constants that can evaluate at compile time, and consteval (C++20) when compile-time evaluation is mandatory.",
          "codeTitle": "constexpr_math.cpp",
          "codeLang": "cpp",
          "code": "constexpr unsigned fnv1a_hash(const char* s) noexcept {\n    unsigned h = 2166136261u;\n    while (*s) {\n        h ^= static_cast<unsigned char>(*s++);\n        h *= 16777619u;\n    }\n    return h;\n}\nconstexpr auto AUTH_TAG = fnv1a_hash(\"globalx.auth\");"
        },
        {
          "heading": "East vs West Const Consistency",
          "body": "Read pointer const declarations right-to-left: 'const int* p' is a mutable pointer to const int; 'int* const p' is a const pointer to mutable int.",
          "note": "Prefer 'const auto&' in range-based for loops over containers to avoid accidental expensive copies."
        }
      ],
      "quiz": {
        "question": "In 'for (const auto& item : largeStrings)', what does 'const auto&' guarantee?",
        "options": [
          "Mutates items",
          "Iterates by read-only reference with zero string copies",
          "Allocates on heap"
        ],
        "answer": 1,
        "explanation": "const reference binds directly to each element without copying."
      }
    },
    {
      "id": "cpp-05",
      "unit": "Memory & Types",
      "title": "String_view, Span & Zero-Copy Views",
      "duration": "11 min",
      "intro": "Pass slices of strings and arrays without heap copies using std::string_view and std::span.",
      "sections": [
        {
          "heading": "Non-Owning Views (C++17 / C++20)",
          "body": "Accepting 'const std::string&' forces a heap allocation whenever callers pass a string literal \"GET\". Accepting 'std::string_view' wraps any char buffer, literal, or substring in 2 words (pointer + length) with zero allocations.",
          "codeTitle": "views.cpp",
          "codeLang": "cpp",
          "code": "#include <string_view>\n#include <span>\n\nbool starts_with_api(std::string_view path) noexcept {\n    return path.starts_with(\"/api/\");\n}\n\nint sum_slice(std::span<const int> nums) noexcept {\n    int s = 0;\n    for (int x : nums) s += x;\n    return s;\n}"
        },
        {
          "heading": "Lifetime Hazard of Views",
          "body": "Views do NOT own memory! Never return a std::string_view pointing to a destroyed local std::string inside a function—that creates a dangling pointer.",
          "note": "Pass string_view and span by value—they are cheap 16-byte register pairs."
        }
      ],
      "quiz": {
        "question": "What critical rule applies when using std::string_view?",
        "options": [
          "It copies characters automatically",
          "It is non-owning, so the underlying string buffer must outlive the view",
          "It only works with UTF-32"
        ],
        "answer": 1,
        "explanation": "string_view holds a pointer and length; destroying the backing string leaves a dangling view."
      }
    },
    {
      "id": "cpp-06",
      "unit": "Pointers & Lifetimes",
      "title": "References vs Pointers & Null Safety",
      "duration": "10 min",
      "intro": "Choose references for guaranteed non-null aliases and std::optional for optional values.",
      "sections": [
        {
          "heading": "Express Nullability in the Type System",
          "body": "Use T& or const T& when a value must exist; use T* only for optional non-owning pointers (always check if (ptr != nullptr)), and std::optional<T> for optional returned values.",
          "codeTitle": "optional_ret.cpp",
          "codeLang": "cpp",
          "code": "#include <optional>\n#include <string_view>\n\nstd::optional<int> parse_port(std::string_view s) {\n    if (s == \"443\") return 443;\n    return std::nullopt;\n}"
        },
        {
          "heading": "Avoid Dangling References",
          "body": "Never return a reference to a local stack variable—it dies as soon as the function frame pops.",
          "note": "Prefer nullptr over NULL or 0 so overload resolution never picks int unexpectedly."
        }
      ],
      "quiz": {
        "question": "Why should C++11+ code always use nullptr instead of NULL?",
        "options": [
          "NULL is faster",
          "nullptr has dedicated std::nullptr_t type and cannot silently match integer overloads like NULL (0)",
          "NULL causes memory leaks"
        ],
        "answer": 1,
        "explanation": "NULL is typically macro-defined as 0, causing ambiguous overloads with int parameters."
      }
    },
    {
      "id": "cpp-07",
      "unit": "Pointers & Lifetimes",
      "title": "RAII: Resource Acquisition Is Initialization",
      "duration": "12 min",
      "intro": "Bind memory, sockets, files, and locks to object lifetimes so leaks become impossible.",
      "sections": [
        {
          "heading": "Destructors Run Deterministically",
          "body": "Unlike GC languages with delayed finalizers, C++ executes a stack object's destructor at the exact closing brace '}'—whether via normal return, early break, or thrown exception (stack unwinding).",
          "codeTitle": "raii_guard.cpp",
          "codeLang": "cpp",
          "code": "#include <cstdio>\n\nclass FileHandle {\npublic:\n    explicit FileHandle(const char* path) : fp_(std::fopen(path, \"r\")) {}\n    ~FileHandle() { if (fp_) std::fclose(fp_); }\n    FileHandle(const FileHandle&) = delete;\n    FileHandle& operator=(const FileHandle&) = delete;\nprivate:\n    std::FILE* fp_;\n};"
        },
        {
          "heading": "Delete Copy Operations on Owning Handles",
          "body": "If a class owns a raw OS handle, delete its copy constructor/assignment (= delete) so two objects don't double-close the same handle.",
          "note": "Never throw exceptions out of a destructor (~T); mark destructors noexcept."
        }
      ],
      "quiz": {
        "question": "When does a stack-allocated RAII object's destructor execute?",
        "options": [
          "When the OS reboots",
          "Deterministically the instant execution leaves its enclosing scope",
          "Only when GC triggers"
        ],
        "answer": 1,
        "explanation": "Scope exit automatically invokes destructors in reverse construction order."
      }
    },
    {
      "id": "cpp-08",
      "unit": "Pointers & Lifetimes",
      "title": "std::unique_ptr & Exclusive Ownership",
      "duration": "11 min",
      "intro": "Replace raw new/delete permanently with zero-overhead std::unique_ptr.",
      "sections": [
        {
          "heading": "Zero Runtime Overhead Over Raw Pointers",
          "body": "std::unique_ptr compiles down to the exact same machine size and speed as a raw pointer while automating deletion and making ownership explicit in function signatures.",
          "codeTitle": "unique_demo.cpp",
          "codeLang": "cpp",
          "code": "#include <memory>\n\nstruct Worker { int id; };\n\nstd::unique_ptr<Worker> spawn(int id) {\n    return std::make_unique<Worker>(Worker{id});\n}\n\nvoid observe(const Worker* w) { /* non-owning observer */ }",
          "diagram": {
            "title": "Smart Pointer Ownership Models",
            "kind": "Ownership Graph",
            "type": "graph",
            "width": 680,
            "height": 200,
            "nodeRadius": 23,
            "nodes": [
              {
                "id": "U1",
                "x": 110,
                "y": 65,
                "label": "unique",
                "sub": "Owner",
                "highlight": true
              },
              {
                "id": "OBJ1",
                "x": 310,
                "y": 65,
                "label": "Heap A",
                "sub": "0-cost wrap",
                "highlight": true
              },
              {
                "id": "S1",
                "x": 110,
                "y": 150,
                "label": "shared1"
              },
              {
                "id": "S2",
                "x": 245,
                "y": 150,
                "label": "shared2"
              },
              {
                "id": "CTRL",
                "x": 430,
                "y": 150,
                "label": "CtrlBlk",
                "sub": "Atomic cnt=2"
              },
              {
                "id": "OBJ2",
                "x": 585,
                "y": 150,
                "label": "Heap B"
              }
            ],
            "edges": [
              {
                "from": "U1",
                "to": "OBJ1",
                "directed": true,
                "highlight": true
              },
              {
                "from": "S1",
                "to": "CTRL",
                "directed": true
              },
              {
                "from": "S2",
                "to": "CTRL",
                "directed": true
              },
              {
                "from": "CTRL",
                "to": "OBJ2",
                "directed": true
              }
            ]
          }
        },
        {
          "heading": "Pass Raw Pointers/Refs Only for Non-Owning Observation",
          "body": "A function taking Worker& or const Worker* says 'I just borrow this temporarily'; a function taking std::unique_ptr<Worker> by value says 'I take ownership of its lifetime'.",
          "note": "Transfer unique_ptr ownership explicitly with std::move(ptr)."
        }
      ],
      "quiz": {
        "question": "Can a std::unique_ptr be copied with 'auto p2 = p1;'?",
        "options": [
          "Yes",
          "No—copying is deleted to enforce exclusive ownership; use std::move(p1)",
          "Only if const"
        ],
        "answer": 1,
        "explanation": "Deleting copy ensures only one unique_ptr owns and deletes the heap object."
      }
    },
    {
      "id": "cpp-09",
      "unit": "Pointers & Lifetimes",
      "title": "std::shared_ptr, weak_ptr & Cycle Breaking",
      "duration": "11 min",
      "intro": "Use shared ownership sparingly, create with make_shared, and break parent-child cycles with weak_ptr.",
      "sections": [
        {
          "heading": "Atomic Control Blocks & weak_ptr",
          "body": "shared_ptr maintains an atomic reference count (thread-safe increment/decrement overhead). std::make_shared allocates both the object and control block in one heap allocation. If A holds shared_ptr<B> and B holds shared_ptr<A>, neither reaches 0—use weak_ptr for back-pointers!",
          "codeTitle": "weak_cycle.cpp",
          "codeLang": "cpp",
          "code": "#include <memory>\n\nstruct Node {\n    std::shared_ptr<Node> child;\n    std::weak_ptr<Node> parent; // Breaks cyclic leak\n};"
        },
        {
          "heading": "Safely Locking weak_ptr",
          "body": "Convert weak_ptr temporarily via 'if (auto locked = parent.lock()) { ... }' before dereferencing.",
          "note": "Default to stack values first, unique_ptr second, and shared_ptr only when ownership truly forks."
        }
      ],
      "quiz": {
        "question": "Why does std::make_shared<T>() outperform std::shared_ptr<T>(new T())?",
        "options": [
          "It skips reference counting",
          "It combines the object and control block into one single heap allocation",
          "It allocates on stack"
        ],
        "answer": 1,
        "explanation": "One combined allocation cuts allocator overhead and improves cache locality."
      }
    },
    {
      "id": "cpp-10",
      "unit": "Modern OOP & RAII",
      "title": "Classes, Constructors & Member Initializers",
      "duration": "11 min",
      "intro": "Initialize class members cleanly in declaration order using initializer lists and explicit constructors.",
      "sections": [
        {
          "heading": "Always Use Member Initializer Lists",
          "body": "Assigning members inside the constructor body default-constructs them first and overwrites them second. Member initializer lists construct members directly once in place.",
          "codeTitle": "init_list.cpp",
          "codeLang": "cpp",
          "code": "#include <string>\n\nclass Account {\npublic:\n    explicit Account(std::string owner, double balance)\n        : owner_(std::move(owner)), balance_(balance) {}\nprivate:\n    std::string owner_;\n    double balance_;\n};"
        },
        {
          "heading": "Declaration Order Governs Init Order",
          "body": "Members always initialize in the exact order declared inside the class body—regardless of order in the initializer list.",
          "note": "Never initialize one member from another member declared lower in the class."
        }
      ],
      "quiz": {
        "question": "In what order do C++ class data members get initialized?",
        "options": [
          "Alphabetical order",
          "The order they are declared in the class definition",
          "Reverse order"
        ],
        "answer": 1,
        "explanation": "Initialization order follows member declaration order so destruction can safely run in exact reverse."
      }
    },
    {
      "id": "cpp-11",
      "unit": "Modern OOP & RAII",
      "title": "Rule of Zero, Rule of Five & Copy/Move",
      "duration": "12 min",
      "intro": "Let standard RAII members handle copying/moving automatically via Rule of Zero, or implement all five cleanly.",
      "sections": [
        {
          "heading": "Rule of Zero First",
          "body": "Compose std::vector, std::string, and std::unique_ptr instead of raw buffers—then you write zero destructors/copy/move operators. When building low-level owning buffers yourself, define all 5 (destructor, copy ctor, copy assign, move ctor, move assign).",
          "codeTitle": "rule_of_zero.cpp",
          "codeLang": "cpp",
          "code": "#include <string>\n#include <vector>\n\nstruct Packet {\n    std::string topic;\n    std::vector<std::byte> payload;\n    // Compiler generates optimal copy, move, and destructor automatically!\n};"
        },
        {
          "heading": "Watch Out for User-Declared Destructors",
          "body": "Declaring even an empty '~Packet() {}' suppresses implicit move operations! Prefer '= default' or omit it entirely.",
          "note": "Always mark custom move constructors and move assignment operators 'noexcept' so std::vector uses move instead of copy during reallocation."
        }
      ],
      "quiz": {
        "question": "What happens if you manually write an empty destructor '~MyClass() {}' without declaring move constructors?",
        "options": [
          "Nothing",
          "The compiler suppresses implicit move generation and falls back to copying",
          "Compilation fails"
        ],
        "answer": 1,
        "explanation": "Any user-declared destructor disables implicit move constructor/assignment generation."
      }
    },
    {
      "id": "cpp-12",
      "unit": "Modern OOP & RAII",
      "title": "Polymorphism, Virtual Tables & override",
      "duration": "12 min",
      "intro": "Understand vptr/vtable dispatch cost, virtual destructors, and 'override'/'final' safety.",
      "sections": [
        {
          "heading": "Virtual Destructors on Base Interfaces",
          "body": "Deleting a derived object through a Base* pointer without a virtual destructor on Base causes Undefined Behavior and leaks derived fields. Always add 'virtual ~Base() = default;' on polymorphic bases.",
          "codeTitle": "polymorphism.cpp",
          "codeLang": "cpp",
          "code": "struct Handler {\n    virtual ~Handler() = default;\n    virtual void handle() = 0;\n};\n\nstruct JsonHandler final : Handler {\n    void handle() override {}\n};",
          "diagram": {
            "title": "Virtual Dispatch via Object vptr and Class VTable",
            "kind": "Dispatch Graph",
            "type": "graph",
            "width": 680,
            "height": 205,
            "nodeRadius": 24,
            "nodes": [
              {
                "id": "INST",
                "x": 105,
                "y": 105,
                "label": "Object",
                "sub": "vptr",
                "highlight": true
              },
              {
                "id": "VTBL",
                "x": 335,
                "y": 105,
                "label": "VTable",
                "sub": "Derived[]",
                "highlight": true
              },
              {
                "id": "FN1",
                "x": 560,
                "y": 55,
                "label": "render()",
                "sub": "Override",
                "highlight": true
              },
              {
                "id": "FN2",
                "x": 560,
                "y": 155,
                "label": "~dtor()",
                "sub": "Virtual"
              }
            ],
            "edges": [
              {
                "from": "INST",
                "to": "VTBL",
                "weight": "*vptr",
                "directed": true,
                "highlight": true
              },
              {
                "from": "VTBL",
                "to": "FN1",
                "weight": "[0]",
                "directed": true,
                "highlight": true
              },
              {
                "from": "VTBL",
                "to": "FN2",
                "weight": "[1]",
                "directed": true
              }
            ]
          }
        },
        {
          "heading": "Use final for Devirtualization",
          "body": "Marking leaf subclasses 'final' lets the compiler devirtualize and inline calls when concrete types are known.",
          "note": "Never call virtual methods inside a constructor or destructor—derived vtables are not active yet!"
        }
      ],
      "quiz": {
        "question": "Why must polymorphic base classes define a virtual destructor?",
        "options": [
          "To allow stack allocation",
          "So 'delete basePtr' invokes the derived class destructor cleanly before Base's",
          "To prevent copy constructors"
        ],
        "answer": 1,
        "explanation": "Without virtual ~Base(), deleting via Base* skips the derived destructor (Undefined Behavior)."
      }
    },
    {
      "id": "cpp-13",
      "unit": "Modern OOP & RAII",
      "title": "Operator Overloading & Spaceship (<=>)",
      "duration": "11 min",
      "intro": "Default all six comparison operators in one line with C++20 three-way comparison (<=>).",
      "sections": [
        {
          "heading": "C++20 Defaulted Spaceship Operator",
          "body": "Writing 'auto operator<=>(const Version&) const = default;' auto-generates <, <=, >, >=, ==, and != in memberwise order!",
          "codeTitle": "spaceship.cpp",
          "codeLang": "cpp",
          "code": "#include <compare>\n\nstruct SemVer {\n    int major, minor, patch;\n    auto operator<=>(const SemVer&) const = default;\n};\n\nstatic_assert(SemVer{2, 1, 0} > SemVer{2, 0, 9});"
        },
        {
          "heading": "Stream Insertion Operator",
          "body": "Implement operator<<(std::ostream&, const T&) as a free (or friend) function rather than a member.",
          "note": "Keep overloaded operators intuitive—avoid surprising semantics like using + to mutate left operands."
        }
      ],
      "quiz": {
        "question": "What does 'auto operator<=>(const T&) const = default;' generate in C++20?",
        "options": [
          "Only !=",
          "All relational and equality operators (<, <=, >, >=, ==, !=) lexicographically",
          "Only hash functions"
        ],
        "answer": 1,
        "explanation": "Defaulting <=> synthesizes all six comparison operators cleanly."
      }
    },
    {
      "id": "cpp-14",
      "unit": "Modern OOP & RAII",
      "title": "Error Handling: Exceptions vs std::expected",
      "duration": "11 min",
      "intro": "Choose cleanly between zero-overhead expected values (C++23) and RAII stack-unwinding exceptions.",
      "sections": [
        {
          "heading": "Zero-Cost Happy Path vs Explicit Errors",
          "body": "C++ exceptions have near-zero cost when not thrown (table-based unwinding) and integrate seamlessly with constructors. For hot loops or embedded code (-fno-exceptions), return std::expected<T, Err> or std::optional<T>.",
          "note": "Never catch by value ('catch (std::exception e)')—that slices derived exception info! Always catch by 'const std::exception& e'."
        }
      ],
      "quiz": {
        "question": "Why should C++ catch blocks always catch exceptions by const reference ('catch (const std::exception& e)')?",
        "options": [
          "It avoids copying and object slicing of derived exception subclasses",
          "Catching by value doesn't compile",
          "It retries the try block"
        ],
        "answer": 0,
        "explanation": "Catching by value slices away derived subclass fields and virtual overrides."
      }
    },
    {
      "id": "cpp-15",
      "unit": "Templates & STL",
      "title": "Function & Class Templates",
      "duration": "12 min",
      "intro": "Write type-safe generic containers and algorithms compiled via monomorphization.",
      "sections": [
        {
          "heading": "Zero-Cost Abstraction via Monomorphization",
          "body": "Unlike Java's erased generics or dynamic virtual dispatch, C++ stamps out specialized machine code per instantiated type T—enabling full optimization and inlining.",
          "codeTitle": "ring_buffer.hpp",
          "codeLang": "cpp",
          "code": "#include <array>\n\ntemplate <typename T, std::size_t N>\nclass FixedQueue {\npublic:\n    constexpr std::size_t capacity() const noexcept { return N; }\nprivate:\n    std::array<T, N> data_{};\n};"
        },
        {
          "heading": "Place Template Definitions in Headers",
          "body": "Because the compiler instantiates templates at each call site, template bodies normally reside in .hpp header files.",
          "note": "Factor type-independent helper logic into non-template base functions to prevent binary code bloat."
        }
      ],
      "quiz": {
        "question": "How does C++ achieve zero-runtime-overhead generics compared to Java's type erasure?",
        "options": [
          "By boxing every primitive on the heap",
          "Via compile-time monomorphization generating specialized native code per type argument",
          "By running an interpreter"
        ],
        "answer": 1,
        "explanation": "Template instantiation generates concrete specialized machine code per type at compile time."
      }
    },
    {
      "id": "cpp-16",
      "unit": "Templates & STL",
      "title": "C++20 Concepts & Compile-Time Constraints",
      "duration": "11 min",
      "intro": "Constrain template parameters cleanly using std::integral, requires clauses, and custom concepts.",
      "sections": [
        {
          "heading": "Readable Template Errors",
          "body": "Concepts evaluate boolean type constraints at the template boundary—turning 200-line STL instantiation backtraces into crisp 1-line interface diagnostics.",
          "codeTitle": "concepts_demo.cpp",
          "codeLang": "cpp",
          "code": "#include <concepts>\n\ntemplate <typename T>\nconcept Hashable = requires(T a) {\n    { std::hash<T>{}(a) } -> std::convertible_to<std::size_t>;\n};\n\ntemplate <Hashable K>\nvoid register_key(const K& key) {}"
        },
        {
          "heading": "Abbreviated Function Templates",
          "body": "You can write concise constrained functions directly: 'void sort_vec(std::integral auto x)'.",
          "note": "Concepts carry zero runtime cost—they resolve completely at compile time."
        }
      ],
      "quiz": {
        "question": "Do C++20 concepts add any runtime memory or CPU cost?",
        "options": [
          "Yes, virtual table lookup",
          "No—concepts are evaluated completely at compile time",
          "Only in debug mode"
        ],
        "answer": 1,
        "explanation": "Concepts filter overload resolution and validate constraints strictly during compilation."
      }
    },
    {
      "id": "cpp-17",
      "unit": "Templates & STL",
      "title": "std::vector, std::array & Memory Reservation",
      "duration": "11 min",
      "intro": "Master vector capacity vs size, emplace_back, iterator invalidation, and fixed std::array.",
      "sections": [
        {
          "heading": "Capacity Growth & Iterator Invalidation",
          "body": "When push_back exceeds capacity(), std::vector allocates a ~1.5x-2x larger buffer, moves elements, and frees the old block—invalidating every existing pointer and iterator into the vector! Call reserve() upfront when final count is known.",
          "codeTitle": "vector_reserve.cpp",
          "codeLang": "cpp",
          "code": "#include <vector>\n\nstd::vector<int> build_ids(int n) {\n    std::vector<int> ids;\n    ids.reserve(n); // Zero reallocations!\n    for (int i = 0; i < n; ++i) ids.push_back(i);\n    return ids;\n}"
        },
        {
          "heading": "Shrink-to-Fit vs Clear",
          "body": "Calling vec.clear() resets size() to 0 while keeping capacity() allocated for cheap reuse.",
          "note": "Prefer std::array<T, N> over C-style T arr[N] because std::array knows its .size() and never decays silently to a pointer."
        }
      ],
      "quiz": {
        "question": "What happens to existing iterators/pointers into a std::vector when push_back() triggers reallocation?",
        "options": [
          "They automatically update",
          "They become dangling/invalidated (Undefined Behavior if dereferenced)",
          "Nothing"
        ],
        "answer": 1,
        "explanation": "Reallocation moves elements to a new heap buffer and frees the old buffer."
      }
    },
    {
      "id": "cpp-18",
      "unit": "Templates & STL",
      "title": "Associative Maps & Unordered Hash Tables",
      "duration": "11 min",
      "intro": "Compare std::map (Red-Black Tree) vs std::unordered_map, transparent lookup, and try_emplace.",
      "sections": [
        {
          "heading": "try_emplace Avoids Unnecessary Construction",
          "body": "Using map[key] = val default-constructs a dummy value first before overwriting it. Use map.try_emplace(key, args...) to construct in-place only when the key is absent.",
          "codeTitle": "maps.cpp",
          "codeLang": "cpp",
          "code": "#include <unordered_map>\n#include <string>\n\nstd::unordered_map<std::string, int> counts;\nauto [it, inserted] = counts.try_emplace(\"api/login\", 1);\nif (!inserted) it->second++;"
        },
        {
          "heading": "Pointer Stability vs Cache Speed",
          "body": "Because std::unordered_map guarantees pointer stability per node, it allocates every entry separately on the heap; for ultra-hot lookups, flat open-addressing maps (absl::flat_hash_map / std::flat_map in C++23) run much faster.",
          "note": "Use std::string::find or transparent comparators (std::less<>) so lookups with string_view don't allocate temporary std::strings."
        }
      ],
      "quiz": {
        "question": "Why prefer .try_emplace(k, args...) over m[k] = val for expensive values?",
        "options": [
          "m[k] does not compile with strings",
          "try_emplace constructs the value in-place only if the key isn't already present, avoiding default-construct + overwrite",
          "try_emplace sorts keys"
        ],
        "answer": 1,
        "explanation": "operator[] default-constructs a T before assignment if missing; try_emplace skips unnecessary work."
      }
    },
    {
      "id": "cpp-19",
      "unit": "Templates & STL",
      "title": "Lambdas, Captures & STL Algorithms",
      "duration": "11 min",
      "intro": "Compose STL algorithms with lambdas, init-captures, and std::ranges pipelines.",
      "sections": [
        {
          "heading": "C++20 Ranges Pipelines",
          "body": "std::ranges & std::views compose lazy transformations cleanly with the | pipe operator—no intermediate temporary vectors allocated!",
          "codeTitle": "ranges_pipe.cpp",
          "codeLang": "cpp",
          "code": "#include <ranges>\n#include <vector>\n\nstd::vector<int> nums = {1, 2, 3, 4, 5, 6};\nauto evens_sq = nums\n    | std::views::filter([](int x) { return x % 2 == 0; })\n    | std::views::transform([](int x) { return x * x; });"
        },
        {
          "heading": "Careful With [=] and [&] Captures",
          "body": "Never return a lambda capturing local variables by reference ([&])—once the function exits, those captured references dangle.",
          "note": "Prefer explicit capture lists ([id, &sink]) over catch-all [&] so dependencies stay obvious."
        }
      ],
      "quiz": {
        "question": "Do std::views::filter and std::views::transform allocate new vectors immediately?",
        "options": [
          "Yes always",
          "No—views are lazy lightweight adapters evaluated during iteration",
          "Only for >100 items"
        ],
        "answer": 1,
        "explanation": "Ranges views compute elements lazily on demand as you iterate over the pipeline."
      }
    },
    {
      "id": "cpp-20",
      "unit": "Templates & STL",
      "title": "Variadic Templates & Fold Expressions",
      "duration": "11 min",
      "intro": "Write clean variable-argument logging and builder utilities with C++17 fold expressions.",
      "sections": [
        {
          "heading": "Zero-Overhead Parameter Packs",
          "body": "C++17 fold expressions eliminate recursive variadic template boilerplate with crisp (... + args) syntax.",
          "codeTitle": "fold.cpp",
          "codeLang": "cpp",
          "code": "#include <iostream>\n\ntemplate <typename... Args>\nvoid log_all(const Args&... args) {\n    ((std::cout << args << ' '), ...) << '\\n';\n}"
        },
        {
          "heading": "Type-Safe Over C Varargs (...)",
          "body": "Never use legacy C va_list/printf varargs—variadic templates preserve full type safety at compile time.",
          "note": "Combine sizeof...(Args) with if constexpr to handle empty packs cleanly."
        }
      ],
      "quiz": {
        "question": "What does C++17 fold expression '(... + args)' compute?",
        "options": [
          "Bitwise OR",
          "Left-associative sum of all arguments in the parameter pack",
          "String split"
        ],
        "answer": 1,
        "explanation": "Unary left fold (... op pack) expands the binary operator across every pack argument."
      }
    },
    {
      "id": "cpp-21",
      "unit": "Move & Concurrency",
      "title": "Lvalues, Rvalues & Value Categories",
      "duration": "12 min",
      "intro": "Understand glvalues, prvalues, xvalues, and how the compiler picks copy vs move overloads.",
      "sections": [
        {
          "heading": "Named Variables Are Always Lvalues",
          "body": "Even if a function parameter is declared as 'std::string&& s', inside the function body the named parameter 's' is an lvalue! To pass its move-ability onward, you must call std::move(s).",
          "codeTitle": "value_cats.cpp",
          "codeLang": "cpp",
          "code": "#include <string>\n#include <utility>\n\nvoid take_owned(std::string&& s) {\n    // 's' has a name, so it is an lvalue here!\n    std::string local = std::move(s);\n}"
        },
        {
          "heading": "Guaranteed Copy Elision (C++17+)",
          "body": "Returning a prvalue 'return Widget(1, 2);' constructs directly into the caller's target slot with zero copies AND zero moves.",
          "note": "Do NOT write 'return std::move(local);' when returning a local variable—it blocks NRVO copy elision!"
        }
      ],
      "quiz": {
        "question": "Why should you write 'return localVec;' instead of 'return std::move(localVec);'?",
        "options": [
          "std::move fails on vectors",
          "Plain 'return localVec;' enables NRVO (zero copy/move), and falls back to automatic move anyway if NRVO can't apply",
          "std::move copies twice"
        ],
        "answer": 1,
        "explanation": "Wrapping a local return value in std::move inhibits Named Return Value Optimization (NRVO)."
      }
    },
    {
      "id": "cpp-22",
      "unit": "Move & Concurrency",
      "title": "Move Constructors & Perfect Forwarding",
      "duration": "12 min",
      "intro": "Implement noexcept move operations and forward forwarding-references (T&&) with std::forward.",
      "sections": [
        {
          "heading": "std::forward Preserves Value Category",
          "body": "In a template 'template<typename T> void emplace(T&& arg)', T&& is a forwarding reference that binds to both lvalues and rvalues. std::forward<T>(arg) preserves lvalue-ness for lvalues and moves rvalues.",
          "codeTitle": "forward.cpp",
          "codeLang": "cpp",
          "code": "#include <utility>\n#include <memory>\n\ntemplate <typename T, typename... Args>\nstd::unique_ptr<T> build(Args&&... args) {\n    return std::make_unique<T>(std::forward<Args>(args)...);\n}",
          "diagram": {
            "title": "Copy O(N) Allocation vs Move O(1) Pointer Transfer",
            "kind": "Complexity Curve",
            "type": "curve",
            "xLabel": "Buffer Size (Elements)",
            "yLabel": "Transfer Cost",
            "series": [
              {
                "label": "std::move Pointer Swap O(1)",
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
                "label": "Deep Copy Allocation O(N)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    5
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
                    96
                  ]
                ]
              }
            ]
          }
        },
        {
          "heading": "Valid-But-Unspecified Moved-From State",
          "body": "After moving from an object, it remains valid to destroy or assign to—never assume its prior contents remain.",
          "note": "Always mark move constructors noexcept so STL containers can move safely during growth."
        }
      ],
      "quiz": {
        "question": "What is the difference between std::move(x) and std::forward<T>(x)?",
        "options": [
          "No difference",
          "std::move unconditionally casts to rvalue; std::forward conditionally casts to rvalue only if T was an rvalue",
          "std::forward deletes x"
        ],
        "answer": 1,
        "explanation": "std::forward preserves the caller's original lvalue/rvalue category inside forwarding templates."
      }
    },
    {
      "id": "cpp-23",
      "unit": "Move & Concurrency",
      "title": "Threads, std::jthread & Cooperative Stop",
      "duration": "11 min",
      "intro": "Eliminate detached-thread crashes with C++20 std::jthread and std::stop_token.",
      "sections": [
        {
          "heading": "Automatic Join on Destruction",
          "body": "Forgetting .join() on a C++11 std::thread calls std::terminate() and crashes the entire process on destruction! C++20 std::jthread automatically requests stop and joins on scope exit.",
          "codeTitle": "jthread_demo.cpp",
          "codeLang": "cpp",
          "code": "#include <thread>\n\nvoid run_worker() {\n    std::jthread t([](std::stop_token st) {\n        while (!st.stop_requested()) {\n            break; // Exit cleanly when stop requested\n        }\n    });\n} // Auto requests stop & joins here"
        },
        {
          "heading": "Avoid .detach() in Production Services",
          "body": "Detached threads can outlive destroyed globals and crash during shutdown—always own thread lifetimes explicitly.",
          "note": "Pass arguments to threads by value or move rather than dangling stack references."
        }
      ],
      "quiz": {
        "question": "What two improvements does C++20 std::jthread add over std::thread?",
        "options": [
          "GPU shaders and JSON parsing",
          "Automatic joining in destructor and built-in cooperative std::stop_token cancellation",
          "Automatic mutex locking"
        ],
        "answer": 1,
        "explanation": "jthread prevents std::terminate crashes from unjoined threads and integrates cooperative cancellation."
      }
    },
    {
      "id": "cpp-24",
      "unit": "Move & Concurrency",
      "title": "Mutexes, scoped_lock & Condition Variables",
      "duration": "12 min",
      "intro": "Protect shared invariants cleanly with RAII locks, shared_mutex, and condition_variable waits.",
      "sections": [
        {
          "heading": "Always Use Predicates With condition_variable::wait",
          "body": "OS condition variables can wake up spuriously even when not notified! Always pass a lambda predicate cv.wait(lock, []{ return ready; }) to re-check state automatically.",
          "codeTitle": "work_queue.cpp",
          "codeLang": "cpp",
          "code": "#include <mutex>\n#include <condition_variable>\n#include <queue>\n\nclass SyncQueue {\n    std::mutex mu_;\n    std::condition_variable cv_;\n    std::queue<int> q_;\npublic:\n    void push(int v) {\n        { std::lock_guard lk(mu_); q_.push(v); }\n        cv_.notify_one();\n    }\n};"
        },
        {
          "heading": "Reader-Writer Locks",
          "body": "For read-heavy tables, std::shared_mutex lets many concurrent shared_lock readers proceed while unique_lock writers serialize cleanly.",
          "note": "Never call unknown user callbacks while holding a mutex—that invites deadlock re-entrancy."
        }
      ],
      "quiz": {
        "question": "Why pass a boolean predicate lambda to condition_variable::wait(lock, pred)?",
        "options": [
          "To make it asynchronous",
          "To guard against spurious wakeups and missed notifications cleanly",
          "To unlock the mutex permanently"
        ],
        "answer": 1,
        "explanation": "The loop inside wait(lock, pred) re-verifies the invariant after any spurious wakeup."
      }
    },
    {
      "id": "cpp-25",
      "unit": "Move & Concurrency",
      "title": "Atomics, Memory Ordering & False Sharing",
      "duration": "13 min",
      "intro": "Use std::atomic counters safely and pad hot per-thread counters to prevent CPU cache ping-pong.",
      "sections": [
        {
          "heading": "False Sharing Kills Multi-Core Scaling",
          "body": "If Thread 1 increments counterA and Thread 2 increments adjacent counterB inside the same 64-byte CPU cache line, cores constantly invalidate each other's L1 cache! Align hot per-thread structures with alignas(64).",
          "codeTitle": "no_false_sharing.cpp",
          "codeLang": "cpp",
          "code": "#include <atomic>\n#include <new>\n\nstruct alignas(64) PaddedCounter {\n    std::atomic<std::uint64_t> value{0};\n};"
        },
        {
          "heading": "Default seq_cst vs acquire/release",
          "body": "Keep default memory_order_seq_cst unless profiling proves lock-free acquire/release or relaxed ordering is needed—memory reordering bugs are notoriously subtle.",
          "note": "Use std::hardware_destructive_interference_size (or 64 bytes) when isolating per-core metrics."
        }
      ],
      "quiz": {
        "question": "What causes 'false sharing' across multi-core threads?",
        "options": [
          "Using too many mutexes",
          "Independent variables written by different threads residing on the same 64-byte CPU cache line",
          "Passing pointers by const reference"
        ],
        "answer": 1,
        "explanation": "Cache coherence protocols invalidate the entire 64-byte line even when threads touch disjoint bytes inside it."
      }
    },
    {
      "id": "cpp-26",
      "unit": "Move & Concurrency",
      "title": "Async Futures, Thread Pools & Coroutines",
      "duration": "12 min",
      "intro": "Understand packaged_task, future/promise, thread-pool task queues, and C++20 coroutine hooks.",
      "sections": [
        {
          "heading": "Thread Pools Over Spawning Raw Threads",
          "body": "Creating an OS thread takes ~10-50 microseconds and ~1MB virtual stack. Submit fine-grained jobs to a fixed worker thread pool sized to std::thread::hardware_concurrency() instead.",
          "note": "Beware std::async without std::launch::async—the default policy allows deferring execution lazily until .get()."
        }
      ],
      "quiz": {
        "question": "Why use a fixed worker thread pool instead of spawning one OS thread per short task?",
        "options": [
          "OS thread creation is costly and thousands of threads thrash CPU scheduling",
          "std::thread cannot execute lambdas",
          "Pools bypass mutexes"
        ],
        "answer": 0,
        "explanation": "Reusing N worker threads matches physical CPU cores and avoids scheduler context-switch overhead."
      }
    },
    {
      "id": "cpp-27",
      "unit": "Low-Level & Tooling",
      "title": "CPU Cache Locality, SoA vs AoS & Branching",
      "duration": "13 min",
      "intro": "Optimize data layouts with Structure-of-Arrays (SoA) and minimize pipeline branch mispredictions.",
      "sections": [
        {
          "heading": "Data-Oriented Design: SoA vs AoS",
          "body": "When updating positions of 100,000 entities while ignoring their names/colors, an Array-of-Structs (AoS) pollutes L1 cache lines with unused bytes. Splitting hot fields into contiguous Structure-of-Arrays (SoA) accelerates SIMD and cache utilization 4x-8x.",
          "codeTitle": "soa_layout.cpp",
          "codeLang": "cpp",
          "code": "#include <vector>\n\nstruct ParticlesSoA {\n    std::vector<float> x, y, vx, vy;\n    void step(float dt) {\n        for (std::size_t i = 0; i < x.size(); ++i) {\n            x[i] += vx[i] * dt;\n            y[i] += vy[i] * dt;\n        }\n    }\n};",
          "table": {
            "headers": [
              "Layout Pattern",
              "64B Cache Line Utilization",
              "CPU Prefetcher Friendliness",
              "Ideal Use Case"
            ],
            "rows": [
              [
                "AoS (Array of Structs)",
                "Loads cold adjacent fields too",
                "Moderate",
                "Small objects accessed all fields at once"
              ],
              [
                "SoA (Struct of Arrays)",
                "100% contiguous hot field packing",
                "Maximum SIMD + L1 hits",
                "Physics, finance ticks, batch ECS loops"
              ],
              [
                "Pointer Chasing (std::list)",
                "Frequent L3/RAM cache misses",
                "Unpredictable random jumps",
                "Rare; only when iterator stability required"
              ]
            ]
          }
        },
        {
          "heading": "Branchless Fast Paths & [[likely]]",
          "body": "Predictable sorted or branchless loops eliminate CPU pipeline flushes from branch mispredictions.",
          "note": "Benchmark with Google Benchmark before complicating readable AoS layouts."
        }
      ],
      "quiz": {
        "question": "Why can Structure-of-Arrays (SoA) outperform Array-of-Structs (AoS) in tight numerical loops?",
        "options": [
          "SoA skips floating-point rounding",
          "Hot loops load only needed contiguous fields into CPU cache lines without wasting cache bandwidth on cold fields",
          "SoA uses virtual functions"
        ],
        "answer": 1,
        "explanation": "Packing hot fields together maximizes useful bytes per 64-byte cache line fetch."
      }
    },
    {
      "id": "cpp-28",
      "unit": "Low-Level & Tooling",
      "title": "Custom Allocators, Arenas & std::pmr",
      "duration": "12 min",
      "intro": "Eliminate per-request heap churn using monotonic arena buffers and C++17 std::pmr.",
      "sections": [
        {
          "heading": "Bump / Arena Allocation Pattern",
          "body": "When parsing an HTTP request or compiling a frame, allocate dozens of temporary strings/vectors from a pre-allocated stack/arena buffer via std::pmr::monotonic_buffer_resource, then reset the entire arena in O(1) at request end.",
          "codeTitle": "pmr_arena.cpp",
          "codeLang": "cpp",
          "code": "#include <memory_resource>\n#include <vector>\n\nvoid handle_frame() {\n    char stack_buf[4096];\n    std::pmr::monotonic_buffer_resource arena{stack_buf, sizeof(stack_buf)};\n    std::pmr::vector<int> scratch{&arena};\n    scratch.push_back(42);\n} // Instant cleanup with zero individual free() calls!"
        },
        {
          "heading": "Zero Fragmentation",
          "body": "Monotonic arenas bump a single pointer forward in nanoseconds and discard all allocations together when the scope ends.",
          "note": "Ensure arena-allocated objects never escape beyond the arena's lifetime."
        }
      ],
      "quiz": {
        "question": "How does a monotonic/arena allocator release memory when a request finishes?",
        "options": [
          "Calls free() on every individual string",
          "Resets/discards the whole arena pointer in O(1) at once",
          "Runs cyclic garbage collection"
        ],
        "answer": 1,
        "explanation": "Arena allocators tie hundreds of scratch allocations to one bulk lifetime."
      }
    },
    {
      "id": "cpp-29",
      "unit": "Low-Level & Tooling",
      "title": "CMake Modern Targets & Package Managers",
      "duration": "11 min",
      "intro": "Structure clean target-based CMakeLists.txt files and manage third-party deps with vcpkg/Conan.",
      "sections": [
        {
          "heading": "Target-Based Modern CMake",
          "body": "Avoid legacy global include_directories() and CMAKE_CXX_FLAGS hacks. Attach compile features and dependencies directly per target using target_link_libraries(app PRIVATE ...).",
          "codeTitle": "CMakeLists.txt",
          "codeLang": "cmake",
          "code": "cmake_minimum_required(VERSION 3.24)\nproject(globalx_core LANGUAGES CXX)\n\nadd_executable(core_srv src/main.cpp)\ntarget_compile_features(core_srv PRIVATE cxx_std_20)\ntarget_compile_options(core_srv PRIVATE -Wall -Wextra -Wpedantic)"
        },
        {
          "heading": "Out-of-Source Builds",
          "body": "Always build inside a dedicated build/ directory (cmake -B build && cmake --build build) so generated files stay clean.",
          "note": "Export compile_commands.json (-DCMAKE_EXPORT_COMPILE_COMMANDS=ON) for clangd IDE intelligence."
        }
      ],
      "quiz": {
        "question": "Why attach compiler flags via target_compile_features/options rather than global variables in modern CMake?",
        "options": [
          "To encapsulate requirements cleanly per target without leaking flags onto unrelated dependencies",
          "Global flags are syntax errors",
          "To disable linking"
        ],
        "answer": 0,
        "explanation": "Target-scoped properties keep build graphs modular and composable."
      }
    },
    {
      "id": "cpp-30",
      "unit": "Low-Level & Tooling",
      "title": "Sanitizers (ASan, UBSan, TSan) & Fuzzing",
      "duration": "12 min",
      "intro": "Catch memory corruption, undefined behavior, and data races automatically in CI.",
      "sections": [
        {
          "heading": "Never Ship Untested Memory Code",
          "body": "Run your entire test suite under AddressSanitizer (-fsanitize=address), UndefinedBehaviorSanitizer (-fsanitize=undefined), and ThreadSanitizer (-fsanitize=thread) in CI—they find bugs hidden for years in Release builds.",
          "note": "Pair libFuzzer with ASan on untrusted binary/network parsers to crush out-of-bounds crashes."
        }
      ],
      "quiz": {
        "question": "Which sanitizer detects multi-threaded data races at runtime?",
        "options": [
          "AddressSanitizer (ASan)",
          "ThreadSanitizer (TSan)",
          "LeakSanitizer (LSan)"
        ],
        "answer": 1,
        "explanation": "TSan (-fsanitize=thread) instruments memory reads/writes and locks to detect unsynchronized concurrent data races."
      }
    },
    {
      "id": "cpp-31",
      "unit": "Low-Level & Tooling",
      "title": "Unit Testing (Catch2 / GoogleTest) & Mocking",
      "duration": "11 min",
      "intro": "Write crisp behavior tests with Catch2/GTest, fixtures, and interface dependency injection.",
      "sections": [
        {
          "heading": "Test Behavior Through Clean Interfaces",
          "body": "Inject small abstract interfaces or template policy types for clocks/sockets so unit tests execute in microseconds without touching real hardware.",
          "codeTitle": "math_test.cpp",
          "codeLang": "cpp",
          "code": "#include <cassert>\n\nconstexpr int clamp(int v, int lo, int hi) {\n    return v < lo ? lo : (v > hi ? hi : v);\n}\n\nint main() {\n    assert(clamp(-5, 0, 10) == 0);\n    assert(clamp(42, 0, 10) == 10);\n}"
        },
        {
          "heading": "Separate Pure Logic From I/O",
          "body": "Keeping parsing, state transitions, and math pure lets you test 90% of your codebase without mocks at all.",
          "note": "Run tests in both Debug (with Sanitizers) and Release (-O2) because optimizer assumptions expose UB."
        }
      ],
      "quiz": {
        "question": "Why run C++ tests in Release (-O2) as well as Debug builds?",
        "options": [
          "Debug skips main()",
          "Aggressive compiler optimizations can expose latent Undefined Behavior masked in unoptimized Debug builds",
          "Release runs slower"
        ],
        "answer": 1,
        "explanation": "Optimizers exploit UB invariants (no signed overflow, strict aliasing) differently than -O0."
      }
    },
    {
      "id": "cpp-32",
      "unit": "Low-Level & Tooling",
      "title": "Profiling, Flamegraphs & Network I/O",
      "duration": "12 min",
      "intro": "Profile CPU hotspots with perf/Tracy, understand epoll/io_uring, and optimize tail latency.",
      "sections": [
        {
          "heading": "Measure Real Hotspots With Flamegraphs",
          "body": "Capture sampling profiles with Linux perf or Tracy under realistic Release (-O2 -g) load. Wide plateaus in a Flamegraph show exactly which functions burn CPU cycles—never optimize blind guesses.",
          "note": "Congratulations—you've covered the full modern C++ systems stack from translation units and RAII to lock-free cache engineering and profiling."
        }
      ],
      "quiz": {
        "question": "What does the width of a box in a CPU Flamegraph represent?",
        "options": [
          "Code line count",
          "The proportion of total sampled CPU time spent in that function and its children",
          "Heap byte size"
        ],
        "answer": 1,
        "explanation": "Wider frames appear in more stack samples, pinpointing where CPU time actually goes."
      }
    }
  ]
};
