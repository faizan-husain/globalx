window.GLOBALX_COURSE_DATA = window.GLOBALX_COURSE_DATA || {};
window.GLOBALX_COURSE_DATA["dsa"] = {
  "id": "dsa",
  "title": "Data Structures & Algorithms",
  "icon": "fa-sitemap",
  "description": "Complete 36-module start-to-end DSA mastery: complexity, arrays, trees, graphs, DP, tries, and segment trees.",
  "modules": [
    {
      "id": "dsa-01",
      "unit": "Foundations",
      "title": "Asymptotic Analysis: Big-O, Omega & Theta",
      "duration": "11 min",
      "intro": "Reason accurately about worst-case, average-case, and amortized bounds from input constraints.",
      "sections": [
        {
          "heading": "Reading Constraints to Pick Optimal Complexity",
          "body": "In production engineering and coding interviews, input size N tells you which algorithms survive: N <= 10^6 requires O(N) or O(N log N); N <= 5,000 allows O(N^2); N <= 22 allows O(2^N) backtracking.",
          "points": [
            {
              "label": "O(1) Constant",
              "desc": "Hash lookups, array indexing, math formulas."
            },
            {
              "label": "O(log N) Logarithmic",
              "desc": "Binary search, balanced BST lookups, heap push/pop."
            },
            {
              "label": "O(N log N) Linearithmic",
              "desc": "MergeSort, QuickSort average, HeapSort, Sweepline."
            }
          ],
          "diagram": {
            "title": "Asymptotic Time Complexity Scaling",
            "kind": "Growth Curve",
            "type": "curve",
            "xLabel": "Input Size (n)",
            "yLabel": "Operations",
            "series": [
              {
                "label": "O(1)",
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
                "label": "O(log n)",
                "color": "#2DD4BF",
                "points": [
                  [
                    2,
                    4
                  ],
                  [
                    15,
                    16
                  ],
                  [
                    40,
                    23
                  ],
                  [
                    70,
                    27
                  ],
                  [
                    100,
                    30
                  ]
                ]
              },
              {
                "label": "O(n)",
                "color": "#FACC15",
                "points": [
                  [
                    0,
                    0
                  ],
                  [
                    25,
                    18
                  ],
                  [
                    50,
                    35
                  ],
                  [
                    75,
                    52
                  ],
                  [
                    100,
                    70
                  ]
                ]
              },
              {
                "label": "O(n²)",
                "color": "#F87171",
                "points": [
                  [
                    0,
                    0
                  ],
                  [
                    20,
                    6
                  ],
                  [
                    40,
                    24
                  ],
                  [
                    60,
                    54
                  ],
                  [
                    80,
                    96
                  ]
                ]
              }
            ]
          },
          "table": {
            "headers": [
              "Complexity",
              "n = 10³",
              "n = 10⁶",
              "Typical Pattern"
            ],
            "rows": [
              [
                "O(1)",
                "1 op",
                "1 op",
                "Hash lookup, array index"
              ],
              [
                "O(log n)",
                "~10 ops",
                "~20 ops",
                "Binary search, balanced BST"
              ],
              [
                "O(n log n)",
                "~10⁴ ops",
                "~2×10⁷ ops",
                "Merge sort, heap sort"
              ],
              [
                "O(n²)",
                "10⁶ ops",
                "Timeout (>10¹²)",
                "Nested loop pair checks"
              ]
            ]
          }
        },
        {
          "heading": "Amortized O(1) Analysis",
          "body": "Doubling an array buffer on overflow costs O(N) occasionally, yet across N appends the total copy work is < 2N—yielding O(1) amortized time per push.",
          "codeTitle": "binary_search.py",
          "codeLang": "python",
          "code": "def lower_bound(nums: list[int], target: int) -> int:\n    lo, hi = 0, len(nums)\n    while lo < hi:\n        mid = lo + (hi - lo) // 2\n        if nums[mid] >= target:\n            hi = mid\n        else:\n            lo = mid + 1\n    return lo"
        },
        {
          "heading": "Space Complexity Includes Recursion Stack",
          "body": "A recursive DFS on a skewed chain of N nodes consumes O(N) call-stack frames even without extra arrays.",
          "note": "Drop lower-order terms and constant multipliers: O(3N + 12) simplifies cleanly to O(N)."
        }
      ],
      "quiz": {
        "question": "Which complexity class handles N = 500,000 items within a ~50ms budget cleanly?",
        "options": [
          "O(N^2)",
          "O(N log N)",
          "O(2^N)"
        ],
        "answer": 1,
        "explanation": "500,000 * log2(500,000) is ~9.5 million fast ops, whereas N^2 is 250 billion ops."
      }
    },
    {
      "id": "dsa-02",
      "unit": "Foundations",
      "title": "Bit Manipulation & Bitmasks",
      "duration": "11 min",
      "intro": "Master XOR tricks, power-of-two checks, lowest set bit (x & -x), and compact subset bitmasks.",
      "sections": [
        {
          "heading": "XOR Properties & Bit Tricks",
          "body": "XOR is self-inverse (a ^ a == 0, a ^ 0 == a), making single-number extraction O(N) time / O(1) space. Checking power-of-two takes one instruction: x > 0 and (x & (x - 1)) == 0.",
          "codeTitle": "bit_tricks.py",
          "codeLang": "python",
          "code": "def single_unique(nums: list[int]) -> int:\n    acc = 0\n    for x in nums:\n        acc ^= x\n    return acc\n\ndef count_set_bits(n: int) -> int:\n    cnt = 0\n    while n:\n        n &= n - 1  # Clears lowest set bit\n        cnt += 1\n    return cnt",
          "diagram": {
            "title": "Converging Two Pointers on Sorted Array",
            "kind": "Algorithm Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Init L=0, R=n-1",
                "sub": "Sorted bounds set"
              },
              {
                "label": "Sum = a[L] + a[R]",
                "sub": "Compare against target",
                "highlight": true
              },
              {
                "label": "Sum < Target → L++",
                "sub": "Increase lower value"
              },
              {
                "label": "Sum > Target → R--",
                "sub": "Decrease upper value"
              }
            ],
            "loopBack": "Guaranteed O(n) single pass, O(1) space"
          }
        },
        {
          "heading": "Bitmasks for Small Sets (N <= 20)",
          "body": "Representing visited subsets as an integer bitmask enables fast O(1) state transitions in DP (Travelling Salesman, assignment problems).",
          "note": "Use unsigned or Python arbitrary ints when shifting bits >= 31 to avoid sign-bit bugs."
        }
      ],
      "quiz": {
        "question": "What does the expression 'n & (n - 1)' do to a positive integer n?",
        "options": [
          "Doubles n",
          "Clears the lowest set (1) bit of n",
          "Flips all bits"
        ],
        "answer": 1,
        "explanation": "Subtracting 1 flips the lowest 1 bit to 0 and trailing 0s to 1s; ANDing clears that bit."
      }
    },
    {
      "id": "dsa-03",
      "unit": "Foundations",
      "title": "Recursion, Call Stacks & Memoization",
      "duration": "11 min",
      "intro": "Trace base cases, recurrence trees, stack overflow limits, and caching overlapping subcalls.",
      "sections": [
        {
          "heading": "Every Recursion Needs a Shrinking State & Base Case",
          "body": "Visualize recursion as a tree of subproblems. Whenever subtrees compute identical inputs repeatedly, memoizing by state turns exponential O(2^N) into linear O(N).",
          "codeTitle": "fast_pow.py",
          "codeLang": "python",
          "code": "def mod_pow(base: int, exp: int, mod: int) -> int:\n    if exp == 0:\n        return 1\n    half = mod_pow(base, exp // 2, mod)\n    res = (half * half) % mod\n    return (res * base) % mod if exp % 2 else res"
        },
        {
          "heading": "Python Recursion Limit",
          "body": "CPython caps recursion depth at 1,000 frames by default; convert deep linear recursions (N > 1,000) to explicit iterative stacks.",
          "note": "Binary exponentiation computes base^N in O(log N) multiplications instead of O(N)."
        }
      ],
      "quiz": {
        "question": "What is the time complexity of recursive binary exponentiation (squaring)?",
        "options": [
          "O(N)",
          "O(log N)",
          "O(N^2)"
        ],
        "answer": 1,
        "explanation": "Halving the exponent each call requires only log2(exp) recursive steps."
      }
    },
    {
      "id": "dsa-04",
      "unit": "Foundations",
      "title": "Modular Arithmetic & Number Theory",
      "duration": "10 min",
      "intro": "Master GCD (Euclidean), Sieve of Eratosthenes, modular inverses, and avoiding overflow.",
      "sections": [
        {
          "heading": "Euclidean GCD & Prime Sieve",
          "body": "Euclid's gcd(a, b) = gcd(b, a % b) runs in O(log(min(a,b))). The Sieve of Eratosthenes marks composite multiples up to N in O(N log log N).",
          "codeTitle": "sieve_gcd.py",
          "codeLang": "python",
          "code": "def sieve(n: int) -> list[int]:\n    is_prime = [True] * (n + 1)\n    is_prime[0:2] = [False, False]\n    for p in range(2, int(n ** 0.5) + 1):\n        if is_prime[p]:\n            for mult in range(p * p, n + 1, p):\n                is_prime[mult] = False\n    return [i for i, ok in enumerate(is_prime) if ok]"
        },
        {
          "heading": "Modular Division Uses Fermat's Little Theorem",
          "body": "Never divide directly under modulo P (prime): multiply by pow(b, P - 2, P) instead!",
          "note": "Take modulo 10^9 + 7 after every intermediate addition/multiplication in C++/Java to avoid 64-bit overflow."
        }
      ],
      "quiz": {
        "question": "Why does the inner loop of the Sieve start marking multiples from p * p instead of 2 * p?",
        "options": [
          "Smaller multiples 2*p .. (p-1)*p were already crossed out by smaller prime factors",
          "p*p is always odd",
          "To save 1 byte"
        ],
        "answer": 0,
        "explanation": "Any composite k * p with k < p has a prime factor <= k < p and was already marked earlier."
      }
    },
    {
      "id": "dsa-05",
      "unit": "Arrays & Windows",
      "title": "Arrays, In-Place Partitioning & Kadane's",
      "duration": "11 min",
      "intro": "Partition arrays in O(1) space (Dutch National Flag) and find max subarrays with Kadane's algorithm.",
      "sections": [
        {
          "heading": "Kadane's Maximum Subarray",
          "body": "At each index, either extend the running subarray (curr + x) or start fresh at x if the prior prefix dragged negative.",
          "codeTitle": "kadane.py",
          "codeLang": "python",
          "code": "def max_subarray(nums: list[int]) -> int:\n    best = curr = nums[0]\n    for x in nums[1:]:\n        curr = max(x, curr + x)\n        best = max(best, curr)\n    return best"
        },
        {
          "heading": "Three-Way Partitioning",
          "body": "Dijkstra's Dutch National Flag partitions 0s, 1s, and 2s in a single pass using low, mid, and high pointers.",
          "note": "Initializing best = nums[0] (not 0) handles all-negative arrays correctly in Kadane's!"
        }
      ],
      "quiz": {
        "question": "Why must Kadane's algorithm initialize 'best' to nums[0] instead of 0?",
        "options": [
          "To skip index 0",
          "Because if all numbers are negative, the maximum non-empty subarray sum is negative",
          "To double performance"
        ],
        "answer": 1,
        "explanation": "Initializing to 0 would falsely return 0 when every element is negative."
      }
    },
    {
      "id": "dsa-06",
      "unit": "Arrays & Windows",
      "title": "Two Pointers & Container With Most Water",
      "duration": "11 min",
      "intro": "Solve sorted pair/triplet sums and greedy two-pointer boundary maximization in O(N).",
      "sections": [
        {
          "heading": "Shrinking From Both Ends",
          "body": "For 3Sum, sort the array first, fix i, and run two converging pointers (l, r) while skipping duplicate values cleanly.",
          "codeTitle": "max_area.py",
          "codeLang": "python",
          "code": "def max_water(h: list[int]) -> int:\n    l, r = 0, len(h) - 1\n    best = 0\n    while l < r:\n        best = max(best, (r - l) * min(h[l], h[r]))\n        if h[l] < h[r]:\n            l += 1\n        else:\n            r -= 1\n    return best"
        },
        {
          "heading": "Why Moving the Shorter Wall Works",
          "body": "Width strictly shrinks on the next step; moving the taller wall can never increase min(h[l], h[r]), so only advancing the shorter side can find a taller area.",
          "note": "Always skip adjacent duplicates after finding a valid 2Sum/3Sum match when unique triplets are requested."
        }
      ],
      "quiz": {
        "question": "In Container With Most Water, which pointer moves inward each step?",
        "options": [
          "Always the left pointer",
          "The pointer at the shorter vertical line",
          "Both simultaneously"
        ],
        "answer": 1,
        "explanation": "The shorter wall caps current height, so moving it inward is the only chance to find a taller boundary."
      }
    },
    {
      "id": "dsa-07",
      "unit": "Arrays & Windows",
      "title": "Sliding Window (Fixed & Dynamic)",
      "duration": "12 min",
      "intro": "Maintain character frequencies, longest valid substrings, and minimum window substrings in O(N).",
      "sections": [
        {
          "heading": "Expand Right, Shrink Left Invariant",
          "body": "Right expands to gather needed elements; whenever the window breaks validity (or satisfies a minimum-cover goal), left advances incrementally while updating window state.",
          "codeTitle": "min_window_template.py",
          "codeLang": "python",
          "code": "def max_k_distinct(s: str, k: int) -> int:\n    counts: dict[str, int] = {}\n    left = best = 0\n    for right, ch in enumerate(s):\n        counts[ch] = counts.get(ch, 0) + 1\n        while len(counts) > k:\n            lch = s[left]\n            counts[lch] -= 1\n            if counts[lch] == 0:\n                del counts[lch]\n            left += 1\n        best = max(best, right - left + 1)\n    return best",
          "diagram": {
            "title": "Variable Sliding Window State Machine",
            "kind": "Execution Flow",
            "type": "flow",
            "steps": [
              {
                "label": "Expand Right (r++)",
                "sub": "Incorporate s[r] into state"
              },
              {
                "label": "Check Constraint",
                "sub": "Unique chars / Sum <= k",
                "highlight": true
              },
              {
                "label": "Shrink Left (l++)",
                "sub": "While invalid, evict s[l]"
              },
              {
                "label": "Record Best",
                "sub": "Update max(r - l + 1)"
              }
            ],
            "loopBack": "Advance r across array in O(n) total moves"
          }
        },
        {
          "heading": "When Sliding Window Does NOT Apply",
          "body": "Standard dynamic windows require monotonic validity (shrinking restores validity or growing adds elements monotonically)—arrays with negative numbers in sum-target problems break this and need Prefix Sum + Hash Map instead.",
          "note": "Check whether inputs can contain negative numbers before choosing Sliding Window vs Prefix Hash!"
        }
      ],
      "quiz": {
        "question": "Why can't a plain Sliding Window solve 'Longest Subarray With Sum == K' when negatives exist?",
        "options": [
          "Hash maps are banned",
          "Adding elements isn't monotonic—shrinking or expanding can either increase or decrease the sum",
          "Strings are required"
        ],
        "answer": 1,
        "explanation": "Negative elements break window monotonicity; use Prefix Sum + Hash Map to achieve O(N) with negatives."
      }
    },
    {
      "id": "dsa-08",
      "unit": "Arrays & Windows",
      "title": "Prefix Sums, Difference Arrays & 2D Grids",
      "duration": "11 min",
      "intro": "Answer O(1) range sum queries and apply O(1) batch range updates with difference arrays.",
      "sections": [
        {
          "heading": "Difference Array for Batch Interval Updates",
          "body": "To add +val to [l, r] across Q updates before reading final array values: do diff[l] += val and diff[r + 1] -= val, then run one prefix sum at the end—O(Q + N) instead of O(Q * N).",
          "codeTitle": "diff_array.py",
          "codeLang": "python",
          "code": "def apply_range_adds(n: int, ops: list[tuple[int, int, int]]) -> list[int]:\n    diff = [0] * (n + 1)\n    for l, r, val in ops:\n        diff[l] += val\n        diff[r + 1] -= val\n    for i in range(1, n):\n        diff[i] += diff[i - 1]\n    return diff[:n]"
        },
        {
          "heading": "2D Inclusion-Exclusion Prefix Sums",
          "body": "Submatrix sum (r1,c1)..(r2,c2) = P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1].",
          "note": "Prefix arrays of length N + 1 with P[0] = 0 eliminate index-zero boundary checks."
        }
      ],
      "quiz": {
        "question": "What time complexity does a Difference Array achieve for Q range-increment updates followed by one final read?",
        "options": [
          "O(Q * N)",
          "O(Q + N)",
          "O(N^2)"
        ],
        "answer": 1,
        "explanation": "Each update touches 2 endpoints in O(1) and a single O(N) prefix pass reconstructs the array."
      }
    },
    {
      "id": "dsa-09",
      "unit": "Arrays & Windows",
      "title": "Intervals, Merging & Sweep Line",
      "duration": "12 min",
      "intro": "Merge overlapping bookings, insert intervals, and count peak concurrent meetings with sweep line.",
      "sections": [
        {
          "heading": "Sort by Start Time vs Event Sweep",
          "body": "Sorting intervals by start lets you merge overlaps greedily in one scan. For peak concurrent count (Meeting Rooms II), split each [start, end) into (+1, -1) events or track end-times in a min-heap.",
          "codeTitle": "merge_intervals.py",
          "codeLang": "python",
          "code": "def merge(intervals: list[list[int]]) -> list[list[int]]:\n    intervals.sort()\n    out = [intervals[0]]\n    for s, e in intervals[1:]:\n        if s <= out[-1][1]:\n            out[-1][1] = max(out[-1][1], e)\n        else:\n            out.append([s, e])\n    return out"
        },
        {
          "heading": "Tie-Breaking in Sweep Line Events",
          "body": "If one meeting ends at t=10 and another starts at t=10, process (-1 end) BEFORE (+1 start) so they don't count as overlapping!",
          "note": "Sorting intervals is O(N log N); the greedy merge pass itself is O(N)."
        }
      ],
      "quiz": {
        "question": "In Sweep Line for non-overlapping [start, end) intervals, which event sorts first at equal timestamp t?",
        "options": [
          "Start (+1) before End (-1)",
          "End (-1) before Start (+1)",
          "Order doesn't matter"
        ],
        "answer": 1,
        "explanation": "Ending the finished interval first frees the room before a new interval starting at t acquires it."
      }
    },
    {
      "id": "dsa-10",
      "unit": "Arrays & Windows",
      "title": "Sorting Algorithms: MergeSort, QuickSort & Counting",
      "duration": "12 min",
      "intro": "Understand stability, Divide & Conquer merge sort, QuickSelect O(N) kth-element, and Radix/Counting sort.",
      "sections": [
        {
          "heading": "Stability & Counting Sort",
          "body": "MergeSort and Timsort (Python's built-in) are stable O(N log N)—preserving relative order of equal keys. When values lie in a small integer range [0..K], Counting Sort runs in linear O(N + K).",
          "note": "QuickSelect finds the Kth largest element in O(N) average time using randomized pivots."
        }
      ],
      "quiz": {
        "question": "What does it mean for a sorting algorithm to be 'stable'?",
        "options": [
          "It never runs out of RAM",
          "Elements with equal sort keys retain their original relative order",
          "It runs in O(1)"
        ],
        "answer": 1,
        "explanation": "Stability matters when sorting records sequentially by multiple keys (e.g. sort by name, then by priority)."
      }
    },
    {
      "id": "dsa-11",
      "unit": "Arrays & Windows",
      "title": "Binary Search Variants & Answer Space",
      "duration": "12 min",
      "intro": "Master exact bounds, rotated sorted arrays, peak finding, and monotonic search-space optimization.",
      "sections": [
        {
          "heading": "Unified Lower-Bound Invariant",
          "body": "Write 'while lo < hi:' with 'hi = mid' when mid is feasible and 'lo = mid + 1' otherwise—it terminates cleanly at lo == hi with zero off-by-one infinite loops!",
          "codeTitle": "rotated_search.py",
          "codeLang": "python",
          "code": "def search_rotated(nums: list[int], target: int) -> int:\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target:\n            return mid\n        if nums[lo] <= nums[mid]:  # Left half sorted\n            if nums[lo] <= target < nums[mid]: hi = mid - 1\n            else: lo = mid + 1\n        else:                      # Right half sorted\n            if nums[mid] < target <= nums[hi]: lo = mid + 1\n            else: hi = mid - 1\n    return -1",
          "diagram": {
            "title": "Floyd's Fast/Slow Tortoise & Hare Cycle Detection",
            "kind": "Linked List Graph",
            "type": "graph",
            "width": 680,
            "height": 195,
            "nodeRadius": 21,
            "nodes": [
              {
                "id": "N1",
                "x": 90,
                "y": 105,
                "label": "1"
              },
              {
                "id": "N2",
                "x": 220,
                "y": 105,
                "label": "2",
                "highlight": true,
                "sub": "Entry"
              },
              {
                "id": "N3",
                "x": 370,
                "y": 55,
                "label": "3"
              },
              {
                "id": "N4",
                "x": 520,
                "y": 105,
                "label": "4",
                "highlight": true,
                "sub": "Meet"
              },
              {
                "id": "N5",
                "x": 370,
                "y": 155,
                "label": "5"
              }
            ],
            "edges": [
              {
                "from": "N1",
                "to": "N2",
                "directed": true
              },
              {
                "from": "N2",
                "to": "N3",
                "directed": true,
                "highlight": true
              },
              {
                "from": "N3",
                "to": "N4",
                "directed": true,
                "highlight": true
              },
              {
                "from": "N4",
                "to": "N5",
                "directed": true,
                "highlight": true
              },
              {
                "from": "N5",
                "to": "N2",
                "directed": true,
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Overflow-Safe Midpoint",
          "body": "In C++/Java, compute 'lo + (hi - lo) / 2' so adding two large 32-bit ints never overflows.",
          "note": "Whenever a problem asks 'minimize the maximum' or 'maximize the minimum', check Binary Search on Answer!"
        }
      ],
      "quiz": {
        "question": "Why compute mid = lo + (hi - lo) // 2 in fixed-width integer languages?",
        "options": [
          "Faster multiplication",
          "Prevents signed integer overflow when lo + hi exceeds INT_MAX",
          "Sorts the array"
        ],
        "answer": 1,
        "explanation": "Subtracting first keeps intermediate values bounded within array length."
      }
    },
    {
      "id": "dsa-12",
      "unit": "Linear Structures",
      "title": "Linked Lists: Reversal, Merge & Dummy Nodes",
      "duration": "11 min",
      "intro": "Manipulate singly and doubly linked pointers cleanly without null crashes.",
      "sections": [
        {
          "heading": "Dummy Sentinel Nodes",
          "body": "Prepending a temporary dummy = ListNode(0) before building or filtering a list lets every node—even the first—have a valid prev pointer, eliminating special head-null branches.",
          "codeTitle": "merge_lists.py",
          "codeLang": "python",
          "code": "def merge_two(l1, l2):\n    dummy = tail = ListNode(0)\n    while l1 and l2:\n        if l1.val <= l2.val:\n            tail.next, l1 = l1, l1.next\n        else:\n            tail.next, l2 = l2, l2.next\n        tail = tail.next\n    tail.next = l1 or l2\n    return dummy.next"
        },
        {
          "heading": "Reverse K-Group Technique",
          "body": "Save group_next before reversing [head..kth], connect prev_group.next to kth, and advance prev_group.",
          "note": "Draw 3 pointers (prev, curr, nxt) on paper whenever reversing segments in-place."
        }
      ],
      "quiz": {
        "question": "Why use a dummy sentinel node when merging or deleting nodes from a linked list?",
        "options": [
          "It halves memory usage",
          "It avoids special-casing an empty or modified head pointer",
          "It converts a list into an array"
        ],
        "answer": 1,
        "explanation": "Every real node sits cleanly after dummy, so tail.next = ... works uniformly."
      }
    },
    {
      "id": "dsa-13",
      "unit": "Linear Structures",
      "title": "Fast & Slow Pointers (Cycle Entry & Middle)",
      "duration": "10 min",
      "intro": "Find list midpoints, detect cycles, locate cycle entry nodes, and solve Find Duplicate Number in O(1) space.",
      "sections": [
        {
          "heading": "Floyd's Cycle Entry Proof",
          "body": "Once slow (+1) and fast (+2) collide inside a cycle, resetting one pointer to head and stepping both +1 makes them meet at the exact cycle start!",
          "codeTitle": "cycle_start.py",
          "codeLang": "python",
          "code": "def detect_cycle(head):\n    slow = fast = head\n    while fast and fast.next:\n        slow, fast = slow.next, fast.next.next\n        if slow is fast:\n            p = head\n            while p is not slow:\n                p, slow = p.next, slow.next\n            return p\n    return None"
        },
        {
          "heading": "Middle Node Tie-Breaking",
          "body": "Stopping when 'fast and fast.next' lands slow on the second middle for even lengths; using 'fast.next and fast.next.next' stops on the first middle (ideal before splitting for MergeSort!).",
          "note": "Array index-chasing problems like Find the Duplicate Number map identically onto Floyd's cycle detection!"
        }
      ],
      "quiz": {
        "question": "After slow and fast meet inside a linked-list cycle, how do you locate the cycle entry node?",
        "options": [
          "Return fast immediately",
          "Start a pointer at head and advance both head-pointer and slow by +1 until they collide",
          "Reverse the list"
        ],
        "answer": 1,
        "explanation": "Distance from head to cycle entry equals remaining distance around the cycle from the collision point (mod cycle length)."
      }
    },
    {
      "id": "dsa-14",
      "unit": "Linear Structures",
      "title": "Stacks, Expression Parsing & MinStack",
      "duration": "11 min",
      "intro": "Track O(1) running minimums, validate brackets, and evaluate Reverse Polish Notation.",
      "sections": [
        {
          "heading": "O(1) MinStack Pair Design",
          "body": "Push (value, current_min) pairs onto the stack so pop() and getMin() both execute in strict O(1) without extra scans.",
          "codeTitle": "min_stack.py",
          "codeLang": "python",
          "code": "class MinStack:\n    def __init__(self):\n        self.st: list[tuple[int, int]] = []\n    def push(self, val: int) -> None:\n        m = val if not self.st else min(val, self.st[-1][1])\n        self.st.append((val, m))\n    def pop(self) -> int: return self.st.pop()[0]\n    def get_min(self) -> int: return self.st[-1][1]"
        },
        {
          "heading": "Shunting-Yard / Calculator Parsing",
          "body": "Track current number, running total, and sign stack when evaluating nested parentheses in basic calculators.",
          "note": "Always check 'if stack:' before calling stack[-1] or stack.pop()."
        }
      ],
      "quiz": {
        "question": "How does MinStack support get_min() in O(1) time even after pop()?",
        "options": [
          "Re-scans the stack on pop",
          "Stores the prefix minimum alongside each pushed element (or in an auxiliary min stack)",
          "Sorts the stack"
        ],
        "answer": 1,
        "explanation": "Saving the running minimum per stack height keeps history intact across pops."
      }
    },
    {
      "id": "dsa-15",
      "unit": "Linear Structures",
      "title": "Monotonic Stack & Monotonic Queue",
      "duration": "12 min",
      "intro": "Solve Next Greater Element, Daily Temperatures, Largest Rectangle in Histogram, and Sliding Window Maximum.",
      "sections": [
        {
          "heading": "Sliding Window Maximum in O(N)",
          "body": "Maintain a monotonic decreasing deque of indices: pop smaller values from the back (they can never be window max while the newer larger item exists) and evict expired indices <= i - k from the front.",
          "codeTitle": "sliding_max.py",
          "codeLang": "python",
          "code": "from collections import deque\n\ndef max_sliding_window(nums: list[int], k: int) -> list[int]:\n    dq: deque[int] = deque()\n    out = []\n    for i, x in enumerate(nums):\n        if dq and dq[0] <= i - k:\n            dq.popleft()\n        while dq and nums[dq[-1]] <= x:\n            dq.pop()\n        dq.append(i)\n        if i >= k - 1:\n            out.append(nums[dq[0]])\n    return out"
        },
        {
          "heading": "Histogram Area Trick",
          "body": "Append a sentinel 0 height at the end of a monotonic increasing stack pass so every remaining bar pops and computes its full rectangle width automatically.",
          "note": "Store indices—not values—on monotonic stacks/deques so both value and distance/window expiry are available."
        }
      ],
      "quiz": {
        "question": "Why store indices instead of raw values inside a Sliding Window Maximum deque?",
        "options": [
          "Indices are smaller integers",
          "You need each element's index to know when it falls outside the [i - k + 1, i] window",
          "Deque forbids negative values"
        ],
        "answer": 1,
        "explanation": "Index comparison (dq[0] <= i - k) detects window expiration in O(1)."
      }
    },
    {
      "id": "dsa-16",
      "unit": "Linear Structures",
      "title": "Hash Maps, Sets, Rolling Hash & LRU/LFU",
      "duration": "13 min",
      "intro": "Design O(1) caches, Rabin-Karp substring rolling hashes, and collision-resistant hashing.",
      "sections": [
        {
          "heading": "Rabin-Karp Rolling Hash",
          "body": "Slide a polynomial hash window across text in O(1) per character to detect pattern matches or longest duplicate substrings.",
          "note": "Combine a Hash Map + frequency buckets (DLL per frequency) to implement even an O(1) LFU Cache!"
        }
      ],
      "quiz": {
        "question": "Why should rolling hash matches verify characters on a hash hit?",
        "options": [
          "Two different strings can occasionally collide to the same hash modulo P",
          "Strings cannot be compared directly",
          "Hashing reverses string order"
        ],
        "answer": 0,
        "explanation": "Checking equality on hash hits prevents false positives from modular hash collisions."
      }
    },
    {
      "id": "dsa-17",
      "unit": "Trees & Heaps",
      "title": "Binary Trees: DFS & BFS Traversals",
      "duration": "12 min",
      "intro": "Master Preorder, Inorder, Postorder (recursive & iterative) and Level-Order BFS.",
      "sections": [
        {
          "heading": "Post-Order Bottom-Up Aggregation",
          "body": "Most structural tree metrics (height, diameter, balanced check, max path sum) compute left and right subtree results first in post-order, then combine at the parent.",
          "codeTitle": "diameter.py",
          "codeLang": "python",
          "code": "def tree_diameter(root) -> int:\n    best = 0\n    def depth(node) -> int:\n        nonlocal best\n        if not node: return 0\n        l, r = depth(node.left), depth(node.right)\n        best = max(best, l + r)\n        return 1 + max(l, r)\n    depth(root)\n    return best"
        },
        {
          "heading": "Level-Order Snapshot",
          "body": "In BFS, read 'level_len = len(queue)' at the start of each outer loop iteration to process one depth level cleanly at a time.",
          "note": "Diameter returns l + r to global best while returning 1 + max(l, r) upward to its parent!"
        }
      ],
      "quiz": {
        "question": "During Diameter of Binary Tree DFS, what value does the recursion return to the parent node?",
        "options": [
          "l + r",
          "1 + max(l, r) (single longest downward path height)",
          "Total nodes"
        ],
        "answer": 1,
        "explanation": "A parent can only extend ONE branch downward through a child, so it receives height 1 + max(l, r)."
      }
    },
    {
      "id": "dsa-18",
      "unit": "Trees & Heaps",
      "title": "Tree Construction, LCA & Serialization",
      "duration": "12 min",
      "intro": "Rebuild trees from Preorder+Inorder, find Lowest Common Ancestor, and serialize/deserialize trees.",
      "sections": [
        {
          "heading": "Lowest Common Ancestor (LCA)",
          "body": "If root matches p or q (or None), return root. Recurse left and right: if BOTH sides return non-null, current root is the split point (LCA); otherwise propagate the non-null side.",
          "codeTitle": "lca.py",
          "codeLang": "python",
          "code": "def lca(root, p, q):\n    if not root or root is p or root is q:\n        return root\n    left = lca(root.left, p, q)\n    right = lca(root.right, p, q)\n    return root if (left and right) else (left or right)"
        },
        {
          "heading": "Preorder + Inorder Indexing",
          "body": "Precompute a hash map of inorder value -> index so rebuilding a tree runs in O(N) instead of O(N^2) linear scans.",
          "note": "Preorder with explicit '#' null markers uniquely serializes any binary tree."
        }
      ],
      "quiz": {
        "question": "In LCA recursion, what does it mean when BOTH left and right calls return non-null?",
        "options": [
          "The tree is invalid",
          "p and q sit in opposite subtrees of the current node, making current node their LCA",
          "p equals q"
        ],
        "answer": 1,
        "explanation": "The deepest node where p and q diverge into left and right subtrees is the Lowest Common Ancestor."
      }
    },
    {
      "id": "dsa-19",
      "unit": "Trees & Heaps",
      "title": "Binary Search Trees (BST) & Balanced Trees",
      "duration": "12 min",
      "intro": "Validate BSTs with tight [lo, hi] bounds, find Kth smallest, and understand AVL / Red-Black balancing.",
      "sections": [
        {
          "heading": "Validating BSTs Correctly",
          "body": "Checking only left.val < node.val < right.val misses violations deeper down (like a right-grandchild of the left child exceeding root)! Always pass tightening (lo, hi) bounds downward.",
          "codeTitle": "valid_bst.py",
          "codeLang": "python",
          "code": "def is_valid_bst(node, lo=float(\"-inf\"), hi=float(\"inf\")) -> bool:\n    if not node:\n        return True\n    if not (lo < node.val < hi):\n        return False\n    return is_valid_bst(node.left, lo, node.val) and is_valid_bst(node.right, node.val, hi)",
          "diagram": {
            "title": "Binary Search Tree (Left < Root < Right)",
            "kind": "Tree Graph",
            "type": "graph",
            "width": 680,
            "height": 245,
            "nodeRadius": 21,
            "nodes": [
              {
                "id": "8",
                "x": 340,
                "y": 42,
                "label": "8",
                "highlight": true
              },
              {
                "id": "3",
                "x": 190,
                "y": 118,
                "label": "3"
              },
              {
                "id": "10",
                "x": 490,
                "y": 118,
                "label": "10",
                "highlight": true
              },
              {
                "id": "1",
                "x": 110,
                "y": 196,
                "label": "1"
              },
              {
                "id": "6",
                "x": 265,
                "y": 196,
                "label": "6"
              },
              {
                "id": "14",
                "x": 565,
                "y": 196,
                "label": "14",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "8",
                "to": "3",
                "directed": true
              },
              {
                "from": "8",
                "to": "10",
                "directed": true,
                "highlight": true
              },
              {
                "from": "3",
                "to": "1",
                "directed": true
              },
              {
                "from": "3",
                "to": "6",
                "directed": true
              },
              {
                "from": "10",
                "to": "14",
                "directed": true,
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Self-Balancing Guarantees",
          "body": "Skewed BSTs degrade to O(N). AVL and Red-Black trees enforce O(log N) height via local rotations.",
          "note": "Inorder traversal visits BST elements in sorted order—stop early at K for O(H + K) Kth-smallest!"
        }
      ],
      "quiz": {
        "question": "Why is checking only 'node.left.val < node.val < node.right.val' insufficient to validate a BST?",
        "options": [
          "It misses deeper descendants violating ancestor bounds",
          "It fails on leaf nodes",
          "BSTs allow duplicates everywhere"
        ],
        "answer": 0,
        "explanation": "Every node in the entire left subtree must be smaller than the root, requiring propagated min/max bounds."
      }
    },
    {
      "id": "dsa-20",
      "unit": "Trees & Heaps",
      "title": "Tries (Prefix Trees) & Wildcard Search",
      "duration": "11 min",
      "intro": "Implement fast autocomplete, prefix counting, and word dictionaries with Tries.",
      "sections": [
        {
          "heading": "O(L) Prefix Operations",
          "body": "A Trie stores characters along tree edges so insert, exact search, and startsWith run in O(L) where L is word length—independent of dictionary size!",
          "codeTitle": "trie.py",
          "codeLang": "python",
          "code": "class TrieNode:\n    def __init__(self):\n        self.children: dict[str, TrieNode] = {}\n        self.end = False\n\nclass Trie:\n    def __init__(self):\n        self.root = TrieNode()\n    def insert(self, word: str) -> None:\n        cur = self.root\n        for ch in word:\n            cur = cur.children.setdefault(ch, TrieNode())\n        cur.end = True"
        },
        {
          "heading": "Memory Optimization",
          "body": "For massive static dictionaries, Radix Trees (compressed tries) merge single-child chains into whole edge strings.",
          "note": "Remove dead leaf nodes when pruning words in Word Search II to keep DFS super fast!"
        }
      ],
      "quiz": {
        "question": "What is the lookup time complexity of startsWith(prefix) in a Trie for a prefix of length L?",
        "options": [
          "O(N * L) over N words",
          "O(L)",
          "O(log N)"
        ],
        "answer": 1,
        "explanation": "Trie traversal steps once per character in the prefix regardless of how many words are stored."
      }
    },
    {
      "id": "dsa-21",
      "unit": "Trees & Heaps",
      "title": "Heaps, Priority Queues & Two-Heap Median",
      "duration": "13 min",
      "intro": "Implement array-backed binary heaps, K-way merge, and streaming running medians with two heaps.",
      "sections": [
        {
          "heading": "Streaming Median With Max-Heap + Min-Heap",
          "body": "Keep the smaller half in a Max-Heap (negated values in Python heapq) and larger half in a Min-Heap, balancing sizes within 1 so median is always at the heap tops in O(1)!",
          "codeTitle": "median_stream.py",
          "codeLang": "python",
          "code": "import heapq\n\nclass MedianFinder:\n    def __init__(self):\n        self.lo, self.hi = [], []  # lo is max-heap (negated), hi is min-heap\n    def add(self, num: int) -> None:\n        heapq.heappush(self.lo, -num)\n        heapq.heappush(self.hi, -heapq.heappop(self.lo))\n        if len(self.hi) > len(self.lo):\n            heapq.heappush(self.lo, -heapq.heappop(self.hi))\n    def median(self) -> float:\n        return float(-self.lo[0]) if len(self.lo) > len(self.hi) else (-self.lo[0] + self.hi[0]) / 2"
        },
        {
          "heading": "Linear O(N) Heapify",
          "body": "Building a heap bottom-up via heapq.heapify(arr) takes O(N) time—faster than N individual O(log N) pushes!",
          "note": "Push onto lo, move top to hi, then rebalance—this clean 3-line sequence guarantees ordering invariants without edge cases."
        }
      ],
      "quiz": {
        "question": "What is the time complexity of building a binary heap bottom-up from an existing array of N items?",
        "options": [
          "O(N^2)",
          "O(N log N)",
          "O(N)"
        ],
        "answer": 2,
        "explanation": "Bottom-up sift-down spends almost zero work on the bottom half of leaves, summing to linear O(N) work."
      }
    },
    {
      "id": "dsa-22",
      "unit": "Trees & Heaps",
      "title": "Segment Trees & Fenwick Trees (BIT)",
      "duration": "13 min",
      "intro": "Support O(log N) point/range updates alongside O(log N) range sum/min/max queries.",
      "sections": [
        {
          "heading": "Fenwick Tree (Binary Indexed Tree)",
          "body": "When you need dynamic prefix sums + point updates with minimal code (~10 lines!), a Fenwick Tree uses index & -index bit steps in O(log N) time and O(N) space.",
          "codeTitle": "fenwick.py",
          "codeLang": "python",
          "code": "class Fenwick:\n    def __init__(self, n: int):\n        self.tree = [0] * (n + 1)\n    def add(self, i: int, delta: int) -> None:\n        while i < len(self.tree):\n            self.tree[i] += delta\n            i += i & -i\n    def prefix(self, i: int) -> int:\n        s = 0\n        while i > 0:\n            s += self.tree[i]\n            i -= i & -i\n        return s",
          "diagram": {
            "title": "Max-Heap Array Representation (Parent >= Children)",
            "kind": "Heap Tree",
            "type": "graph",
            "width": 680,
            "height": 245,
            "nodeRadius": 22,
            "nodes": [
              {
                "id": "95",
                "x": 340,
                "y": 42,
                "label": "95",
                "sub": "idx 0",
                "highlight": true
              },
              {
                "id": "82",
                "x": 195,
                "y": 122,
                "label": "82",
                "sub": "idx 1"
              },
              {
                "id": "74",
                "x": 485,
                "y": 122,
                "label": "74",
                "sub": "idx 2"
              },
              {
                "id": "51",
                "x": 120,
                "y": 198,
                "label": "51",
                "sub": "idx 3"
              },
              {
                "id": "63",
                "x": 268,
                "y": 198,
                "label": "63",
                "sub": "idx 4"
              },
              {
                "id": "40",
                "x": 420,
                "y": 198,
                "label": "40",
                "sub": "idx 5"
              },
              {
                "id": "19",
                "x": 555,
                "y": 198,
                "label": "19",
                "sub": "idx 6"
              }
            ],
            "edges": [
              {
                "from": "95",
                "to": "82",
                "directed": false,
                "highlight": true
              },
              {
                "from": "95",
                "to": "74",
                "directed": false
              },
              {
                "from": "82",
                "to": "51",
                "directed": false
              },
              {
                "from": "82",
                "to": "63",
                "directed": false
              },
              {
                "from": "74",
                "to": "40",
                "directed": false
              },
              {
                "from": "74",
                "to": "19",
                "directed": false
              }
            ]
          }
        },
        {
          "heading": "Segment Tree for Non-Invertible Ops",
          "body": "Range Minimum/Maximum Queries cannot subtract prefixes, so use a Segment Tree (size 4*N) with lazy propagation for range updates.",
          "note": "Fenwick trees are 1-indexed—always add +1 to 0-based array indices before calling add() or prefix()."
        }
      ],
      "quiz": {
        "question": "When must you use a Segment Tree instead of a Fenwick Tree?",
        "options": [
          "For dynamic range sums",
          "For non-invertible range queries like Range Minimum/Maximum or lazy range assignments",
          "Only when N < 10"
        ],
        "answer": 1,
        "explanation": "Fenwick trees rely on inverse subtraction for arbitrary [l, r] queries; min/max lack inverses."
      }
    },
    {
      "id": "dsa-23",
      "unit": "Graphs",
      "title": "Graph Representations, BFS & Grids",
      "duration": "12 min",
      "intro": "Model graphs as Adjacency Lists, solve multi-source BFS (Rotting Oranges), and traverse 2D grids.",
      "sections": [
        {
          "heading": "Multi-Source BFS",
          "body": "When distances from ANY of multiple starting cells are needed simultaneously, enqueue ALL sources at distance 0 before starting the BFS loop!",
          "codeTitle": "grid_bfs.py",
          "codeLang": "python",
          "code": "from collections import deque\n\ndef grid_bfs(grid: list[list[int]], starts: list[tuple[int, int]]):\n    R, C = len(grid), len(grid[0])\n    q = deque(starts)\n    seen = set(starts)\n    while q:\n        r, c = q.popleft()\n        for dr, dc in ((1,0), (-1,0), (0,1), (0,-1)):\n            nr, nc = r + dr, c + dc\n            if 0 <= nr < R and 0 <= nc < C and (nr, nc) not in seen:\n                seen.add((nr, nc))\n                q.append((nr, nc))"
        },
        {
          "heading": "Mark Visited ON ENQUEUE, Not On Pop",
          "body": "If you wait until popping from the queue to mark visited, multiple neighbors enqueue the same cell exponentially—causing TLE/MLE!",
          "note": "Never build an N x N Adjacency Matrix when N = 10^5—use an Adjacency List of O(V + E) space."
        }
      ],
      "quiz": {
        "question": "When must BFS mark a node as visited to avoid duplicate queue insertions?",
        "options": [
          "After popping from the queue",
          "Immediately when pushing/enqueuing the neighbor",
          "At the end of BFS"
        ],
        "answer": 1,
        "explanation": "Marking upon enqueue prevents other frontier nodes in the same level from pushing duplicates."
      }
    },
    {
      "id": "dsa-24",
      "unit": "Graphs",
      "title": "DFS, Connected Components & Cycle Detection",
      "duration": "12 min",
      "intro": "Count islands, detect cycles in undirected vs directed graphs (3-color DFS), and check bipartiteness.",
      "sections": [
        {
          "heading": "Three-Color Cycle Detection in Directed Graphs",
          "body": "In directed graphs, hitting a previously visited node in another finished branch isn't a cycle! Track 3 states: 0=unvisited, 1=visiting (on active recursion stack), 2=done. A cycle exists iff you hit a state-1 node.",
          "codeTitle": "directed_cycle.py",
          "codeLang": "python",
          "code": "def has_cycle(n: int, adj: list[list[int]]) -> bool:\n    state = [0] * n  # 0=new, 1=active, 2=done\n    def dfs(u: int) -> bool:\n        state[u] = 1\n        for v in adj[u]:\n            if state[v] == 1 or (state[v] == 0 and dfs(v)):\n                return True\n        state[u] = 2\n        return False\n    return any(state[i] == 0 and dfs(i) for i in range(n))",
          "diagram": {
            "title": "BFS Level-Order Wavefront Expansion (Start: S)",
            "kind": "Graph Traversal",
            "type": "graph",
            "width": 680,
            "height": 225,
            "nodeRadius": 22,
            "nodes": [
              {
                "id": "S",
                "x": 100,
                "y": 112,
                "label": "S",
                "sub": "d = 0",
                "highlight": true
              },
              {
                "id": "A",
                "x": 265,
                "y": 55,
                "label": "A",
                "sub": "d = 1",
                "highlight": true
              },
              {
                "id": "B",
                "x": 265,
                "y": 170,
                "label": "B",
                "sub": "d = 1",
                "highlight": true
              },
              {
                "id": "C",
                "x": 445,
                "y": 55,
                "label": "C",
                "sub": "d = 2"
              },
              {
                "id": "D",
                "x": 445,
                "y": 170,
                "label": "D",
                "sub": "d = 2"
              },
              {
                "id": "T",
                "x": 590,
                "y": 112,
                "label": "T",
                "sub": "d = 3"
              }
            ],
            "edges": [
              {
                "from": "S",
                "to": "A",
                "directed": true,
                "highlight": true
              },
              {
                "from": "S",
                "to": "B",
                "directed": true,
                "highlight": true
              },
              {
                "from": "A",
                "to": "C",
                "directed": true
              },
              {
                "from": "A",
                "to": "D",
                "directed": true
              },
              {
                "from": "B",
                "to": "D",
                "directed": true
              },
              {
                "from": "C",
                "to": "T",
                "directed": true
              },
              {
                "from": "D",
                "to": "T",
                "directed": true
              }
            ]
          }
        },
        {
          "heading": "Bipartite Check via 2-Coloring",
          "body": "A graph is bipartite iff it contains no odd-length cycles—check via BFS/DFS 2-coloring.",
          "note": "In undirected graphs, ignore the immediate parent edge when checking for cycles."
        }
      ],
      "quiz": {
        "question": "Why does directed graph cycle detection require 3 states instead of a simple boolean visited set?",
        "options": [
          "Graphs have negative edges",
          "Reaching an already-finished node via another path (DAG diamond) is valid; only reaching an active ancestor on the current stack is a cycle",
          "Booleans use more memory"
        ],
        "answer": 1,
        "explanation": "Distinguishing active-path nodes (state 1) from completed nodes (state 2) handles DAG diamonds accurately."
      }
    },
    {
      "id": "dsa-25",
      "unit": "Graphs",
      "title": "Topological Sort (Kahn's BFS & DAGs)",
      "duration": "12 min",
      "intro": "Order build tasks and course prerequisites cleanly using in-degree queues and detect impossible cycles.",
      "sections": [
        {
          "heading": "Kahn's Algorithm",
          "body": "Compute each node's in-degree; push all 0-in-degree nodes into a queue; pop node u, append to order, decrement neighbors' in-degrees, and push any neighbor reaching 0. If output length < V, a cycle exists!",
          "codeTitle": "kahn_topo.py",
          "codeLang": "python",
          "code": "from collections import deque\n\ndef topo_order(n: int, edges: list[tuple[int, int]]) -> list[int]:\n    adj = [[] for _ in range(n)]\n    indeg = [0] * n\n    for u, v in edges:\n        adj[u].append(v); indeg[v] += 1\n    q = deque(i for i in range(n) if indeg[i] == 0)\n    order = []\n    while q:\n        u = q.popleft(); order.append(u)\n        for v in adj[u]:\n            indeg[v] -= 1\n            if indeg[v] == 0: q.append(v)\n    return order if len(order) == n else []"
        },
        {
          "heading": "Longest Path on a DAG",
          "body": "Once sorted topologically, DP over DAG edges computes shortest or longest paths in linear O(V + E) time—even with negative weights!",
          "note": "Swap the FIFO queue for a min-heap in Kahn's to get the lexicographically smallest topological ordering."
        }
      ],
      "quiz": {
        "question": "In Kahn's algorithm, how do you know the directed graph contained a cycle?",
        "options": [
          "Queue starts empty with E > 0",
          "len(order) < V after the queue empties",
          "Any node has out-degree 0"
        ],
        "answer": 1,
        "explanation": "Nodes trapped in a cycle never drop to in-degree 0, leaving fewer than V nodes in the result."
      }
    },
    {
      "id": "dsa-26",
      "unit": "Graphs",
      "title": "Union-Find (Disjoint Set Union)",
      "duration": "12 min",
      "intro": "Track dynamic connectivity and build Kruskal's MST in nearly O(1) amortized time per operation.",
      "sections": [
        {
          "heading": "Path Compression + Union by Rank/Size",
          "body": "Combining path compression in find() with union-by-size flattens trees so deeply that operations run in inverse-Ackermann O(alpha(N))—effectively constant time!",
          "codeTitle": "dsu.py",
          "codeLang": "python",
          "code": "class DSU:\n    def __init__(self, n: int):\n        self.parent = list(range(n))\n        self.size = [1] * n\n    def find(self, x: int) -> int:\n        while self.parent[x] != x:\n            self.parent[x] = self.parent[self.parent[x]]\n            x = self.parent[x]\n        return x\n    def union(self, a: int, b: int) -> bool:\n        ra, rb = self.find(a), self.find(b)\n        if ra == rb: return False\n        if self.size[ra] < self.size[rb]: ra, rb = rb, ra\n        self.parent[rb] = ra; self.size[ra] += self.size[rb]\n        return True",
          "diagram": {
            "title": "Kahn's Topological Order DAG (In-Degree Elimination)",
            "kind": "Dependency DAG",
            "type": "graph",
            "width": 680,
            "height": 215,
            "nodeRadius": 23,
            "nodes": [
              {
                "id": "P1",
                "x": 105,
                "y": 65,
                "label": "Math",
                "sub": "in=0",
                "highlight": true
              },
              {
                "id": "P2",
                "x": 105,
                "y": 160,
                "label": "Code",
                "sub": "in=0",
                "highlight": true
              },
              {
                "id": "ML",
                "x": 315,
                "y": 112,
                "label": "ML",
                "sub": "in=2"
              },
              {
                "id": "DL",
                "x": 480,
                "y": 65,
                "label": "LLM",
                "sub": "in=1"
              },
              {
                "id": "SYS",
                "x": 480,
                "y": 160,
                "label": "Sys",
                "sub": "in=1"
              },
              {
                "id": "PROD",
                "x": 615,
                "y": 112,
                "label": "Prod",
                "sub": "in=2"
              }
            ],
            "edges": [
              {
                "from": "P1",
                "to": "ML",
                "directed": true,
                "highlight": true
              },
              {
                "from": "P2",
                "to": "ML",
                "directed": true,
                "highlight": true
              },
              {
                "from": "ML",
                "to": "DL",
                "directed": true
              },
              {
                "from": "ML",
                "to": "SYS",
                "directed": true
              },
              {
                "from": "DL",
                "to": "PROD",
                "directed": true
              },
              {
                "from": "SYS",
                "to": "PROD",
                "directed": true
              }
            ]
          }
        },
        {
          "heading": "Kruskal's Minimum Spanning Tree",
          "body": "Sort edges by weight ascending and union endpoints if find(u) != find(v)—instant MST in O(E log E).",
          "note": "Iterative path-halving in find() avoids recursion depth limits on huge graphs."
        }
      ],
      "quiz": {
        "question": "What two optimizations make Disjoint Set Union run in near-constant O(alpha(N)) per call?",
        "options": [
          "Sorting + Binary Search",
          "Path compression during find() and Union by Rank/Size",
          "DFS + Memoization"
        ],
        "answer": 1,
        "explanation": "Attaching smaller trees under larger roots and flattening parent pointers keeps depth tiny."
      }
    },
    {
      "id": "dsa-27",
      "unit": "Graphs",
      "title": "Shortest Paths: Dijkstra, Bellman-Ford & 0-1 BFS",
      "duration": "13 min",
      "intro": "Pick 0-1 BFS, Dijkstra, Bellman-Ford, or Floyd-Warshall based on edge weights.",
      "sections": [
        {
          "heading": "0-1 BFS With a Deque",
          "body": "When edge weights are strictly 0 or 1, skip the O(log V) heap! Push 0-cost relaxations to the front of a deque (appendleft) and 1-cost relaxations to the back (append) for pure O(V + E) shortest paths!",
          "codeTitle": "zero_one_bfs.py",
          "codeLang": "python",
          "code": "from collections import deque\n\ndef bfs_01(n: int, adj: list[list[tuple[int, int]]], src: int) -> list[int]:\n    dist = [10**9] * n; dist[src] = 0\n    dq = deque([src])\n    while dq:\n        u = dq.popleft()\n        for v, w in adj[u]:\n            if dist[u] + w < dist[v]:\n                dist[v] = dist[u] + w\n                dq.appendleft(v) if w == 0 else dq.append(v)\n    return dist",
          "diagram": {
            "title": "Dijkstra Shortest Path Tree (Highlighted Route: A → B → D → T, Cost = 7)",
            "kind": "Weighted Graph",
            "type": "graph",
            "width": 680,
            "height": 230,
            "nodeRadius": 22,
            "nodes": [
              {
                "id": "A",
                "x": 95,
                "y": 115,
                "label": "A (0)",
                "highlight": true
              },
              {
                "id": "B",
                "x": 265,
                "y": 55,
                "label": "B (2)",
                "highlight": true
              },
              {
                "id": "C",
                "x": 265,
                "y": 175,
                "label": "C (5)"
              },
              {
                "id": "D",
                "x": 445,
                "y": 55,
                "label": "D (5)",
                "highlight": true
              },
              {
                "id": "E",
                "x": 445,
                "y": 175,
                "label": "E (8)"
              },
              {
                "id": "T",
                "x": 590,
                "y": 115,
                "label": "T (7)",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "A",
                "to": "B",
                "weight": "2",
                "directed": true,
                "highlight": true
              },
              {
                "from": "A",
                "to": "C",
                "weight": "5",
                "directed": true
              },
              {
                "from": "B",
                "to": "D",
                "weight": "3",
                "directed": true,
                "highlight": true
              },
              {
                "from": "B",
                "to": "C",
                "weight": "1",
                "directed": true
              },
              {
                "from": "C",
                "to": "E",
                "weight": "3",
                "directed": true
              },
              {
                "from": "D",
                "to": "T",
                "weight": "2",
                "directed": true,
                "highlight": true
              },
              {
                "from": "E",
                "to": "T",
                "weight": "4",
                "directed": true
              }
            ]
          }
        },
        {
          "heading": "Stale Entry Skip in Dijkstra",
          "body": "Always check 'if d > dist[u]: continue' after popping from Python's heapq since we push improved distances instead of decrease-key.",
          "note": "Use Bellman-Ford (V-1 edge passes) when negative edges or negative-cycle detection are needed."
        }
      ],
      "quiz": {
        "question": "Which algorithm finds shortest paths in O(V + E) when every edge weight is either 0 or 1?",
        "options": [
          "Floyd-Warshall",
          "0-1 BFS using a double-ended queue (deque)",
          "Bellman-Ford"
        ],
        "answer": 1,
        "explanation": "Pushing 0-weight neighbors to the front and 1-weight to the back keeps the deque sorted without a heap."
      }
    },
    {
      "id": "dsa-28",
      "unit": "Graphs",
      "title": "Bridges, Articulation Points & SCCs",
      "duration": "13 min",
      "intro": "Identify single-point-of-failure network links and strongly connected clusters using Tarjan's algorithm.",
      "sections": [
        {
          "heading": "Discovery Time vs Low-Link Value",
          "body": "Tarjan tracks disc[u] (DFS entry timestamp) and low[u] (earliest reachable ancestor via back-edges). An edge (u, v) is a critical bridge iff low[v] > disc[u]—meaning v's subtree has no back-edge reaching u or above!",
          "note": "Tarjan's SCC finds all Strongly Connected Components in a single O(V + E) DFS pass."
        }
      ],
      "quiz": {
        "question": "In Tarjan's bridge-finding algorithm on an undirected graph, when is tree edge (u, v) a bridge?",
        "options": [
          "When low[v] == 0",
          "When low[v] > disc[u]",
          "When disc[v] < disc[u]"
        ],
        "answer": 1,
        "explanation": "low[v] > disc[u] proves no back-edge exits v's subtree to reach u or any earlier ancestor."
      }
    },
    {
      "id": "dsa-29",
      "unit": "Recursion & DP",
      "title": "Greedy Strategies & Exchange Arguments",
      "duration": "11 min",
      "intro": "Know when greedy local optimality works (intervals, Huffman, Jump Game) and when it fails (Coin Change).",
      "sections": [
        {
          "heading": "Jump Game & Interval Scheduling",
          "body": "For maximum non-overlapping intervals, always pick the interval that ENDS earliest—leaving maximum remaining timeline room. Proof via exchange argument: swapping any later-ending choice with the earliest-ending choice never worsens future count.",
          "codeTitle": "jump_game.py",
          "codeLang": "python",
          "code": "def can_reach_end(nums: list[int]) -> bool:\n    farthest = 0\n    for i, step in enumerate(nums):\n        if i > farthest:\n            return False\n        farthest = max(farthest, i + step)\n    return True",
          "diagram": {
            "title": "Disjoint-Set Union-Find with Path Compression",
            "kind": "Forest Graph",
            "type": "graph",
            "width": 680,
            "height": 205,
            "nodeRadius": 22,
            "nodes": [
              {
                "id": "R",
                "x": 340,
                "y": 45,
                "label": "Root 0",
                "highlight": true
              },
              {
                "id": "A",
                "x": 170,
                "y": 145,
                "label": "Node 1",
                "highlight": true
              },
              {
                "id": "B",
                "x": 340,
                "y": 145,
                "label": "Node 2",
                "highlight": true
              },
              {
                "id": "C",
                "x": 510,
                "y": 145,
                "label": "Node 3",
                "highlight": true
              }
            ],
            "edges": [
              {
                "from": "A",
                "to": "R",
                "directed": true,
                "highlight": true
              },
              {
                "from": "B",
                "to": "R",
                "directed": true,
                "highlight": true
              },
              {
                "from": "C",
                "to": "R",
                "directed": true,
                "highlight": true
              }
            ]
          }
        },
        {
          "heading": "Always Test a Counterexample Before Assuming Greedy",
          "body": "Greedy coin selection fails for coins [1, 3, 4] making 6 (greedy picks 4+1+1 = 3 coins; optimal is 3+3 = 2 coins)—always check if DP is needed.",
          "note": "Two-pass left-then-right greedy handles bidirectional neighbor constraints like Candy cleanly."
        }
      ],
      "quiz": {
        "question": "When selecting the maximum number of non-overlapping intervals, how should you sort them?",
        "options": [
          "By start time descending",
          "By end time ascending",
          "By length descending"
        ],
        "answer": 1,
        "explanation": "Choosing the earliest-finishing interval leaves maximum remaining space for subsequent intervals."
      }
    },
    {
      "id": "dsa-30",
      "unit": "Recursion & DP",
      "title": "Backtracking, Pruning & Constraint Search",
      "duration": "13 min",
      "intro": "Solve Permutations, Combination Sum, N-Queens, and Word Search cleanly with pruning.",
      "sections": [
        {
          "heading": "Sorting + Duplicate Skipping in Combination Sum",
          "body": "Sort candidates first so you can break early when remaining < 0 AND skip duplicate branches cleanly with 'if i > start and nums[i] == nums[i-1]: continue'.",
          "codeTitle": "comb_sum2.py",
          "codeLang": "python",
          "code": "def comb_sum2(cands: list[int], target: int) -> list[list[int]]:\n    cands.sort()\n    res, path = [], []\n    def dfs(start: int, rem: int):\n        if rem == 0: res.append(path.copy()); return\n        for i in range(start, len(cands)):\n            if i > start and cands[i] == cands[i - 1]: continue\n            if cands[i] > rem: break\n            path.append(cands[i]); dfs(i + 1, rem - cands[i]); path.pop()\n    dfs(0, target)\n    return res"
        },
        {
          "heading": "O(1) Conflict Tracking in N-Queens",
          "body": "Track occupied cols, (r - c) main diagonals, and (r + c) anti-diagonals in 3 boolean arrays/sets for O(1) pruning.",
          "note": "Always mutate board[r][c] temporarily in-place during Word Search and restore it after recursion."
        }
      ],
      "quiz": {
        "question": "In Combination Sum II, why check 'i > start' before skipping 'cands[i] == cands[i - 1]'?",
        "options": [
          "To allow using duplicate array values across different depth levels while skipping identical choices at the SAME depth level",
          "To skip index 0",
          "To sort faster"
        ],
        "answer": 0,
        "explanation": "i == start is a deeper recursive level (so picking the next copy of a duplicate is allowed); i > start is the same level."
      }
    },
    {
      "id": "dsa-31",
      "unit": "Recursion & DP",
      "title": "1D Dynamic Programming (House Robber, LIS)",
      "duration": "13 min",
      "intro": "Formulate 1D state transitions, roll variables to O(1) space, and master O(N log N) LIS.",
      "sections": [
        {
          "heading": "House Robber & Patience Sorting LIS",
          "body": "Most 1D DP transitions depend only on the previous 1 or 2 states (compressing O(N) table to O(1) variables). For Longest Increasing Subsequence, maintain a tails array with bisect_left for O(N log N).",
          "codeTitle": "lis_nlogn.py",
          "codeLang": "python",
          "code": "import bisect\n\ndef lis_length(nums: list[int]) -> int:\n    tails: list[int] = []\n    for x in nums:\n        idx = bisect.bisect_left(tails, x)\n        if idx == len(tails): tails.append(x)\n        else: tails[idx] = x\n    return len(tails)",
          "table": {
            "headers": [
              "Approach",
              "Execution Order",
              "Stack Overflow Risk",
              "Space Optimization"
            ],
            "rows": [
              [
                "Top-Down Memoization",
                "Recursive on demand from goal state",
                "Yes at deep N (>10k)",
                "Needs hash/table for all states"
              ],
              [
                "Bottom-Up Tabulation",
                "Iterative loop from base cases",
                "None",
                "Easy rolling 1D array compression"
              ]
            ]
          }
        },
        {
          "heading": "Memoization vs Tabulation",
          "body": "Write top-down memoization first when state transitions are sparse or tricky; convert to bottom-up loops to avoid recursion overhead and roll memory.",
          "note": "Note that tails[] in O(N log N) LIS tracks minimal ending values—its length is exact even when contents aren't the actual subsequence!"
        }
      ],
      "quiz": {
        "question": "What is the optimal time complexity for computing the length of Longest Increasing Subsequence (LIS)?",
        "options": [
          "O(N^2)",
          "O(N log N)",
          "O(N^3)"
        ],
        "answer": 1,
        "explanation": "Binary-searching into the active tails array processes each element in O(log N)."
      }
    },
    {
      "id": "dsa-32",
      "unit": "Recursion & DP",
      "title": "2D Grid DP, LCS & Edit Distance",
      "duration": "13 min",
      "intro": "Solve Unique Paths, Longest Common Subsequence, and Levenshtein Edit Distance.",
      "sections": [
        {
          "heading": "String Alignment Recurrences",
          "body": "In Edit Distance between s1[:i] and s2[:j]: if s1[i-1] == s2[j-1], cost is dp[i-1][j-1]; otherwise 1 + min(insert dp[i][j-1], delete dp[i-1][j], replace dp[i-1][j-1]).",
          "codeTitle": "edit_distance.py",
          "codeLang": "python",
          "code": "def min_distance(a: str, b: str) -> int:\n    m, n = len(a), len(b)\n    dp = [[0] * (n + 1) for _ in range(m + 1)]\n    for i in range(m + 1): dp[i][0] = i\n    for j in range(n + 1): dp[0][j] = j\n    for i in range(1, m + 1):\n        for j in range(1, n + 1):\n            if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1]\n            else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])\n    return dp[m][n]"
        },
        {
          "heading": "Space Compression to Two Rows",
          "body": "Any 2D DP reading only row i-1 compresses cleanly from O(M * N) RAM to O(min(M, N)).",
          "note": "Don't forget base cases on row 0 and column 0 (empty string prefixes)!"
        }
      ],
      "quiz": {
        "question": "What does dp[i][j] represent in standard Edit Distance?",
        "options": [
          "Common characters at index i and j",
          "Minimum edits to transform prefix a[:i] into prefix b[:j]",
          "Length of longest palindrome"
        ],
        "answer": 1,
        "explanation": "Prefix indices 0..m and 0..n cleanly capture empty-string base cases."
      }
    },
    {
      "id": "dsa-33",
      "unit": "Recursion & DP",
      "title": "Knapsack Patterns: 0/1, Unbounded & Partition",
      "duration": "13 min",
      "intro": "Distinguish 0/1 Knapsack (backwards capacity loop) from Unbounded Knapsack (forwards loop).",
      "sections": [
        {
          "heading": "Loop Direction Encodes Reuse",
          "body": "Iterate capacity backwards (cap -> w) when each item can be taken at most once (Partition Equal Subset Sum). Iterate forwards (w -> cap) when unlimited copies of each item are allowed (Coin Change).",
          "note": "Check combinations vs permutations in Coin Change II: items in outer loop counts combinations (order-independent); amount in outer loop counts permutations!"
        }
      ],
      "quiz": {
        "question": "In Unbounded Knapsack / Coin Change, why iterate target capacity forwards from coin to amount?",
        "options": [
          "To forbid reusing coins",
          "So dp[x - coin] already reflects using the current coin multiple times",
          "Because Python forbids reverse ranges"
        ],
        "answer": 1,
        "explanation": "Forward iteration allows building upon updated smaller states from the same item pass."
      }
    },
    {
      "id": "dsa-34",
      "unit": "Recursion & DP",
      "title": "Interval DP, Tree DP & Bitmask DP",
      "duration": "14 min",
      "intro": "Tackle Burst Balloons, House Robber III, and bitmask TSP state transitions.",
      "sections": [
        {
          "heading": "Interval DP Ordering by Length",
          "body": "When subproblems span intervals [l..r] (Burst Balloons, Matrix Chain), loop by increasing interval length len = 1..N and split across intermediate pivot k.",
          "codeTitle": "tree_rob3.py",
          "codeLang": "python",
          "code": "def rob_tree(root) -> int:\n    def dfs(node) -> tuple[int, int]:  # returns (take_node, skip_node)\n        if not node: return (0, 0)\n        lt, ls = dfs(node.left)\n        rt, rs = dfs(node.right)\n        return (node.val + ls + rs, max(lt, ls) + max(rt, rs))\n    return max(dfs(root))"
        },
        {
          "heading": "Returning Tuples in Tree DP",
          "body": "Returning (take, skip) pairs avoids repeating subtree calls or maintaining external dictionaries.",
          "note": "In Burst Balloons, think about which balloon bursts LAST in [l..r] so subproblems stay independent!"
        }
      ],
      "quiz": {
        "question": "Why do Interval DP tables iterate by increasing interval length (r - l) instead of naive r, l?",
        "options": [
          "So shorter sub-intervals [l..k] and [k..r] are already computed before evaluating [l..r]",
          "To save half the array",
          "To avoid integers"
        ],
        "answer": 0,
        "explanation": "Interval recurrences depend on strictly shorter sub-intervals."
      }
    },
    {
      "id": "dsa-35",
      "unit": "Advanced Algorithms",
      "title": "String Matching: KMP & Z-Algorithm",
      "duration": "13 min",
      "intro": "Search patterns in O(N + M) worst-case time without backtracking text pointers.",
      "sections": [
        {
          "heading": "KMP Longest Proper Prefix-Suffix (LPS)",
          "body": "When a mismatch occurs at pattern[j], KMP jumps j back to lps[j - 1] instead of restarting from 0—giving strict O(N + M) worst-case search.",
          "codeTitle": "kmp.py",
          "codeLang": "python",
          "code": "def build_lps(pat: str) -> list[int]:\n    lps = [0] * len(pat)\n    length = 0\n    for i in range(1, len(pat)):\n        while length > 0 and pat[i] != pat[length]:\n            length = lps[length - 1]\n        if pat[i] == pat[length]:\n            length += 1\n            lps[i] = length\n    return lps"
        },
        {
          "heading": "Z-Algorithm Simplicity",
          "body": "Concatenating pattern + '$' + text lets the Z-array find all pattern occurrences cleanly in ~15 lines.",
          "note": "Rabin-Karp works great for 2D/multi-pattern hashing; KMP gives guaranteed O(N+M) worst-case."
        }
      ],
      "quiz": {
        "question": "What does lps[i] store in the Knuth-Morris-Pratt (KMP) table?",
        "options": [
          "Character ASCII value",
          "Length of the longest proper prefix of pat[:i+1] that is also a suffix",
          "Index of first mismatch"
        ],
        "answer": 1,
        "explanation": "The LPS fallback avoids re-scanning matched prefix characters on mismatch."
      }
    },
    {
      "id": "dsa-36",
      "unit": "Advanced Algorithms",
      "title": "Problem-Solving Playbook & Pattern Recognition",
      "duration": "12 min",
      "intro": "Map any unseen algorithmic problem to the right pattern in under 60 seconds.",
      "sections": [
        {
          "heading": "Rapid Pattern Decision Matrix",
          "body": "Sorted array / monotonic feasibility -> Binary Search. Contiguous subarray / substring -> Two Pointers, Sliding Window, or Prefix+Hash. Next Greater / Histogram -> Monotonic Stack. Shortest unweighted path -> BFS. Weighted non-negative -> Dijkstra. Dependencies -> Kahn's Topo Sort. Dynamic connectivity -> DSU. Optimal choices/counts over states -> DP or Backtracking.",
          "points": [
            {
              "label": "Step 1: Constraints",
              "desc": "Read N bounds immediately to rule out invalid complexities."
            },
            {
              "label": "Step 2: Brute Force",
              "desc": "State the naive solution first, then spot repeated work or wasted scans."
            },
            {
              "label": "Step 3: Dry Run",
              "desc": "Trace empty, 1-element, duplicate, and negative edge cases before finalizing."
            }
          ]
        },
        {
          "heading": "Mastery Milestone",
          "body": "Consistent deliberate practice—identifying the invariant behind each pattern rather than memorizing code—prepares you for both MNC engineering interviews and production algorithm design.",
          "note": "Congratulations—you've completed all 36 modules of Data Structures & Algorithms!"
        }
      ],
      "quiz": {
        "question": "Which pattern is ideal when asked for 'Next Greater Element' or 'Largest Rectangle in Histogram'?",
        "options": [
          "Union-Find",
          "Monotonic Stack",
          "Floyd-Warshall"
        ],
        "answer": 1,
        "explanation": "Monotonic stacks resolve nearest smaller/greater boundaries in O(N) total time."
      }
    }
  ]
};
