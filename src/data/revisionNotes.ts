import type { DailySession, RevisionNote, SubjectName } from '../types';
import { DEFAULT_SYLLABUS_WEEKS } from './syllabus';

const BESPOKE_REVISION_NOTES: Record<string, Partial<RevisionNote>> = {
  'c-intro-compilation': {
    definitions: [
      { term: 'Translation Unit', definition: 'A C source file after preprocessing (#include, #define expansion, conditional compilation) passed to the compiler.' },
      { term: 'Undefined Behavior (UB)', definition: 'Program construct for which the C standard imposes no requirements (e.g., signed integer overflow, null dereference).' },
    ],
    formulas: [
      { label: 'Preprocessor Macro Safety', formula: '#define SQR(x) ((x) * (x))', note: 'Parenthesize both parameters and whole expression to prevent precedence bugs.' },
    ],
    shortcuts: [
      'Always expand #define macros literally as text before applying C operator precedence.',
      'Macro arguments with side effects like SQR(i++) expand twice—evaluate carefully!',
    ],
    importantConcepts: [
      'C compilation order: Preprocessing -> Compilation -> Assembly -> Linking.',
      'Header guards (#ifndef ... #define ... #endif) prevent duplicate definitions during preprocessing.',
    ],
    commonPatterns: [
      'Macro expansion traps such as #define MUL(a,b) a*b called as MUL(2+3, 4+5) => 2 + 3*4 + 5 = 19.',
      'Detecting compile-time vs link-time errors (missing prototype vs missing function body).',
    ],
    frequentlyConfused: [
      { pair: '#define vs typedef', distinction: '#define is a textual preprocessor substitution; typedef creates a true compiler-level type alias (important for pointers: typedef int* ptr; ptr a, b; makes both pointers).' },
    ],
    examples: [
      { prompt: '#define SQ(x) x*x; int y = SQ(2+1);', walkthrough: 'Expands literally to 2+1*2+1 = 2 + 2 + 1 = 5, not 9.' },
    ],
    lastMinuteNotes: [
      'Never assume macro evaluation happens once; check every occurrence of the parameter.',
    ],
  },
  'c-variables-datatypes': {
    definitions: [
      { term: 'Integer Promotion', definition: 'Types smaller than int (char, short) are automatically promoted to int (or unsigned int) before arithmetic operations.' },
      { term: 'Two’s Complement', definition: 'Standard signed integer encoding where MSB has weight -2^(n-1).' },
    ],
    formulas: [
      { label: 'Signed n-bit Range', formula: '[-2^(n-1), 2^(n-1) - 1]' },
      { label: 'Unsigned n-bit Range', formula: '[0, 2^n - 1]' },
      { label: 'Unsigned Wraparound', formula: 'value mod 2^n' },
    ],
    shortcuts: [
      'When comparing signed int (-1) with unsigned int (1U), signed int converts to unsigned (~4.29e9 on 32-bit), making -1 > 1U evaluate to true (1).',
    ],
    importantConcepts: [
      'Unsigned arithmetic is strictly modular and well-defined on overflow; signed overflow is UB.',
      'sizeof yields size_t (an unsigned type), so negative indices compared against sizeof become huge unsigned values.',
    ],
    commonPatterns: [
      'Infinite loops with unsigned char/int decrementing >= 0.',
      'char signedness differences when assigning values > 127.',
    ],
    frequentlyConfused: [
      { pair: 'Declaration vs Definition', distinction: 'extern int x; declares without allocating storage; int x; defines and allocates storage.' },
    ],
    examples: [
      { prompt: 'unsigned int a = 0; printf("%u", a - 1); (32-bit)', walkthrough: '0 - 1 wraps modulo 2^32 to 4294967295.' },
    ],
    lastMinuteNotes: [
      'Watch out for if (-1 < sizeof(int)) — sizeof is unsigned, so -1 promotes to SIZE_MAX and the condition is FALSE.',
    ],
  },
  'c-operators-precedence': {
    definitions: [
      { term: 'Precedence', definition: 'Determines which operator binds operands tighter when operators differ.' },
      { term: 'Associativity', definition: 'Determines grouping (L-to-R or R-to-L) among operators of equal precedence.' },
    ],
    formulas: [
      { label: 'Precedence Highlights (High -> Low)', formula: '() [] -> .  >  Unary(! ~ ++ -- * & sizeof)  >  * / %  >  + -  >  << >>  >  < <= > >=  >  == !=  >  &  >  ^  >  |  >  &&  >  ||  >  ?:  >  =  >  ,' },
    ],
    shortcuts: [
      'Notice bitwise & ^ | sit LOWER than == and !=! Always parenthesize (x & 1) == 0.',
      'Unary, ternary ?:, and assignment = are Right-to-Left associative; most binary operators are Left-to-Right.',
    ],
    importantConcepts: [
      'Precedence does NOT dictate evaluation order of subexpressions in f() + g().',
      'Only &&, ||, ?:, and comma , enforce left-to-right evaluation with a sequence point.',
    ],
    commonPatterns: [
      'Tracing *p++ vs (*p)++ vs *++p (all unary operators have equal precedence and associate Right-to-Left).',
      'a = b = c = 5 chaining via Right-to-Left assignment.',
    ],
    frequentlyConfused: [
      { pair: 'x & y == 0 vs (x & y) == 0', distinction: '== binds tighter than &, so x & y == 0 parses as x & (y == 0).' },
    ],
    examples: [
      { prompt: 'int x = 1, y = 2; int z = (x++, y++, x + y);', walkthrough: 'Comma evaluates left-to-right and yields the rightmost operand: x=2, y=3, z=5.' },
    ],
    lastMinuteNotes: [
      'Never modify a variable twice without an intervening sequence point (avoid i = i++ + ++i, which is UB).',
    ],
  },
  'c-storage-classes': {
    definitions: [
      { term: 'static (local)', definition: 'Preserves variable value across function calls; initialized once before program start (default 0).' },
      { term: 'static (global)', definition: 'Restricts file-scope variable or function to internal linkage (invisible to other translation units).' },
    ],
    formulas: [
      { label: 'Storage Summary', formula: 'auto/register -> stack (garbage default) | static/global -> data/BSS (0 default)' },
    ],
    shortcuts: [
      'In recursive functions, a static local variable acts like a shared private global across all activation frames.',
    ],
    importantConcepts: [
      'Initialization of static variables requires a compile-time constant expression.',
      'register variables cannot have their address taken with &.',
    ],
    commonPatterns: [
      'Recursive C functions using static int count = 0; where post-decrement occurs after recursive returns.',
    ],
    frequentlyConfused: [
      { pair: 'Scope vs Lifetime', distinction: 'A local static variable has block scope (only visible inside its function) but program lifetime (lives until exit).' },
    ],
    examples: [
      { prompt: 'int f() { static int x = 3; return x--; } called twice', walkthrough: 'First call returns 3 (x becomes 2); second call returns 2 (x becomes 1).' },
    ],
    lastMinuteNotes: [
      'Check whether static x is decremented BEFORE or AFTER recursive calls—unwinding executes pending post-call statements with the latest static value.',
    ],
  },
  'c-pointers-basics': {
    definitions: [
      { term: 'Pointer', definition: 'A variable holding the virtual memory address of an object or function of a specific type.' },
      { term: 'Dangling Pointer', definition: 'A pointer still holding the address of deallocated stack or freed heap memory.' },
    ],
    formulas: [
      { label: 'Pointer Addition', formula: 'addr(p + k) = addr(p) + k * sizeof(*p)' },
      { label: 'Pointer Difference', formula: 'p2 - p1 = (addr(p2) - addr(p1)) / sizeof(*p)' },
    ],
    shortcuts: [
      'Read C pointer declarations right-to-left: int * const p -> const pointer to int; const int * p -> pointer to const int.',
    ],
    importantConcepts: [
      'sizeof(void*) is constant (4 bytes on 32-bit, 8 bytes on 64-bit) regardless of pointed-to type.',
      'Dereferencing a void* directly is a compile error; cast it first.',
    ],
    commonPatterns: [
      'Double pointer **p swaps and 2D array pointer indexing *(*(a + i) + j).',
    ],
    frequentlyConfused: [
      { pair: 'int *p[5] vs int (*p)[5]', distinction: 'int *p[5] is an array of 5 int pointers; int (*p)[5] is a single pointer to an array of 5 ints.' },
    ],
    examples: [
      { prompt: 'int a[] = {10, 20, 30}; int *p = a; printf("%d", *++p);', walkthrough: '++p advances p to &a[1], then * dereferences 20.' },
    ],
    lastMinuteNotes: [
      'Verify whether ++ applies to the pointer (p++) or the pointed value ((*p)++).',
    ],
  },
  'c-multidim-arrays': {
    definitions: [
      { term: 'Row-Major Order', definition: 'Memory layout used by C where consecutive elements of the same row occupy contiguous addresses.' },
    ],
    formulas: [
      { label: '2D Row-Major Address (0-indexed A[R][C])', formula: 'Base + (i * C + j) * sizeof(T)' },
      { label: '2D Column-Major Address (0-indexed A[R][C])', formula: 'Base + (j * R + i) * sizeof(T)' },
    ],
    shortcuts: [
      'For A[i][j], remember &A[0][0] has type int*, A[0] has type int*, A has type int (*)[C], and &A has type int (*)[R][C].',
    ],
    importantConcepts: [
      'A + 1 jumps by 1 full row (C * sizeof(T) bytes); &A + 1 jumps by the entire 2D array.',
      '*(A + i) + j equals &A[i][j].',
    ],
    commonPatterns: [
      'Finding output of *(*(a + i) + j) or a[i][j] with shifted base pointers.',
    ],
    frequentlyConfused: [
      { pair: 'a + 1 vs *a + 1', distinction: 'For int a[3][4], a + 1 moves 4 ints (1 row), whereas *a + 1 moves 1 int (1 column).' },
    ],
    examples: [
      { prompt: 'int a[2][3] = {{1,2,3},{4,5,6}}; what is *(*a + 4)?', walkthrough: '*a is &a[0][0]; adding 4 elements lands on a[1][1] = 5.' },
    ],
    lastMinuteNotes: [
      'Always track pointer type before adding an integer offset.',
    ],
  },
  'ds-binary-tree-properties': {
    definitions: [
      { term: 'Full / Strict Binary Tree', definition: 'Every node has either 0 or 2 children.' },
      { term: 'Complete Binary Tree', definition: 'All levels except possibly the last are completely filled, and the last level is filled left-to-right.' },
    ],
    formulas: [
      { label: 'Strict Binary Tree Leaves', formula: 'L = I + 1  (Leaves = Internal nodes + 1)' },
      { label: 'Max Nodes at Height h (root=0)', formula: '2^(h+1) - 1' },
      { label: 'Min Height for n Nodes (root=0)', formula: 'floor(log2(n))' },
      { label: 'Distinct Unlabeled Binary Trees (Catalan)', formula: 'C_n = (1 / (n + 1)) * C(2n, n)' },
    ],
    shortcuts: [
      'In general k-ary tree where every internal node has k children: L = (k - 1)*I + 1.',
    ],
    importantConcepts: [
      'Height convention matters! Always verify whether a question defines single-node tree height as 0 or 1.',
    ],
    commonPatterns: [
      'Counting leaves given internal nodes of degree 1 and 2: L = n_2 + 1 (degree-1 nodes cancel out!).',
    ],
    frequentlyConfused: [
      { pair: 'Full vs Complete Binary Tree', distinction: 'Full means 0 or 2 children everywhere; Complete means heap-shaped left-packed levels.' },
    ],
    examples: [
      { prompt: 'A binary tree has 10 nodes of degree 2 and 7 of degree 1. How many leaves?', walkthrough: 'Leaves L = n_2 + 1 = 10 + 1 = 11.' },
    ],
    lastMinuteNotes: [
      'Number of null pointers in any n-node binary tree is always n + 1.',
    ],
  },
  'ds-avl-trees': {
    definitions: [
      { term: 'AVL Tree', definition: 'Self-balancing BST where for every node, |height(left) - height(right)| <= 1.' },
    ],
    formulas: [
      { label: 'Minimum Nodes for Height h (h=0 single node)', formula: 'N(0) = 1, N(1) = 2, N(h) = N(h-1) + N(h-2) + 1' },
      { label: 'Fibonacci Identity', formula: 'N(h) = F_{h+3} - 1' },
    ],
    shortcuts: [
      'First few N(h) values (height 0,1,2,3,4,5): 1, 2, 4, 7, 12, 20.',
    ],
    importantConcepts: [
      'Insertion needs at most 1 rotation (single or double) to rebalance; deletion may cascade O(log n) rotations up to the root.',
    ],
    commonPatterns: [
      'Finding max height of an AVL tree with n nodes by scanning N(h) <= n.',
    ],
    frequentlyConfused: [
      { pair: 'LR Rotation vs LL Rotation', distinction: 'LL takes 1 right rotation; LR takes left rotation on left child followed by right rotation on unbalanced node.' },
    ],
    examples: [
      { prompt: 'Max height of a 15-node AVL tree (root height=0)?', walkthrough: 'N(4)=12 <= 15 < N(5)=20, so max height is 4.' },
    ],
    lastMinuteNotes: [
      'Check if height of empty tree is defined as -1 or 0 in the question statement.',
    ],
  },
  'ds-buildheap-heapsort': {
    definitions: [
      { term: 'Binary Max-Heap', definition: 'Complete binary tree stored in an array where A[parent(i)] >= A[i].' },
    ],
    formulas: [
      { label: '0-Indexed Parent & Children', formula: 'parent = floor((i-1)/2), left = 2i+1, right = 2i+2' },
      { label: 'Build-Heap Complexity', formula: 'Theta(n)' },
      { label: 'HeapSort Time & Aux Space', formula: 'Theta(n log n) worst-case, O(1) space' },
    ],
    shortcuts: [
      'In a max-heap of n distinct elements, the minimum element MUST lie in one of the leaves (indices floor(n/2) .. n-1).',
    ],
    importantConcepts: [
      'HeapSort is in-place and worst-case O(n log n), but NOT stable.',
      'Deleting an arbitrary index takes O(log n), whereas searching for an arbitrary value takes O(n).',
    ],
    commonPatterns: [
      'Maximum number of comparisons to build a heap or find the kth largest element in a max-heap.',
    ],
    frequentlyConfused: [
      { pair: 'Top-down insertion vs Bottom-up heapify', distinction: 'Inserting n elements one-by-one takes O(n log n) worst-case; Floyd bottom-up heapify takes O(n).' },
    ],
    examples: [
      { prompt: 'Max comparisons to find minimum in a 15-element max-heap?', walkthrough: 'Leaves are 8 nodes; minimum among 8 leaves takes 8 - 1 = 7 comparisons.' },
    ],
    lastMinuteNotes: [
      'Second largest element in a max-heap is always one of the root’s children (at most 2 candidates).',
    ],
  },
  'alg-master-theorem': {
    definitions: [
      { term: 'Master Theorem', definition: 'Closed-form asymptotic solver for recurrences T(n) = a T(n/b) + f(n) with a >= 1, b > 1.' },
    ],
    formulas: [
      { label: 'Critical Exponent', formula: 'c_crit = log_b(a)' },
      { label: 'Case 1', formula: 'f(n) = O(n^(c_crit - eps)) => T(n) = Theta(n^c_crit)' },
      { label: 'Case 2 (Extended)', formula: 'f(n) = Theta(n^c_crit * log^k n), k >= 0 => T(n) = Theta(n^c_crit * log^(k+1) n)' },
      { label: 'Case 3', formula: 'f(n) = Omega(n^(c_crit + eps)) & a*f(n/b) <= c*f(n) => T(n) = Theta(f(n))' },
    ],
    shortcuts: [
      'Watch out for gaps: T(n) = 2T(n/2) + n / log n is NOT Case 1 (gap is not polynomial) and NOT Case 2 (k = -1). Recursion tree gives Theta(n log log n).',
    ],
    importantConcepts: [
      'Master Theorem applies only when subproblem sizes divide by a constant factor b > 1.',
    ],
    commonPatterns: [
      'Comparing T(n) = 2T(n/2) + n log n => Case 2 with k=1 => Theta(n log^2 n).',
      'Variable substitution for T(n) = 2T(sqrt(n)) + log n via m = log n.',
    ],
    frequentlyConfused: [
      { pair: 'T(n) = T(n-1) + n vs T(n) = 2T(n/2) + n', distinction: 'T(n-1)+n is Theta(n^2) (subtract-and-conquer, not Master Theorem!); 2T(n/2)+n is Theta(n log n).' },
    ],
    examples: [
      { prompt: 'Solve T(n) = 4T(n/2) + n^2 log n', walkthrough: 'n^(log2 4) = n^2. f(n) = n^2 log^1 n -> Case 2 (k=1) -> Theta(n^2 log^2 n).' },
    ],
    lastMinuteNotes: [
      'Always check the regularity condition in Case 3 if f(n) oscillates.',
    ],
  },
  'alg-dijkstra': {
    definitions: [
      { term: 'Relaxation', definition: 'Updating dist[v] = min(dist[v], dist[u] + w(u, v)) along edge (u, v).' },
    ],
    formulas: [
      { label: 'Binary Heap Complexity', formula: 'O((V + E) log V)' },
      { label: 'Fibonacci Heap Complexity', formula: 'O(E + V log V)' },
      { label: 'Adjacency Matrix (Dense)', formula: 'O(V^2)' },
    ],
    shortcuts: [
      'Adding a constant C to all edges does NOT preserve shortest paths because paths with more edges get penalized by extra C!',
    ],
    importantConcepts: [
      'Dijkstra fails on negative-weight edges even without negative cycles.',
      'For DAGs (even with negative edges), topological relaxation runs in O(V + E).',
    ],
    commonPatterns: [
      'Constructing a 3-vertex graph with a negative edge where Dijkstra returns a suboptimal path.',
    ],
    frequentlyConfused: [
      { pair: 'MST vs Shortest Path Tree', distinction: 'Prim’s minimizes edge weight w(u,v) from tree; Dijkstra minimizes total source distance d[u] + w(u,v).' },
    ],
    examples: [
      { prompt: 'Edges A->B (5), A->C (2), C->B (-4). What does Dijkstra output for B?', walkthrough: 'Dijkstra pops C (2), relaxes B to -2? Actually if A->B is 2, A->C is 5, C->B is -10, Dijkstra pops B(2) prematurely!' },
    ],
    lastMinuteNotes: [
      'Remember: multiplying all weights by positive c > 0 preserves shortest paths; adding +c does NOT.',
    ],
  },
  'em-eigen-basics': {
    definitions: [
      { term: 'Eigenvalue & Eigenvector', definition: 'Scalar lambda and non-zero vector v satisfying A v = lambda v.' },
    ],
    formulas: [
      { label: 'Sum of Eigenvalues', formula: 'sum(lambda_i) = Trace(A) = sum(a_ii)' },
      { label: 'Product of Eigenvalues', formula: 'prod(lambda_i) = det(A)' },
      { label: 'Eigenvalues of A^k & A^-1', formula: 'lambda^k  and  1/lambda' },
    ],
    shortcuts: [
      'If every row sum of A equals S, then S is automatically an eigenvalue with eigenvector [1, 1, ..., 1]^T!',
      'Rank-1 matrix u * v^T has eigenvalues {v^T u, 0, 0, ..., 0}.',
    ],
    importantConcepts: [
      'Eigenvalues of A and A^T are identical.',
      'A matrix is singular (non-invertible) iff 0 is an eigenvalue.',
    ],
    commonPatterns: [
      'Asking for sum/product of eigenvalues of A^3 + 2A + I without solving characteristic polynomial.',
    ],
    frequentlyConfused: [
      { pair: 'Algebraic vs Geometric Multiplicity', distinction: 'AM is root multiplicity in |A - lambda I| = 0; GM = n - rank(A - lambda I) <= AM.' },
    ],
    examples: [
      { prompt: 'Matrix [[2, 1], [1, 2]] row sum = 3, trace = 4.', walkthrough: 'Row sum gives lambda1 = 3; trace = 4 gives lambda2 = 4 - 3 = 1.' },
    ],
    lastMinuteNotes: [
      'Check Trace = sum and Det = product on every MCQ option first—often eliminates 3 choices in 10 seconds.',
    ],
  },
  'dl-ieee754': {
    definitions: [
      { term: 'IEEE 754 Single Precision (32-bit)', definition: '1-bit Sign (S), 8-bit Biased Exponent (E, bias=127), 23-bit Fraction/Mantissa (F).' },
    ],
    formulas: [
      { label: 'Normalized Value (1 <= E <= 254)', formula: '(-1)^S * (1.F)_2 * 2^(E - 127)' },
      { label: 'Subnormal Value (E = 0, F != 0)', formula: '(-1)^S * (0.F)_2 * 2^(-126)' },
    ],
    shortcuts: [
      'To encode E quickly: write 127 + actual_exponent in 8-bit binary (e.g., exp=3 -> 130 = 10000010).',
    ],
    importantConcepts: [
      'E = 255, F = 0 represents +-Infinity; E = 255, F != 0 represents NaN.',
      'E = 0, F = 0 represents +-0.',
    ],
    commonPatterns: [
      'Converting a 32-bit hex word (like 0xC1400000) to decimal.',
    ],
    frequentlyConfused: [
      { pair: 'Subnormal exponent', distinction: 'For E = 0 (subnormals), effective exponent is -126 (NOT -127) so spacing meets normalized numbers seamlessly.' },
    ],
    examples: [
      { prompt: 'Decode 0x41200000', walkthrough: 'S=0, E=10000010 (130), F=.010... -> +(1.25) * 2^(130-127) = 1.25 * 8 = 10.0.' },
    ],
    lastMinuteNotes: [
      'Always convert hex nibble-by-nibble to 4-bit binary before splitting 1 | 8 | 23 bits.',
    ],
  },
  'coa-direct-mapped': {
    definitions: [
      { term: 'Cache Block (Line)', definition: 'Smallest unit of transfer between main memory and cache.' },
    ],
    formulas: [
      { label: 'Physical Address Split', formula: 'Address Bits = Tag + Index + Block Offset' },
      { label: 'Block Offset Bits', formula: 'log2(Block Size in bytes)' },
      { label: 'Index Bits (k-way)', formula: 'log2(NumLines / k)' },
      { label: 'Total Cache SRAM Bits', formula: 'NumLines * (BlockBytes*8 + Tag + Valid + Dirty)' },
    ],
    shortcuts: [
      'In direct-mapped cache: Index + Offset = log2(Total Cache Data Size in bytes)! Tag = AddrBits - log2(CacheSize).',
    ],
    importantConcepts: [
      'Tag bits depend on physical (or virtual) address width minus (Index + Offset).',
      'Cache size usually refers ONLY to data capacity, excluding tag/valid/dirty metadata.',
    ],
    commonPatterns: [
      'Calculating total SRAM size in KB or bits including tag, valid, dirty, and LRU bits.',
    ],
    frequentlyConfused: [
      { pair: 'Cache Size vs Total Memory Bits', distinction: 'A "32 KB cache" has 32 KB of data payload; tag/metadata bits are added on top.' },
    ],
    examples: [
      { prompt: '32-bit address, 64 KB direct-mapped cache, 64B blocks.', walkthrough: 'Offset=6, Index+Offset=16 => Index=10 (1024 lines), Tag=32-16=16 bits.' },
    ],
    lastMinuteNotes: [
      'Check if memory is byte-addressable or word-addressable before computing Offset bits.',
    ],
  },
  'os-bankers-algorithm': {
    definitions: [
      { term: 'Safe State', definition: 'There exists at least one execution sequence <P_1, ..., P_n> where every process can obtain its remaining Need and finish.' },
    ],
    formulas: [
      { label: 'Need Matrix', formula: 'Need[i][j] = Max[i][j] - Allocation[i][j]' },
      { label: 'Min Resources for Guaranteed Deadlock Freedom', formula: 'R_min = sum_{i=1..k} (Max_i - 1) + 1' },
    ],
    shortcuts: [
      'If each of k processes needs at most m units of a single resource, max deadlock holding is k*(m-1), so k*(m-1)+1 guarantees progress.',
    ],
    importantConcepts: [
      'Safe => No Deadlock. Unsafe != Deadlock (unsafe merely means deadlock becomes possible under worst-case requests).',
    ],
    commonPatterns: [
      'Finding minimum resource units R so no deadlock can ever occur.',
      'Checking whether a new request leaves the system in a safe state.',
    ],
    frequentlyConfused: [
      { pair: 'Unsafe State vs Deadlocked State', distinction: 'Deadlock is a subset of unsafe states, not equal to unsafe states.' },
    ],
    examples: [
      { prompt: '3 processes each need max 4 tape drives. Min drives for deadlock freedom?', walkthrough: '3 * (4 - 1) + 1 = 10 drives.' },
    ],
    lastMinuteNotes: [
      'When testing a Banker request, temporarily subtract from Available and Need, add to Allocation, then run the safety algorithm.',
    ],
  },
  'os-tlb-eat': {
    definitions: [
      { term: 'Translation Lookaside Buffer (TLB)', definition: 'Small, fast associative hardware cache storing recent VPN -> PFN translations.' },
    ],
    formulas: [
      { label: 'Sequential TLB EMAT', formula: 'EMAT = h * (t + m) + (1 - h) * (t + (L + 1) * m)' },
      { label: 'Single-level Page Table (L=1)', formula: 'EMAT = h * (t + m) + (1 - h) * (t + 2m)' },
    ],
    shortcuts: [
      'For L-level paging on a TLB miss, memory is accessed L times for page-table walk + 1 time for the actual byte/word = (L + 1) memory accesses.',
    ],
    importantConcepts: [
      'On TLB hit, page table in RAM is bypassed completely (only 1 RAM access for data).',
    ],
    commonPatterns: [
      'Parallel TLB lookup vs sequential TLB lookup timing differences.',
    ],
    frequentlyConfused: [
      { pair: 'TLB Miss vs Page Fault', distinction: 'A TLB miss just walks the page table in RAM; a Page Fault occurs when the PTE valid bit is 0 (page on disk).' },
    ],
    examples: [
      { prompt: 'TLB hit=90%, TLB=10ns, RAM=100ns, 1-level paging.', walkthrough: '0.9*(10+100) + 0.1*(10+200) = 99 + 21 = 120 ns.' },
    ],
    lastMinuteNotes: [
      'Check if page-fault penalty is also included in the problem statement.',
    ],
  },
  'db-normal-forms': {
    definitions: [
      { term: 'BCNF', definition: 'For every non-trivial FD X -> Y, X is a superkey.' },
      { term: '3NF', definition: 'For every non-trivial FD X -> Y, either X is a superkey OR every attribute in Y - X is prime.' },
    ],
    formulas: [
      { label: 'Normal Form Hierarchy', formula: 'BCNF  subset  3NF  subset  2NF  subset  1NF' },
    ],
    shortcuts: [
      'Every 2-attribute relation is ALWAYS in BCNF!',
      'If a schema has only 1 candidate key and all attributes are singletons, 2NF violation occurs iff a proper subset of CK determines a non-prime attribute.',
    ],
    importantConcepts: [
      'Every relation has a lossless + dependency-preserving 3NF decomposition; BCNF always preserves lossless join but may lose dependency preservation.',
    ],
    commonPatterns: [
      'Given R(A,B,C,D) and FDs, find highest normal form satisfied.',
    ],
    frequentlyConfused: [
      { pair: 'Prime Attribute', distinction: 'An attribute is prime if it belongs to ANY candidate key (not just the primary key).' },
    ],
    examples: [
      { prompt: 'R(A,B,C) with AB->C and C->B. Highest NF?', walkthrough: 'CKs: AB and AC (all A,B,C prime!). C->B violates BCNF (C not SK), satisfies 3NF (B is prime).' },
    ],
    lastMinuteNotes: [
      'Find ALL candidate keys first before classifying 2NF/3NF/BCNF.',
    ],
  },
  'db-b-bplus-trees': {
    definitions: [
      { term: 'B+ Tree', definition: 'Balanced multi-way search tree storing data/record pointers only at leaf nodes, with leaves doubly linked.' },
    ],
    formulas: [
      { label: 'B+ Internal Node Order p', formula: 'p * P_block + (p - 1) * K <= BlockSize' },
      { label: 'B+ Leaf Node Order p_leaf', formula: 'p_leaf * (K + P_record) + P_block <= BlockSize' },
    ],
    shortcuts: [
      'Internal nodes hold at most p block pointers and p - 1 keys; minimum keys in non-root internal node = ceil(p/2) - 1.',
    ],
    importantConcepts: [
      'Search keys in B+ internal nodes are duplicated in leaves; B-tree keys appear once anywhere in the tree.',
    ],
    commonPatterns: [
      'Computing max order p and minimum number of keys at height h.',
    ],
    frequentlyConfused: [
      { pair: 'Order vs Min Keys', distinction: 'Verify whether "order p" means max block pointers (children) or max keys—most GATE textbooks define order p as max child pointers.' },
    ],
    examples: [
      { prompt: 'Block=512B, Key=10B, BlockPtr=6B. Max B+ internal order p?', walkthrough: '6p + 10(p-1) <= 512 => 16p <= 522 => p = 32.' },
    ],
    lastMinuteNotes: [
      'Keep record pointer (P_record) out of B+ internal node size equations!',
    ],
  },
  'cn-ipv4-cidr': {
    definitions: [
      { term: 'CIDR', definition: 'Classless Inter-Domain Routing representing prefixes as A.B.C.D/n.' },
    ],
    formulas: [
      { label: 'Total Addresses in /n Block', formula: '2^(32 - n)' },
      { label: 'Usable Host Addresses', formula: '2^(32 - n) - 2  (excluding network & broadcast)' },
    ],
    shortcuts: [
      'For supernetting k contiguous /n blocks into a single block, k must be a power of 2 AND the starting address must be divisible by the total supernet size.',
    ],
    importantConcepts: [
      'Routers use Longest Prefix Matching (LPM) when multiple routing entries match a destination IP.',
    ],
    commonPatterns: [
      'Splitting a block into subnets of unequal host requirements (VLSM) and checking alignment.',
    ],
    frequentlyConfused: [
      { pair: 'Supernet alignment', distinction: 'Two adjacent /24 blocks 192.168.1.0/24 and 192.168.2.0/24 CANNOT combine into a /23 because bit 23 differs (1 = 01, 2 = 10)!' },
    ],
    examples: [
      { prompt: 'Find broadcast address of 172.16.20.45/22.', walkthrough: '/22 mask leaves 10 host bits (2 bits in 3rd octet). Block covers 20..23 -> broadcast 172.16.23.255.' },
    ],
    lastMinuteNotes: [
      'Always convert only the interesting octet to binary—saves time and prevents silly arithmetic errors.',
    ],
  },
  'cn-stop-and-wait': {
    definitions: [
      { term: 'Propagation Ratio (a)', definition: 'Ratio of one-way propagation time to frame transmission time: a = T_p / T_t.' },
    ],
    formulas: [
      { label: 'Stop-and-Wait Efficiency', formula: 'eta = 1 / (1 + 2a)' },
      { label: 'Go-Back-N / SR Efficiency (Window N)', formula: 'eta = min(1, N / (1 + 2a))' },
      { label: 'GBN Max Window (k-bit seq)', formula: 'N <= 2^k - 1' },
      { label: 'Selective Repeat Max Window', formula: 'W_s = W_r <= 2^(k - 1)' },
    ],
    shortcuts: [
      'For 100% link utilization without stalling, window N must satisfy N >= 1 + 2a (assuming negligible ACK transmission time).',
    ],
    importantConcepts: [
      'If ACK frame size is non-negligible, denominator becomes T_t(frame) + 2*T_p + T_t(ACK).',
    ],
    commonPatterns: [
      'Computing minimum sequence number bits k for given bandwidth, distance, and frame size.',
    ],
    frequentlyConfused: [
      { pair: 'GBN vs SR sequence bits', distinction: 'For window size W, GBN needs 2^k >= W + 1; Selective Repeat needs 2^k >= 2W.' },
    ],
    examples: [
      { prompt: 'T_t = 1ms, T_p = 4.5ms. Efficiency of Stop-and-Wait?', walkthrough: 'a = 4.5/1 = 4.5 -> eta = 1 / (1 + 9) = 0.10 (10%).' },
    ],
    lastMinuteNotes: [
      'Watch units carefully: Mbps = 10^6 bps (decimal), not 2^20 bps!',
    ],
  },
  'toc-rices-theorem': {
    definitions: [
      { term: 'Rice’s Theorem', definition: 'Every non-trivial semantic property of the language recognized by a Turing Machine L(M) is undecidable.' },
    ],
    formulas: [
      { label: 'Checklist for Rice’s Theorem', formula: '(1) Property of L(M) only (semantic) AND (2) Non-trivial (true for some RE, false for some RE)' },
    ],
    shortcuts: [
      'If a property depends on the TM encoding itself ("M has <= 10 states", "M moves left on first step"), Rice’s Theorem does NOT apply—those are usually decidable!',
    ],
    importantConcepts: [
      'Semantic properties that ARE trivial (always true or always false for all RE languages) are decidable.',
    ],
    commonPatterns: [
      'Deciding which of 4 statements about a TM M are undecidable.',
    ],
    frequentlyConfused: [
      { pair: 'Syntactic vs Semantic Property', distinction: '"Does M halt in 100 steps on input w?" is decidable (simulate 100 steps); "Is L(M) finite?" is semantic & non-trivial => undecidable.' },
    ],
    examples: [
      { prompt: 'Is "L(M) contains at least 5 strings" decidable?', walkthrough: 'Depends only on L(M); Sigma* has >=5 (true), empty set has 0 (false) -> non-trivial semantic -> UNDECIDABLE.' },
    ],
    lastMinuteNotes: [
      'Even if L(M) is asked to be regular or context-free, "Is L(M) regular?" is undecidable by Rice’s Theorem!',
    ],
  },
  'cd-clr-lalr': {
    definitions: [
      { term: 'SLR(1)', definition: 'Uses LR(0) states and reduces A -> alpha only when lookahead is in FOLLOW(A).' },
      { term: 'LALR(1)', definition: 'Merges CLR(1) states sharing identical LR(0) cores and unions their lookaheads.' },
    ],
    formulas: [
      { label: 'Grammar Power Hierarchy', formula: 'LR(0)  subset  SLR(1)  subset  LALR(1)  subset  CLR(1)' },
      { label: 'Top-Down vs Bottom-Up', formula: 'LL(1)  subset  LALR(1)  subset  CLR(1)' },
    ],
    shortcuts: [
      'Every LL(1) grammar is CLR(1) (and in fact LALR(1)), and every LR(k) grammar is unambiguous.',
    ],
    importantConcepts: [
      'Merging states in LALR(1) preserves the exact number of states as SLR(1)/LR(0).',
      'LALR(1) merging can introduce Reduce-Reduce conflicts, NEVER new Shift-Reduce conflicts.',
    ],
    commonPatterns: [
      'Checking whether a given small grammar has SR/RR conflicts in LR(0) vs SLR(1) vs LALR(1) vs CLR(1).',
    ],
    frequentlyConfused: [
      { pair: 'LL(1) vs SLR(1)', distinction: 'LL(1) and SLR(1) are INCOMPARABLE—there exist LL(1) grammars that are not SLR(1), and SLR(1) grammars (e.g. left-recursive) that are not LL(1).' },
    ],
    examples: [
      { prompt: 'S -> AaAb | BbBa, A -> eps, B -> eps', walkthrough: 'LL(1) and CLR(1), yet NOT SLR(1) because FOLLOW(A) and FOLLOW(B) both contain {a, b}.' },
    ],
    lastMinuteNotes: [
      'When lookahead set of two conflicting reductions overlaps, check if exact LR(1) lookahead separates them.',
    ],
  },
};

const SUBJECT_FORMULAS: Partial<Record<SubjectName, { label: string; formula: string; note?: string }[]>> = {
  'C Programming': [
    { label: 'Pointer Offset', formula: '*(arr + i) == arr[i]' },
    { label: '2D Row-Major Address', formula: 'Base + (i * Cols + j) * sizeof(elem)' },
  ],
  'Data Structures': [
    { label: 'Strict Binary Tree Leaves', formula: 'L = I + 1' },
    { label: 'Catalan Count (BSTs / Stack Permutations)', formula: 'C_n = C(2n, n) / (n + 1)' },
  ],
  Algorithms: [
    { label: 'Master Theorem Critical Exponent', formula: 'n^(log_b a)' },
    { label: 'Comparison Sort Lower Bound', formula: 'Omega(n log n)' },
  ],
  'Discrete Mathematics': [
    { label: 'Euler Planar Formula', formula: 'v - e + f = 2  (connected planar)' },
    { label: 'Planar Edge Upper Bound', formula: 'e <= 3v - 6  (v >= 3)' },
  ],
  'Engineering Mathematics': [
    { label: 'Eigenvalue Trace & Det', formula: 'sum(lambda) = tr(A),  prod(lambda) = det(A)' },
    { label: 'Variance Identity', formula: 'Var(X) = E[X^2] - (E[X])^2' },
  ],
  'Digital Logic': [
    { label: 'n-Var Boolean Functions', formula: '2^(2^n)' },
    { label: 'Max Clock Frequency', formula: 'f_max = 1 / (t_pd_FF + t_comb + t_setup)' },
  ],
  'Computer Organization & Architecture': [
    { label: 'Amdahl’s Law', formula: 'Speedup = 1 / ((1 - f) + f / s)' },
    { label: 'AMAT', formula: 'HitTime + MissRate * MissPenalty' },
  ],
  'Operating Systems': [
    { label: 'Turnaround & Waiting Time', formula: 'TAT = CT - AT,  WT = TAT - BT' },
    { label: 'Fork Process Count', formula: 'Total Processes = 2^n (for n sequential forks)' },
  ],
  'Database Management Systems': [
    { label: 'Binary Lossless Join Check', formula: '(R1 ∩ R2) -> R1  OR  (R1 ∩ R2) -> R2' },
  ],
  'Computer Networks': [
    { label: 'Transmission & Propagation Delay', formula: 'T_t = L / B,  T_p = d / v' },
    { label: 'CIDR Host Count', formula: '2^(32 - prefix) - 2' },
  ],
  'Theory of Computation': [
    { label: 'Chomsky Closure Key', formula: 'Regular: all closed | CFL: NOT closed under ∩, complement' },
  ],
  'Compiler Design': [
    { label: 'Liveness Backward Dataflow', formula: 'IN[B] = use[B] ∪ (OUT[B] - def[B])' },
  ],
  'General Aptitude': [
    { label: 'Successive % Change', formula: 'Net % = a + b + (ab / 100)' },
  ],
};

function buildRevisionNoteForSession(session: DailySession, weekNumber: number): RevisionNote {
  const custom = BESPOKE_REVISION_NOTES[session.topicId];
  const fallbackFormulas = SUBJECT_FORMULAS[session.subject] ?? [
    { label: 'Core Study Rule', formula: '35m Concepts + 15m Practice + 10m Notes' },
  ];

  return {
    topicId: session.topicId,
    topicTitle: session.topicTitle,
    subject: session.subject,
    weekNumber,
    definitions: custom?.definitions ?? [
      {
        term: session.topicTitle,
        definition: session.conceptSummary,
      },
      {
        term: 'Primary Learning Objective',
        definition: session.learningObjective,
      },
    ],
    formulas: custom?.formulas ?? fallbackFormulas,
    shortcuts: custom?.shortcuts ?? [
      `Break ${session.topicTitle} problems into small boundary test cases first before generalizing.`,
      'Verify units, 0-based vs 1-based indexing, and edge conditions (empty, single-element, maximum) on every calculation.',
    ],
    importantConcepts: custom?.importantConcepts ?? [
      session.conceptSummary,
      ...session.keySubtopics.map((sub) => `Core subtopic focus: ${sub}.`),
    ],
    commonPatterns: custom?.commonPatterns ?? [
      `Multi-concept trace or numerical derivation combining ${session.keySubtopics.slice(0, 2).join(' and ')}.`,
      `Statement verification (MSQ) testing edge-case definitions in ${session.topicTitle}.`,
    ],
    frequentlyConfused: custom?.frequentlyConfused ?? [
      {
        pair: `Standard case vs Edge case in ${session.topicTitle}`,
        distinction: 'Always check boundary assumptions (e.g., empty inputs, signedness, strict vs non-strict inequalities) explicitly.',
      },
    ],
    examples: custom?.examples ?? [
      {
        prompt: `Quick sanity check for ${session.topicTitle}`,
        walkthrough: `Apply the core definition (${session.keySubtopics[0] ?? session.topicTitle}) on a minimal 2–3 element example and verify step-by-step.`,
      },
    ],
    lastMinuteNotes: custom?.lastMinuteNotes ?? [
      `Review ${session.keySubtopics.join(', ')} prior to Sunday’s Week ${String(weekNumber).padStart(2, '0')} examination.`,
      'Log any recurring confusion into your personal scratchpad below so it surfaces immediately during final-month revision.',
    ],
  };
}

export const ALL_REVISION_NOTES: RevisionNote[] = DEFAULT_SYLLABUS_WEEKS.flatMap((week) =>
  week.sessions.map((session) => buildRevisionNoteForSession(session, week.weekNumber))
);

export function getRevisionNoteByTopicId(topicId: string): RevisionNote | undefined {
  return ALL_REVISION_NOTES.find((note) => note.topicId === topicId);
}
