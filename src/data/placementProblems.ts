import type { CodingProblem, CompanyName } from '../types/placement';

export const PLACEMENT_COMPANIES: CompanyName[] = [
  'Amazon',
  'Microsoft',
  'Google',
  'Adobe',
  'Accenture',
  'TCS',
  'Infosys',
  'Wipro',
  'Cognizant',
  'Capgemini',
];

const ORIGINAL_NOTE =
  'Original company-style practice problem modeled on common interview patterns (not claimed as a verbatim historical interview question).';

export const PLACEMENT_PROBLEMS: CodingProblem[] = [
  {
    id: 'cp-01-sum-digits',
    title: 'Sum of Digits Until Single Digit',
    difficulty: 'Easy',
    dsaCategory: 'Python Basics',
    topicTags: ['Math', 'Loops', 'Modulo'],
    weekNumber: 1,
    description:
      'Given a non-negative integer n, repeatedly replace n with the sum of its digits until n becomes a single digit (0 through 9), then return that final digit.',
    inputOutputSpec: {
      inputFormat: 'A single non-negative integer n.',
      outputFormat: 'A single integer (0..9) representing the final repeated digit sum.',
    },
    constraints: ['0 <= n <= 10^12'],
    examples: [
      { input: '38', output: '2', explanation: 'First sum: 3 + 8 = 11. Second sum: 1 + 1 = 2 (single digit, stop).' },
      { input: '0', output: '0', explanation: 'Already a single digit, so the answer is 0.' },
    ],
    understanding: {
      whatItAsks:
        'Keep collapsing a number by adding its individual digits until only one digit remains.',
      patternName: 'Digit Extraction & Modular Arithmetic',
      howToApproach:
        'Break the task into two nested loops: an outer loop that continues as long as the number has 2+ digits (n >= 10), and an inner loop extracting each digit using % 10 and // 10.',
      howToIdentify:
        'Any question mentioning "digits of an integer", "reverse digits", or "digital root" uses repeated % 10 (last digit) and // 10 (chop last digit).',
    },
    approaches: {
      bruteForce:
        'Convert the integer to a string on every iteration (`sum(int(ch) for ch in str(n))`) until `len(str(n)) == 1`. Easy to read, though creates new strings repeatedly.',
      optimized:
        'Either extract digits numerically with `n % 10` and `n //= 10` (zero string allocations), or use the base-9 congruence trick: for `n > 0`, `1 + (n - 1) % 9` computes the digital root in one step.',
      whyBetter:
        'The arithmetic `% 10` loop runs in O(log10 n) steps with O(1) memory, and the digital root formula computes the result in constant O(1) time without looping.',
    },
    dryRun: {
      sampleInput: 'n = 38',
      steps: [
        'Start: n = 38 (>= 10, enter outer loop).',
        'Inner loop: digit_sum = 0 -> 38 % 10 = 8 (digit_sum = 8, n = 3) -> 3 % 10 = 3 (digit_sum = 11, n = 0).',
        'Set n = 11. Since 11 >= 10, repeat outer loop.',
        'Inner loop: 11 % 10 = 1 -> 1 % 10 = 1 -> digit_sum = 2, n = 0.',
        'Set n = 2. Since 2 < 10, outer loop ends -> return 2.',
      ],
    },
    complexity: {
      time: 'O(log10 n) iteratively (or O(1) via modulo 9)',
      timeWhy: 'Each inner pass processes at most the number of digits in n (<= 13 digits).',
      space: 'O(1)',
      spaceWhy: 'Only integer variables are used; no lists or strings are allocated.',
    },
    hints: ['Use `n % 10` to get the last digit and `n //= 10` to remove it.'],
    solutionApproach: 'Loop while `n >= 10`, summing digits via `n % 10` and `n //= 10`.',
    referenceSolutionPython: `def digital_root(number: int) -> int:
    # Keep summing digits while the number has two or more digits
    while number >= 10:
        digit_sum = 0
        while number > 0:
            digit_sum += number % 10
            number //= 10
        number = digit_sum
    return number


if __name__ == "__main__":
    print(digital_root(38))  # Output: 2`,
    relatedProblemIds: ['cp-02-palindrome-number', 'cp-25-single-number-xor'],
    companies: ['TCS', 'Wipro', 'Cognizant', 'Capgemini'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-02-palindrome-number',
    title: 'Check Palindrome Integer',
    difficulty: 'Easy',
    dsaCategory: 'Python Basics',
    topicTags: ['Math', 'Loops'],
    weekNumber: 2,
    description:
      'Given an integer n, determine whether n reads the same forward and backward. Negative numbers are never palindromes because of the leading minus sign.',
    inputOutputSpec: {
      inputFormat: 'A single integer n (can be negative, zero, or positive).',
      outputFormat: '"YES" if n is a palindrome, otherwise "NO".',
    },
    constraints: ['-10^9 <= n <= 10^9'],
    examples: [
      { input: '121', output: 'YES', explanation: 'Reversing 121 yields 121.' },
      { input: '-121', output: 'NO', explanation: 'Reversed string is "121-", which does not match "-121".' },
    ],
    understanding: {
      whatItAsks:
        'Check symmetry of digits around the middle of an integer without overflowing or mishandling negative signs.',
      patternName: 'Digit Reversal / Two-Pointer Symmetry',
      howToApproach:
        'Reject negative numbers immediately. For non-negative integers, either reverse only half of the digits numerically or compare string representations.',
      howToIdentify:
        'Palindrome problems always test symmetry from both ends; negative signs or trailing zeros (like 10) are classic edge cases.',
    },
    approaches: {
      bruteForce:
        'Convert the integer to string `text = str(n)` and check `text == text[::-1]`. Very clean in Python, using O(d) extra memory for d digits.',
      optimized:
        'Reverse digits mathematically in O(d) time and O(1) space by rebuilding `reversed_num = reversed_num * 10 + (temp % 10)` while `temp > 0`.',
      whyBetter:
        'Numeric reversal avoids allocating extra string memory and teaches clean integer manipulation.',
    },
    dryRun: {
      sampleInput: 'n = 121',
      steps: [
        'Check n < 0 -> False, proceed.',
        'Save original = 121, reversed_num = 0, temp = 121.',
        'Step 1: digit = 1 -> reversed_num = 1, temp = 12.',
        'Step 2: digit = 2 -> reversed_num = 12, temp = 1.',
        'Step 3: digit = 1 -> reversed_num = 121, temp = 0.',
        'Compare original == reversed_num (121 == 121) -> return True ("YES").',
      ],
    },
    complexity: {
      time: 'O(log10 n)',
      timeWhy: 'The loop runs once per decimal digit of n.',
      space: 'O(1)',
      spaceWhy: 'Uses only fixed integer counters without building extra strings.',
    },
    hints: ['Check `n < 0` first before reversing digits.'],
    solutionApproach: 'Reject negative inputs, reverse digits numerically, and compare with original.',
    referenceSolutionPython: `def is_palindrome_integer(n: int) -> bool:
    # Negative numbers have a '-' sign at the front, so they cannot be palindromes
    if n < 0:
        return False

    original = n
    reversed_num = 0
    while n > 0:
        last_digit = n % 10
        reversed_num = reversed_num * 10 + last_digit
        n //= 10

    return original == reversed_num


if __name__ == "__main__":
    print("YES" if is_palindrome_integer(121) else "NO")`,
    relatedProblemIds: ['cp-01-sum-digits', 'cp-05-valid-anagram'],
    companies: ['TCS', 'Infosys', 'Accenture', 'Wipro'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-03-second-largest',
    title: 'Second Largest Distinct Element',
    difficulty: 'Easy',
    dsaCategory: 'Arrays & Hashing',
    topicTags: ['Arrays', 'Linear Scan'],
    weekNumber: 5,
    description:
      'Given an array of n integers, find the second largest DISTINCT value in the array. If fewer than two distinct values exist, return -1.',
    inputOutputSpec: {
      inputFormat: 'Integer array `nums` of length n.',
      outputFormat: 'The second largest distinct integer, or -1 if no such value exists.',
    },
    constraints: ['1 <= n <= 10^5', '-10^9 <= nums[i] <= 10^9'],
    examples: [
      { input: '[12, 35, 1, 10, 34]', output: '34', explanation: 'Largest is 35, second largest distinct value is 34.' },
      { input: '[10, 10, 10]', output: '-1', explanation: 'Only one distinct element exists.' },
    ],
    understanding: {
      whatItAsks:
        'Identify the runner-up maximum value while ignoring duplicate occurrences of the largest number.',
      patternName: 'Single-Pass Top-K Tracking',
      howToApproach:
        'Maintain two variables (`first` and `second`) initialized to `None` instead of `0` so negative numbers work accurately.',
      howToIdentify:
        'Problems asking for top 2 or top 3 distinct values in an unsorted array almost never need full sorting.',
    },
    approaches: {
      bruteForce:
        'Deduplicate with `set(nums)`, sort descending, and read index `1` (`O(n log n)` time, `O(n)` extra space).',
      optimized:
        'Track `first` and `second` in one left-to-right scan: whenever we see `x > first`, demote `first` to `second` and set `first = x`.',
      whyBetter:
        'Single linear scan cuts time from O(n log n) to O(n) and eliminates extra memory.',
    },
    dryRun: {
      sampleInput: 'nums = [-5, -2, -9, -2]',
      steps: [
        'Start: first = None, second = None.',
        'x = -5: first is None -> first = -5, second = None.',
        'x = -2: -2 > -5 -> second = -5, first = -2.',
        'x = -9: -9 < -2 and -9 < -5 -> no change.',
        'x = -2: equals first (-2), skipped so distinctness holds.',
        'End: return second -> -5.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Every element in `nums` is inspected once with O(1) work per step.',
      space: 'O(1)',
      spaceWhy: 'Only two tracker variables (`first` and `second`) are stored.',
    },
    hints: ['Initialize `first = second = None` instead of `0` so negative arrays pass!'],
    solutionApproach: 'Single O(n) pass maintaining `first` and `second` largest distinct values.',
    referenceSolutionPython: `def second_largest_distinct(nums: list[int]) -> int:
    first = None
    second = None

    for value in nums:
        if first is None or value > first:
            # Demote current maximum before updating first
            if first is not None and value != first:
                second = first
            first = value
        elif value != first and (second is None or value > second):
            second = value

    return -1 if second is None else second


if __name__ == "__main__":
    print(second_largest_distinct([12, 35, 1, 10, 34]))  # Output: 34`,
    relatedProblemIds: ['cp-04-two-sum', 'cp-09-kadane-max-subarray'],
    companies: ['TCS', 'Infosys', 'Accenture', 'Capgemini', 'Cognizant'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-04-two-sum',
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    dsaCategory: 'Arrays & Hashing',
    topicTags: ['Hash Map', 'Arrays'],
    weekNumber: 6,
    description:
      'Given an array of integers `nums` and an integer `target`, return two 0-based indices `(i, j)` with `i < j` such that `nums[i] + nums[j] == target`. Exactly one valid pair exists.',
    inputOutputSpec: {
      inputFormat: 'Integer array `nums` and integer `target`.',
      outputFormat: 'Tuple/pair of 0-based indices `(i, j)`.',
    },
    constraints: ['2 <= n <= 10^5'],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '(0, 1)', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
    ],
    understanding: {
      whatItAsks:
        'Find two distinct positions whose values sum to `target` without scanning all pairs.',
      patternName: 'Hash Map Complement Lookup',
      howToApproach:
        'While scanning `x = nums[i]`, ask: "Have I already seen `target - x`?" Storing previously visited values in a dictionary answers that in O(1).',
      howToIdentify:
        'Unsorted array + pair sum or difference check almost always points to storing seen numbers in a hash map/set.',
    },
    approaches: {
      bruteForce:
        'Try every pair `(i, j)` with nested loops and test `nums[i] + nums[j] == target` (`O(n^2)` time). Too slow for n = 10^5.',
      optimized:
        'Single pass with dictionary `seen[value] = index`. Before inserting `nums[i]`, check if `target - nums[i]` already exists.',
      whyBetter:
        'Replaces the O(n) inner scan with an O(1) dictionary lookup, reducing total runtime from O(n^2) to O(n).',
    },
    dryRun: {
      sampleInput: 'nums = [3, 2, 4], target = 6',
      steps: [
        'Start: seen = {}.',
        'i = 0, x = 3: need 6 - 3 = 3 -> not in seen -> seen[3] = 0.',
        'i = 1, x = 2: need 6 - 2 = 4 -> not in seen -> seen[2] = 1.',
        'i = 2, x = 4: need 6 - 4 = 2 -> found! seen[2] = 1 -> return (1, 2).',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Each element performs one average O(1) dictionary lookup and insertion.',
      space: 'O(n)',
      spaceWhy: 'The `seen` dictionary can hold up to n value-index pairs in the worst case.',
    },
    hints: ['Check `target - x in seen` BEFORE inserting `seen[x] = i` so an element is never paired with itself.'],
    solutionApproach: 'Hash map lookup of `target - nums[i]` in O(n) time and O(n) space.',
    referenceSolutionPython: `def two_sum(nums: list[int], target: int) -> tuple[int, int]:
    # Maps each visited number -> its 0-based index
    seen: dict[int, int] = {}

    for index, value in enumerate(nums):
        complement = target - value
        if complement in seen:
            return (seen[complement], index)
        seen[value] = index

    return (-1, -1)


if __name__ == "__main__":
    print(two_sum([2, 7, 11, 15], 9))  # Output: (0, 1)`,
    relatedProblemIds: ['cp-06-subarray-sum-k', 'cp-03-second-largest'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe', 'TCS', 'Infosys'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-05-valid-anagram',
    title: 'Valid Anagram Check',
    difficulty: 'Easy',
    dsaCategory: 'Strings',
    topicTags: ['Strings', 'Frequency Counting'],
    weekNumber: 6,
    description:
      'Given two lowercase strings `s` and `t`, return True if `t` is an anagram of `s` (contains the exact same characters with identical frequencies), else False.',
    inputOutputSpec: {
      inputFormat: 'Two lowercase strings `s` and `t`.',
      outputFormat: 'Boolean `True` / `False` (`true` / `false`).',
    },
    constraints: ['1 <= len(s), len(t) <= 5 * 10^4'],
    examples: [
      { input: 's = "anagram", t = "nagaram"', output: 'true', explanation: 'Both strings have a:3, n:1, g:1, r:1, m:1.' },
      { input: 's = "rat", t = "car"', output: 'false', explanation: 'Different letters (`t` vs `c`).' },
    ],
    understanding: {
      whatItAsks:
        'Verify whether one string is a permutation (rearrangement) of another string.',
      patternName: 'Character Frequency Counting',
      howToApproach:
        'Anagrams have equal length and identical character counts. Increment counts for `s` and decrement for `t` (or compare `Counter(s) == Counter(t)`).',
      howToIdentify:
        'Whenever character order does not matter and only multiset composition matters, reach for frequency arrays or dictionaries.',
    },
    approaches: {
      bruteForce:
        'Sort both strings and compare `sorted(s) == sorted(t)`. Simple, but takes `O(n log n)` time.',
      optimized:
        'Early-exit if `len(s) != len(t)`. Count frequencies in a hash map or 26-slot integer list in a single O(n) pass.',
      whyBetter:
        'Frequency counting avoids sorting completely, achieving linear O(n) time and fixed O(1) space for a bounded alphabet.',
    },
    dryRun: {
      sampleInput: 's = "anagram", t = "nagaram"',
      steps: [
        'Lengths match (7 == 7).',
        'Count letters in s: {a: 3, n: 1, g: 1, r: 1, m: 1}.',
        'Subtract letters in t: n(0), a(2), g(0), a(1), r(0), a(0), m(0).',
        'All counts equal 0 -> return True.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'We traverse both length-n strings once.',
      space: 'O(1)',
      spaceWhy: 'At most 26 lowercase English letters can appear in the frequency dictionary.',
    },
    hints: ['Check `len(s) != len(t)` upfront as a fast O(1) guard.'],
    solutionApproach: 'Compare character frequencies in O(n) time and O(1) alphabet space.',
    referenceSolutionPython: `def is_anagram(s: str, t: str) -> bool:
    if len(s) != len(t):
        return False

    counts: dict[str, int] = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1

    for ch in t:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1

    return True


if __name__ == "__main__":
    print(is_anagram("anagram", "nagaram"))  # Output: True`,
    relatedProblemIds: ['cp-04-two-sum', 'cp-08-longest-unique-substr'],
    companies: ['Amazon', 'Microsoft', 'Accenture', 'Wipro', 'Cognizant'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-06-subarray-sum-k',
    title: 'Subarray Sum Equals K',
    difficulty: 'Medium',
    dsaCategory: 'Prefix Sums & Sliding Window',
    topicTags: ['Prefix Sum', 'Hash Map'],
    weekNumber: 7,
    description:
      'Given an array of integers `nums` (which may contain negative numbers and zero) and an integer `k`, count the total number of contiguous subarrays whose sum equals `k`.',
    inputOutputSpec: {
      inputFormat: 'Integer array `nums` and target sum `k`.',
      outputFormat: 'Integer count of subarrays summing to `k`.',
    },
    constraints: ['1 <= n <= 2 * 10^4', '-1000 <= nums[i] <= 1000'],
    examples: [
      { input: 'nums = [1, 1, 1], k = 2', output: '2', explanation: 'Subarrays [1, 1] (indices 0..1) and [1, 1] (indices 1..2).' },
    ],
    understanding: {
      whatItAsks:
        'Count how many `(i, j)` slices `nums[i..j]` have sum `k`.',
      patternName: 'Prefix Sum + Frequency Hash Map',
      howToApproach:
        'Let `prefix[j]` be sum of `nums[0..j]`. Any subarray `nums[i+1..j]` has sum `prefix[j] - prefix[i]`. We need `prefix[i] == prefix[j] - k`, so count prior occurrences of `curr - k`.',
      howToIdentify:
        'Contiguous subarray sum equals `k` WITH negative numbers breaks sliding window—always switch to Prefix Sum + Hash Map.',
    },
    approaches: {
      bruteForce:
        'Enumerate all start/end indices `(i, j)` and sum `nums[i..j]` (`O(n^2)` with running sum). Fails on 20,000+ elements.',
      optimized:
        'Maintain running `prefix_sum` and `freq = {0: 1}`. At each element, add `freq.get(prefix_sum - k, 0)` to answer, then increment `freq[prefix_sum]`.',
      whyBetter:
        'Handles positive, zero, and negative values in a single O(n) scan.',
    },
    dryRun: {
      sampleInput: 'nums = [1, -1, 1, -1], k = 0',
      steps: [
        'Init: freq = {0: 1}, curr = 0, count = 0.',
        'x = 1: curr = 1, need 1-0=1 (0 times) -> freq = {0:1, 1:1}.',
        'x = -1: curr = 0, need 0-0=0 (1 time) -> count = 1 -> freq = {0:2, 1:1}.',
        'x = 1: curr = 1, need 1-0=1 (1 time) -> count = 2 -> freq = {0:2, 1:2}.',
        'x = -1: curr = 0, need 0-0=0 (2 times) -> count = 4 -> return 4.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Single loop with O(1) average dictionary lookups and updates.',
      space: 'O(n)',
      spaceWhy: 'At most n distinct prefix sums are stored in `freq`.',
    },
    hints: ['Seed `freq = {0: 1}` so subarrays starting from index 0 are counted!'],
    solutionApproach: 'Maintain running prefix sum `curr` and count previous occurrences of `curr - k`.',
    referenceSolutionPython: `def subarray_sum_equals_k(nums: list[int], k: int) -> int:
    # Seed 0 once so subarrays starting at index 0 with sum == k are counted
    prefix_freq: dict[int, int] = {0: 1}
    running_sum = 0
    total_count = 0

    for num in nums:
        running_sum += num
        needed_prefix = running_sum - k
        total_count += prefix_freq.get(needed_prefix, 0)
        prefix_freq[running_sum] = prefix_freq.get(running_sum, 0) + 1

    return total_count


if __name__ == "__main__":
    print(subarray_sum_equals_k([1, 1, 1], 2))  # Output: 2`,
    relatedProblemIds: ['cp-04-two-sum', 'cp-08-longest-unique-substr'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-07-move-zeroes',
    title: 'Move Zeroes to End In-Place',
    difficulty: 'Easy',
    dsaCategory: 'Two Pointers & Sliding Window',
    topicTags: ['Two Pointers', 'Arrays'],
    weekNumber: 7,
    description:
      'Given an integer array `nums`, move all zeroes to the end of the array in-place while preserving the relative order of all non-zero elements.',
    inputOutputSpec: {
      inputFormat: 'Integer array `nums`.',
      outputFormat: 'Modified array with all zeroes shifted to the end.',
    },
    constraints: ['1 <= n <= 10^5'],
    examples: [
      { input: '[0, 1, 0, 3, 12]', output: '[1, 3, 12, 0, 0]', explanation: 'Non-zero order 1, 3, 12 stays intact.' },
    ],
    understanding: {
      whatItAsks:
        'Partition non-zero elements before zeroes stably without allocating a second array.',
      patternName: 'Same-Direction Two Pointers (Read/Write)',
      howToApproach:
        'Use `write` for the next slot where a non-zero belongs, and `read` to scan the array. Whenever `nums[read] != 0`, swap `nums[write]` and `nums[read]` and advance `write`.',
      howToIdentify:
        'In-place array compaction/filtering while keeping relative order uses slow `write` + fast `read` pointers.',
    },
    approaches: {
      bruteForce:
        'Create a new list of non-zeros, then append `zeros_count` zeroes (`O(n)` extra space).',
      optimized:
        'In-place read/write swap leaves all processed non-zeros at `0..write-1` and zeroes pushed behind `write`.',
      whyBetter:
        'Does zero extra list allocation (`O(1)` auxiliary memory) in a single O(n) pass.',
    },
    dryRun: {
      sampleInput: 'nums = [0, 1, 0, 3, 12]',
      steps: [
        'write = 0, read = 0 (0): skip.',
        'read = 1 (1): swap nums[0], nums[1] -> [1, 0, 0, 3, 12], write = 1.',
        'read = 2 (0): skip.',
        'read = 3 (3): swap nums[1], nums[3] -> [1, 3, 0, 0, 12], write = 2.',
        'read = 4 (12): swap nums[2], nums[4] -> [1, 3, 12, 0, 0], write = 3.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: '`read` walks across all n positions once.',
      space: 'O(1)',
      spaceWhy: 'All swaps happen inside the original array.',
    },
    hints: ['Swapping `nums[write]` with `nums[read]` naturally shifts zeroes backward!'],
    solutionApproach: 'Two pointers in O(n) time and O(1) auxiliary space.',
    referenceSolutionPython: `def move_zeroes(nums: list[int]) -> list[int]:
    write_pos = 0

    for read_pos in range(len(nums)):
        if nums[read_pos] != 0:
            nums[write_pos], nums[read_pos] = nums[read_pos], nums[write_pos]
            write_pos += 1

    return nums


if __name__ == "__main__":
    print(move_zeroes([0, 1, 0, 3, 12]))  # Output: [1, 3, 12, 0, 0]`,
    relatedProblemIds: ['cp-03-second-largest', 'cp-08-longest-unique-substr'],
    companies: ['Amazon', 'Microsoft', 'TCS', 'Infosys', 'Capgemini'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-08-longest-unique-substr',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Medium',
    dsaCategory: 'Two Pointers & Sliding Window',
    topicTags: ['Sliding Window', 'Strings', 'Hash Map'],
    weekNumber: 8,
    description:
      'Given a string `s`, find the length of the longest contiguous substring that contains no duplicate characters.',
    inputOutputSpec: {
      inputFormat: 'String `s`.',
      outputFormat: 'Integer length of the longest valid substring.',
    },
    constraints: ['0 <= len(s) <= 5 * 10^4'],
    examples: [
      { input: '"abcabcbb"', output: '3', explanation: '"abc" has length 3 with all unique characters.' },
      { input: '"bbbbb"', output: '1', explanation: '"b" is the longest unique substring.' },
    ],
    understanding: {
      whatItAsks:
        'Find the widest contiguous window `[left..right]` where every character appears at most once.',
      patternName: 'Variable-Size Sliding Window',
      howToApproach:
        'Expand `right` one character at a time. If `s[right]` was already seen inside the current window (`last_seen[ch] >= left`), jump `left` directly to `last_seen[ch] + 1`.',
      howToIdentify:
        'Longest/shortest substring or subarray satisfying a uniqueness or count condition fits Variable Sliding Window.',
    },
    approaches: {
      bruteForce:
        'Test every substring `s[i..j]` using a set to check uniqueness (`O(n^2)` to `O(n^3)`). Times out at n = 50,000.',
      optimized:
        'Track `last_seen[ch]` and move `left` strictly forward whenever a duplicate falls inside `[left..right]`.',
      whyBetter:
        '`left` and `right` each move at most n times forward, giving O(n) total runtime.',
    },
    dryRun: {
      sampleInput: 's = "pwwkew"',
      steps: [
        'r=0 (p): window "p", best=1, last={p:0}.',
        'r=1 (w): window "pw", best=2, last={p:0, w:1}.',
        'r=2 (w): duplicate in window (>=0)! Jump left = 1+1 = 2. Window "w", best=2, last[w]=2.',
        'r=3 (k): window "wk", best=2.',
        'r=4 (e): window "wke", best=3.',
        'r=5 (w): duplicate (>=2)! Jump left = 2+1 = 3. Window "kew", best=3 -> return 3.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Each character is visited once by `right`; `left` jumps only forward.',
      space: 'O(min(n, alphabet))',
      spaceWhy: '`last_seen` stores at most one entry per unique character in `s`.',
    },
    hints: ['Check `last_seen[ch] >= left` so old characters before `left` do not shrink the window backward!'],
    solutionApproach: 'Variable-size sliding window in O(n) time.',
    referenceSolutionPython: `def longest_unique_substring(s: str) -> int:
    last_index: dict[str, int] = {}
    left = 0
    best_length = 0

    for right, ch in enumerate(s):
        # Move left pointer past previous duplicate only if it lies in current window
        if ch in last_index and last_index[ch] >= left:
            left = last_index[ch] + 1

        last_index[ch] = right
        best_length = max(best_length, right - left + 1)

    return best_length


if __name__ == "__main__":
    print(longest_unique_substring("abcabcbb"))  # Output: 3`,
    relatedProblemIds: ['cp-06-subarray-sum-k', 'cp-05-valid-anagram'],
    companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-09-kadane-max-subarray',
    title: 'Maximum Subarray Sum (Kadane’s)',
    difficulty: 'Medium',
    dsaCategory: 'Arrays & Hashing',
    topicTags: ['Kadane', 'Arrays', 'DP'],
    weekNumber: 8,
    description:
      'Given a non-empty integer array `nums`, find the contiguous subarray (containing at least one number) that has the largest sum and return its sum.',
    inputOutputSpec: {
      inputFormat: 'Non-empty list of integers `nums`.',
      outputFormat: 'Maximum subarray sum.',
    },
    constraints: ['1 <= n <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      { input: '[-2, 1, -3, 4, -1, 2, 1, -5, 4]', output: '6', explanation: 'Subarray [4, -1, 2, 1] yields 6.' },
    ],
    understanding: {
      whatItAsks:
        'Pick a contiguous slice with maximum total sum when numbers can be negative or positive.',
      patternName: "Kadane's Algorithm (Rolling 1D DP)",
      howToApproach:
        'At index `i`, either extend the best subarray ending at `i - 1` (`curr + x`), or start fresh at `x` if the prior running sum hurts us (`curr < 0`).',
      howToIdentify:
        'Maximum contiguous sum over signed numbers is the textbook Kadane pattern.',
    },
    approaches: {
      bruteForce:
        'Check every subarray `[i..j]` (`O(n^2)` with prefix sum). Exceeds limit for 10^5 items.',
      optimized:
        'Compute `curr = max(x, curr + x)` and `best = max(best, curr)` in a single pass starting from `nums[0]`.',
      whyBetter:
        'Linear O(n) time with O(1) extra space, and handles all-negative arrays cleanly.',
    },
    dryRun: {
      sampleInput: 'nums = [-2, 1, -3, 4, -1, 2, 1]',
      steps: [
        'Start: curr = -2, best = -2.',
        'x = 1: max(1, -2+1) = 1 -> curr=1, best=1.',
        'x = -3: max(-3, 1-3) = -2 -> curr=-2, best=1.',
        'x = 4: max(4, -2+4) = 4 -> curr=4, best=4.',
        'x = -1: curr = 3, best = 4.',
        'x = 2: curr = 5, best = 5.',
        'x = 1: curr = 6, best = 6 -> return 6.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Single scan through the array.',
      space: 'O(1)',
      spaceWhy: 'Only two scalar variables (`curr`, `best`) are maintained.',
    },
    hints: ['Never initialize `best = 0`; initialize `curr = best = nums[0]`!'],
    solutionApproach: "Kadane's O(n) time, O(1) space recurrence `curr = max(x, curr + x)`.",
    referenceSolutionPython: `def max_subarray_sum(nums: list[int]) -> int:
    current_sum = nums[0]
    best_sum = nums[0]

    for num in nums[1:]:
        # Start a new subarray at num if the prior sum drags it down
        current_sum = max(num, current_sum + num)
        best_sum = max(best_sum, current_sum)

    return best_sum


if __name__ == "__main__":
    print(max_subarray_sum([-2, 1, -3, 4, -1, 2, 1, -5, 4]))  # Output: 6`,
    relatedProblemIds: ['cp-21-house-robber', 'cp-06-subarray-sum-k'],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Infosys', 'TCS'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-10-reverse-linked-list',
    title: 'Reverse a Singly Linked List',
    difficulty: 'Easy',
    dsaCategory: 'Linked Lists',
    topicTags: ['Linked List', 'Pointers'],
    weekNumber: 9,
    description:
      'Given the head of a singly linked list, reverse all `next` pointers iteratively in-place and return the new head.',
    inputOutputSpec: {
      inputFormat: 'Head node of a singly linked list with n nodes.',
      outputFormat: 'New head node of the reversed list.',
    },
    constraints: ['0 <= n <= 5000'],
    examples: [
      { input: '1 -> 2 -> 3 -> 4 -> 5 -> None', output: '5 -> 4 -> 3 -> 2 -> 1 -> None' },
    ],
    understanding: {
      whatItAsks:
        'Flip every node link backward without breaking traversal before reaching the tail.',
      patternName: 'Three-Pointer In-Place Linked List Reversal',
      howToApproach:
        'Before pointing `curr.next` backward to `prev`, save `next_node = curr.next` so you never lose the rest of the list.',
      howToIdentify:
        'Any linked-list reversal, palindrome list, or k-group reverse uses this core 3-pointer step.',
    },
    approaches: {
      bruteForce:
        'Push all values into a Python list, then overwrite or rebuild nodes (`O(n)` extra space).',
      optimized:
        'Iterate with `prev = None` and `curr = head`, flipping links one by one in place.',
      whyBetter:
        'Achieves strict `O(1)` auxiliary space without stack recursion limits.',
    },
    dryRun: {
      sampleInput: '1 -> 2 -> 3 -> None',
      steps: [
        'Start: prev = None, curr = 1.',
        'Iter 1: save next=2, 1.next=None, prev=1, curr=2.',
        'Iter 2: save next=3, 2.next=1, prev=2, curr=3.',
        'Iter 3: save next=None, 3.next=2, prev=3, curr=None.',
        'Loop ends -> return prev (node 3: 3 -> 2 -> 1 -> None).',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Each node is visited exactly once.',
      space: 'O(1)',
      spaceWhy: 'Only `prev`, `curr`, and `next_node` pointers are used.',
    },
    hints: ['Keep `prev = None, curr = head`, save `nxt = curr.next`, flip `curr.next = prev`.'],
    solutionApproach: '3-pointer iterative reversal in O(n) time and O(1) space.',
    referenceSolutionPython: `class ListNode:
    def __init__(self, val: int = 0, next_node=None):
        self.val = val
        self.next = next_node


def reverse_linked_list(head: ListNode | None) -> ListNode | None:
    prev = None
    curr = head

    while curr is not None:
        next_node = curr.next  # Save remaining list before re-pointing
        curr.next = prev       # Reverse current link
        prev = curr            # Advance prev and curr one step
        curr = next_node

    return prev`,
    relatedProblemIds: ['cp-07-move-zeroes', 'cp-11-valid-parentheses'],
    companies: ['Amazon', 'Microsoft', 'TCS', 'Accenture', 'Wipro'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-11-valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    dsaCategory: 'Stacks & Queues',
    topicTags: ['Stack', 'Strings'],
    weekNumber: 10,
    description:
      'Given a string containing only `(`, `)`, `{`, `}`, `[`, `]`, return True if brackets are closed in the exact reverse order they were opened.',
    inputOutputSpec: {
      inputFormat: 'Bracket string `s`.',
      outputFormat: '`true` if balanced, otherwise `false`.',
    },
    constraints: ['1 <= len(s) <= 10^4'],
    examples: [
      { input: '"()[]{}"', output: 'true' },
      { input: '"([)]"', output: 'false', explanation: '`]` closes before matching `(`.' },
    ],
    understanding: {
      whatItAsks:
        'Verify LIFO (Last-In, First-Out) pairing of nested bracket symbols.',
      patternName: 'Stack Matching',
      howToApproach:
        'Push opening brackets onto a stack. On each closing bracket, check that the stack is non-empty and its top matches the expected opener.',
      howToIdentify:
        'Nested structures (HTML tags, expressions, directory paths) almost always map cleanly to a stack.',
    },
    approaches: {
      bruteForce:
        'Repeatedly replace `"()"`, `"{}"`, `"[]"` until nothing changes (`O(n^2)` time).',
      optimized:
        'Scan left-to-right once with a Python list used as a stack and a dictionary of `closing -> opening` pairs.',
      whyBetter:
        'Linear O(n) single pass instead of quadratic string replacement.',
    },
    dryRun: {
      sampleInput: 's = "([)]"',
      steps: [
        'ch = "(": push -> stack = ["("].',
        'ch = "[": push -> stack = ["(", "["].',
        'ch = ")": needs "(", top is "[" -> mismatch! Return False immediately.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Every bracket is pushed and popped at most once.',
      space: 'O(n)',
      spaceWhy: 'Worst case (e.g., `"(((("`), all n openers sit on the stack.',
    },
    hints: ['At the end of the loop, remember to return `len(stack) == 0` so unclosed openers like `"((("` fail!'],
    solutionApproach: 'Stack matching in O(n) time and O(n) space.',
    referenceSolutionPython: `def is_valid_parentheses(s: str) -> bool:
    matching_opener = {')': '(', ']': '[', '}': '{'}
    stack: list[str] = []

    for ch in s:
        if ch in matching_opener:
            if not stack or stack.pop() != matching_opener[ch]:
                return False
        else:
            stack.append(ch)

    # Valid only when zero unclosed brackets remain
    return len(stack) == 0


if __name__ == "__main__":
    print(is_valid_parentheses("()[]{}"))  # Output: True`,
    relatedProblemIds: ['cp-12-next-greater-element', 'cp-10-reverse-linked-list'],
    companies: ['Amazon', 'Google', 'Microsoft', 'Adobe', 'Cognizant', 'Capgemini'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-12-next-greater-element',
    title: 'Next Greater Element to the Right',
    difficulty: 'Medium',
    dsaCategory: 'Stacks & Queues',
    topicTags: ['Monotonic Stack', 'Arrays'],
    weekNumber: 10,
    description:
      'Given an array of n integers, find for every element `nums[i]` the first strictly greater integer appearing to its right (or `-1` if none exists).',
    inputOutputSpec: {
      inputFormat: 'Integer array `nums`.',
      outputFormat: 'List of next greater elements (length n).',
    },
    constraints: ['1 <= n <= 10^5'],
    examples: [
      { input: '[4, 5, 2, 25]', output: '[5, 25, 25, -1]', explanation: '5 > 4, 25 > 5, 25 > 2, none > 25.' },
    ],
    understanding: {
      whatItAsks:
        'For each index `i`, resolve the earliest `j > i` where `nums[j] > nums[i]`.',
      patternName: 'Monotonic Decreasing Stack',
      howToApproach:
        'Keep a stack of indices still waiting for a larger value to their right. When `nums[i]` arrives and beats `nums[stack[-1]]`, pop and record `nums[i]` as its answer.',
      howToIdentify:
        '"Next greater / smaller element" or "days until warmer temperature" uses a monotonic stack.',
    },
    approaches: {
      bruteForce:
        'For each index `i`, loop `j` from `i + 1` to `n - 1` (`O(n^2)` worst case on decreasing arrays).',
      optimized:
        'Maintain decreasing values on a stack; each index enters and leaves the stack at most once.',
      whyBetter:
        'Amortized O(n) total operations even on large sorted or reversed inputs.',
    },
    dryRun: {
      sampleInput: 'nums = [4, 5, 2, 25]',
      steps: [
        'Init: res = [-1, -1, -1, -1], stack = [].',
        'i=0 (4): stack empty -> push 0. stack=[0].',
        'i=1 (5): 5 > nums[0](4) -> pop 0, res[0]=5 -> push 1. stack=[1].',
        'i=2 (2): 2 < nums[1](5) -> push 2. stack=[1, 2].',
        'i=3 (25): 25 > nums[2](2) -> pop 2, res[2]=25; 25 > nums[1](5) -> pop 1, res[1]=25 -> push 3.',
        'End: res = [5, 25, 25, -1].',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Every index is pushed once and popped at most once.',
      space: 'O(n)',
      spaceWhy: 'The result list and waiting stack each hold at most n elements.',
    },
    hints: ['Store indices (not values) on the stack so you know which `res[idx]` to fill!'],
    solutionApproach: 'Monotonic decreasing stack resolves each element in O(n) amortized time.',
    referenceSolutionPython: `def next_greater_elements(nums: list[int]) -> list[int]:
    result = [-1] * len(nums)
    waiting_stack: list[int] = []  # Stores indices whose next greater value is not found yet

    for idx, value in enumerate(nums):
        while waiting_stack and nums[waiting_stack[-1]] < value:
            prev_idx = waiting_stack.pop()
            result[prev_idx] = value
        waiting_stack.append(idx)

    return result


if __name__ == "__main__":
    print(next_greater_elements([4, 5, 2, 25]))  # Output: [5, 25, 25, -1]`,
    relatedProblemIds: ['cp-11-valid-parentheses', 'cp-17-kth-largest'],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Google'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-13-search-rotated',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Medium',
    dsaCategory: 'Binary Search',
    topicTags: ['Binary Search', 'Arrays'],
    weekNumber: 11,
    description:
      'An ascending sorted array of distinct integers was rotated at an unknown pivot. Return the 0-based index of `target`, or `-1` if absent.',
    inputOutputSpec: {
      inputFormat: 'Distinct integer array `nums` and integer `target`.',
      outputFormat: '0-based index of `target`, or `-1`.',
    },
    constraints: ['1 <= n <= 10^5'],
    examples: [
      { input: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0', output: '4' },
    ],
    understanding: {
      whatItAsks:
        'Achieve logarithmic search speed even after a sorted array has been split and shifted.',
      patternName: 'Half-Sorted Binary Search',
      howToApproach:
        'In any rotated sorted array split at `mid`, AT LEAST ONE of `[left..mid]` or `[mid..right]` is strictly sorted. Identify the sorted half via `nums[left] <= nums[mid]`, check whether `target` falls in its bounds, and discard the other half.',
      howToIdentify:
        'Rotated or pivoted sorted arrays needing O(log n) lookup always rely on testing which half is monotonic.',
    },
    approaches: {
      bruteForce:
        'Linear scan checking each value (`O(n)`). Fails the O(log n) interview requirement.',
      optimized:
        'Single binary search using `nums[left] <= nums[mid]` to determine which side is cleanly ordered.',
      whyBetter:
        'Cuts search space in half every step: 100,000 items take <= 17 comparisons.',
    },
    dryRun: {
      sampleInput: 'nums = [4, 5, 6, 7, 0, 1, 2], target = 0',
      steps: [
        'l=0, r=6 -> mid=3 (7). nums[0](4) <= 7 (left sorted). Is 0 in [4..7]? No -> l = 4.',
        'l=4, r=6 -> mid=5 (1). nums[4](0) <= 1 (left sorted). Is 0 in [0..1]? Yes -> r = 4.',
        'l=4, r=4 -> mid=4 (0) == target -> return 4.',
      ],
    },
    complexity: {
      time: 'O(log n)',
      timeWhy: 'Search interval halves on each iteration.',
      space: 'O(1)',
      spaceWhy: 'Constant pointer variables only.',
    },
    hints: ['Check `nums[left] <= nums[mid]` with `<=` so two-element slices (`left == mid`) behave correctly.'],
    solutionApproach: 'Modified binary search checking sorted half in O(log n) time.',
    referenceSolutionPython: `def search_rotated(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1

    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid

        # Left half [left..mid] is sorted
        if nums[left] <= nums[mid]:
            if nums[left] <= target < nums[mid]:
                right = mid - 1
            else:
                left = mid + 1
        # Right half [mid..right] is sorted
        else:
            if nums[mid] < target <= nums[right]:
                left = mid + 1
            else:
                right = mid - 1

    return -1


if __name__ == "__main__":
    print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))  # Output: 4`,
    relatedProblemIds: ['cp-14-koko-bananas', 'cp-04-two-sum'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-14-koko-bananas',
    title: 'Minimum Eating Speed (Binary Search on Answer)',
    difficulty: 'Medium',
    dsaCategory: 'Binary Search',
    topicTags: ['Binary Search on Answer', 'Greedy'],
    weekNumber: 11,
    description:
      'There are `n` piles of items and `h` hours available. In one hour, you eat at most `k` items from one pile. Find the minimum integer speed `k` to finish all piles within `h` hours.',
    inputOutputSpec: {
      inputFormat: 'List of pile sizes `piles` and integer hour limit `h`.',
      outputFormat: 'Minimum valid integer rate `k`.',
    },
    constraints: ['1 <= n <= 10^4', 'n <= h <= 10^9'],
    examples: [
      { input: 'piles = [3, 6, 7, 11], h = 8', output: '4', explanation: 'At k=4: 1+2+2+3 = 8 hours.' },
    ],
    understanding: {
      whatItAsks:
        'Find the smallest feasible capacity/rate `k` over a monotonic search range.',
      patternName: 'Binary Search on Answer Space',
      howToApproach:
        'If speed `k` succeeds within `h` hours, any speed `> k` also succeeds. Binary search `k` in `[1, max(piles)]` looking for the leftmost passing speed.',
      howToIdentify:
        '"Minimize the maximum / find minimum feasible speed/capacity" with monotonic feasibility checks.',
    },
    approaches: {
      bruteForce:
        'Test `k = 1, 2, 3, ...` sequentially until total hours `<= h` (`O(n * max(piles))`). Fails when piles have 10^9 items.',
      optimized:
        'Binary search `k` in `[1, max(piles)]`; total hours for candidate `k` is `sum((p + k - 1) // k for p in piles)`.',
      whyBetter:
        'Compresses linear answer guessing into `log2(max(piles))` checks.',
    },
    dryRun: {
      sampleInput: 'piles = [3, 6, 7, 11], h = 8',
      steps: [
        'Range: lo = 1, hi = 11.',
        'mid = 6: hours = 1+1+2+2 = 6 <= 8 -> ans = 6, hi = 5.',
        'mid = 3: hours = 1+2+3+4 = 10 > 8 -> lo = 4.',
        'mid = 4: hours = 1+2+2+3 = 8 <= 8 -> ans = 4, hi = 3.',
        'lo > hi -> return 4.',
      ],
    },
    complexity: {
      time: 'O(n log M) where M = max(piles)',
      timeWhy: 'Each binary search check sums over n piles (`log2 M` <= 30 checks).',
      space: 'O(1)',
      spaceWhy: 'No auxiliary arrays allocated.',
    },
    hints: ['Integer ceiling division `(p + k - 1) // k` avoids floating-point rounding!'],
    solutionApproach: 'Binary search `k` over `[1, max(piles)]` in O(n log M) time.',
    referenceSolutionPython: `def min_eating_speed(piles: list[int], h: int) -> int:
    low, high = 1, max(piles)
    best_speed = high

    while low <= high:
        mid = (low + high) // 2
        # Compute ceiling(p / mid) for every pile using integer math
        hours_needed = sum((pile + mid - 1) // mid for pile in piles)

        if hours_needed <= h:
            best_speed = mid
            high = mid - 1  # Try an even slower valid speed
        else:
            low = mid + 1

    return best_speed


if __name__ == "__main__":
    print(min_eating_speed([3, 6, 7, 11], 8))  # Output: 4`,
    relatedProblemIds: ['cp-13-search-rotated', 'cp-18-merge-intervals'],
    companies: ['Google', 'Amazon', 'Microsoft'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-15-subsets-count',
    title: 'Generate All Subsets (Sorted Lexicographically)',
    difficulty: 'Medium',
    dsaCategory: 'Backtracking',
    topicTags: ['Backtracking', 'Recursion'],
    weekNumber: 12,
    description:
      'Given `n` sorted distinct integers, generate the power set (all `2^n` subsets) in lexicographical order via backtracking.',
    inputOutputSpec: {
      inputFormat: 'Sorted list of `n` distinct integers.',
      outputFormat: 'Total subset count (`2^n`) and all subsets in lexicographical order.',
    },
    constraints: ['1 <= n <= 8'],
    examples: [
      { input: '[1, 2]', output: '[[], [1], [1, 2], [2]]' },
    ],
    understanding: {
      whatItAsks:
        'Explore every include/skip combination of elements cleanly without duplicates.',
      patternName: 'Backtracking / Decision Tree Exploration',
      howToApproach:
        'Run DFS keeping `start_index` and current `path`. Record `path` at entry, then loop `i` from `start_index..n-1`: append, recurse `i + 1`, and `pop()`.',
      howToIdentify:
        '"Generate all subsets / permutations / combinations" always translates to choose -> recurse -> undo (pop).',
    },
    approaches: {
      bruteForce:
        'Iterate bitmasks `0..(1 << n) - 1` and collect subsets, then sort lists lexicographically (`O(n * 2^n log 2^n)`).',
      optimized:
        'Pre-order backtracking DFS over sorted input generates subsets directly in exact lexicographical order.',
      whyBetter:
        'Avoids sorting the output subsets afterward while cleanly demonstrating backtracking.',
    },
    dryRun: {
      sampleInput: 'nums = [1, 2]',
      steps: [
        'dfs(0, []): record []. Loop i=0..1.',
        'Pick 1 -> dfs(1, [1]): record [1]. Pick 2 -> dfs(2, [1, 2]): record [1, 2], pop 2 -> pop 1.',
        'Pick 2 -> dfs(2, [2]): record [2], pop 2.',
        'Total subsets collected: [[], [1], [1, 2], [2]] (count 4).',
      ],
    },
    complexity: {
      time: 'O(n * 2^n)',
      timeWhy: 'There are `2^n` subsets and copying each takes up to `O(n)` time.',
      space: 'O(n) recursion stack (O(n * 2^n) output)',
      spaceWhy: 'Maximum call depth equals `n`.',
    },
    hints: ['Copy `path[:]` when saving to `res`, otherwise later `.pop()` mutations erase saved subsets!'],
    solutionApproach: 'Backtracking over sorted array in O(n * 2^n) time.',
    referenceSolutionPython: `def generate_subsets(nums: list[int]) -> list[list[int]]:
    results: list[list[int]] = []
    path: list[int] = []

    def backtrack(start: int) -> None:
        results.append(path.copy())  # Copy snapshot before further recursion
        for i in range(start, len(nums)):
            path.append(nums[i])
            backtrack(i + 1)
            path.pop()

    backtrack(0)
    return results


if __name__ == "__main__":
    print(generate_subsets([1, 2]))  # Output: [[], [1], [1, 2], [2]]`,
    relatedProblemIds: ['cp-19-number-of-islands', 'cp-21-house-robber'],
    companies: ['Amazon', 'Microsoft', 'Adobe', 'Google'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-16-tree-level-order',
    title: 'Binary Tree Level Order & Max Depth',
    difficulty: 'Easy',
    dsaCategory: 'Trees & BST',
    topicTags: ['Trees', 'BFS', 'Queues'],
    weekNumber: 13,
    description:
      'Given a binary tree root, compute its maximum depth (number of levels) and the sum of node values at each level using Breadth-First Search.',
    inputOutputSpec: {
      inputFormat: 'Root `TreeNode` of a binary tree.',
      outputFormat: 'Depth integer and list of per-level sums.',
    },
    constraints: ['1 <= nodes <= 5000'],
    examples: [
      { input: 'root = [3, 9, 20, null, null, 15, 7]', output: 'depth = 3, sums = [3, 29, 22]' },
    ],
    understanding: {
      whatItAsks:
        'Group tree nodes strictly by depth layer (level 0, level 1, ...) and aggregate each layer.',
      patternName: 'Tree Level-Order BFS Queue',
      howToApproach:
        'Use `collections.deque`. Before dequeuing inside each iteration, snapshot `level_size = len(queue)` so you process exactly one tree level per while-loop turn.',
      howToIdentify:
        'Any question saying "level by level", "zigzag level", "right side view", or "minimum depth" calls for snapshot BFS.',
    },
    approaches: {
      bruteForce:
        'Recursive DFS passing `(node, depth)` into a dictionary of sums by depth (`O(n)` time and `O(h)` stack space).',
      optimized:
        'Iterative `deque` BFS processes nodes strictly layer-by-layer with O(1) `.popleft()` and avoids recursion depth limits.',
      whyBetter:
        'Snapshot BFS handles skewed 5,000-node trees safely without hitting Python recursion limits.',
    },
    dryRun: {
      sampleInput: 'tree = [3, 9, 20, null, null, 15, 7]',
      steps: [
        'Queue = [3].',
        'Level 1 (size 1): pop 3 -> level_sum=3 -> push 9, 20. sums=[3].',
        'Level 2 (size 2): pop 9, 20 -> level_sum=29 -> push 15, 7. sums=[3, 29].',
        'Level 3 (size 2): pop 15, 7 -> level_sum=22. sums=[3, 29, 22].',
        'Queue empty -> depth = len(sums) = 3.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Every node enters and leaves the deque exactly once.',
      space: 'O(w) <= O(n)',
      spaceWhy: 'Deque holds at most the widest level width `w` (up to n/2 leaves).',
    },
    hints: ['Never use `list.pop(0)` for a BFS queue (that is O(n)); always use `collections.deque.popleft()`!'],
    solutionApproach: 'Single O(n) BFS computes depth and per-level sums.',
    referenceSolutionPython: `from collections import deque


class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def level_order_stats(root: TreeNode | None) -> tuple[int, list[int]]:
    if root is None:
        return (0, [])

    queue = deque([root])
    level_sums: list[int] = []

    while queue:
        level_size = len(queue)
        current_sum = 0
        for _ in range(level_size):
            node = queue.popleft()
            current_sum += node.val
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        level_sums.append(current_sum)

    return (len(level_sums), level_sums)`,
    relatedProblemIds: ['cp-19-number-of-islands', 'cp-17-kth-largest'],
    companies: ['Amazon', 'Microsoft', 'Infosys', 'Accenture'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-17-kth-largest',
    title: 'Kth Largest Element in Array',
    difficulty: 'Medium',
    dsaCategory: 'Heaps & Priority Queues',
    topicTags: ['Heap', 'Priority Queue'],
    weekNumber: 14,
    description:
      'Given an unsorted array of `n` integers and an integer `k`, return the `k`th largest element in sorted order (counting duplicates, not distinct).',
    inputOutputSpec: {
      inputFormat: 'List `nums` and integer `k` (`1 <= k <= n`).',
      outputFormat: 'The `k`th largest integer.',
    },
    constraints: ['1 <= k <= n <= 10^5'],
    examples: [
      { input: 'nums = [3, 2, 1, 5, 6, 4], k = 2', output: '5', explanation: 'Sorted descending: [6, 5, 4, 3, 2, 1] -> 2nd element is 5.' },
    ],
    understanding: {
      whatItAsks:
        'Find the value sitting at rank `k` from the top without having to maintain all n sorted positions.',
      patternName: 'Fixed-Size Min-Heap (Top-K)',
      howToApproach:
        'Keep a min-heap of size `k` holding the `k` largest numbers seen so far. Whenever the heap exceeds size `k`, pop the smallest one (`heappop`). At the end, `heap[0]` is the `k`th largest!',
      howToIdentify:
        '"Top K largest/smallest/frequent items" or streaming rank queries point straight to a size-k heap.',
    },
    approaches: {
      bruteForce:
        'Sort the whole array `sorted(nums, reverse=True)[k - 1]` (`O(n log n)` time and `O(n)` memory).',
      optimized:
        'Maintain a size-k `heapq` min-heap (`O(n log k)` time, `O(k)` memory). Works even on infinite streams where `k << n`.',
      whyBetter:
        'Saves both memory (`O(k)` vs `O(n)`) and log factor when `k` is small compared to `n`.',
    },
    dryRun: {
      sampleInput: 'nums = [3, 2, 1, 5, 6, 4], k = 2',
      steps: [
        'Push 3 -> [3]. Push 2 -> [2, 3].',
        'Push 1 -> [1, 3, 2] -> size > 2 -> pop 1 -> [2, 3].',
        'Push 5 -> [2, 3, 5] -> pop 2 -> [3, 5].',
        'Push 6 -> [3, 5, 6] -> pop 3 -> [5, 6].',
        'Push 4 -> [4, 6, 5] -> pop 4 -> [5, 6].',
        'Top of min-heap heap[0] is 5 -> return 5.',
      ],
    },
    complexity: {
      time: 'O(n log k)',
      timeWhy: 'Each of the n numbers performs at most one heap push and pop on size <= k.',
      space: 'O(k)',
      spaceWhy: 'The heap never stores more than k + 1 items.',
    },
    hints: ['Min-heap keeps the SMALLEST of your top-k candidates right at `heap[0]` so it gets evicted first!'],
    solutionApproach: 'Size-k min-heap runs in O(n log k) time and O(k) space.',
    referenceSolutionPython: `import heapq


def find_kth_largest(nums: list[int], k: int) -> int:
    min_heap: list[int] = []

    for num in nums:
        heapq.heappush(min_heap, num)
        # Keep only the k largest elements seen so far
        if len(min_heap) > k:
            heapq.heappop(min_heap)

    return min_heap[0]


if __name__ == "__main__":
    print(find_kth_largest([3, 2, 1, 5, 6, 4], 2))  # Output: 5`,
    relatedProblemIds: ['cp-20-dijkstra-shortest', 'cp-03-second-largest'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-18-merge-intervals',
    title: 'Merge Overlapping Intervals',
    difficulty: 'Medium',
    dsaCategory: 'Greedy & Graphs',
    topicTags: ['Intervals', 'Sorting', 'Greedy'],
    weekNumber: 15,
    description:
      'Given an array of `[start, end]` intervals, merge all overlapping intervals and return the non-overlapping intervals sorted by start position.',
    inputOutputSpec: {
      inputFormat: 'List of `[start, end]` pairs.',
      outputFormat: 'Sorted list of merged `[start, end]` intervals.',
    },
    constraints: ['1 <= n <= 10^4'],
    examples: [
      { input: '[[1, 3], [2, 6], [8, 10], [15, 18]]', output: '[[1, 6], [8, 10], [15, 18]]', explanation: '[1, 3] and [2, 6] overlap so they merge into [1, 6].' },
    ],
    understanding: {
      whatItAsks:
        'Collapse touching or overlapping time ranges into minimal disjoint spans.',
      patternName: 'Sort Intervals by Start Time + Linear Merge',
      howToApproach:
        'Sort intervals by `start`. Walk sequentially: if the current interval starts after the last merged interval ends (`s > merged[-1][1]`), append it; otherwise extend `merged[-1][1] = max(merged[-1][1], e)`.',
      howToIdentify:
        'Meeting rooms, busy slots, range unions, and calendar overlaps almost always start with sorting by `start` (or `end`).',
    },
    approaches: {
      bruteForce:
        'Build an overlap graph between all interval pairs and merge connected components (`O(n^2)`).',
      optimized:
        'Sorting puts any potentially overlapping intervals strictly adjacent, enabling a single greedy pass.',
      whyBetter:
        'O(n log n) sorting + O(n) pass handles 10,000+ ranges effortlessly.',
    },
    dryRun: {
      sampleInput: '[[6, 8], [1, 4], [4, 5]]',
      steps: [
        'Sort -> [[1, 4], [4, 5], [6, 8]].',
        'merged = [[1, 4]].',
        'Next [4, 5]: 4 <= 4 (touching/overlapping!) -> extend end = max(4, 5) = 5 -> merged = [[1, 5]].',
        'Next [6, 8]: 6 > 5 -> append -> merged = [[1, 5], [6, 8]].',
      ],
    },
    complexity: {
      time: 'O(n log n)',
      timeWhy: 'Dominated by sorting n intervals; merging scan is O(n).',
      space: 'O(n)',
      spaceWhy: 'Stores the merged interval output list.',
    },
    hints: ['Check `start <= merged[-1][1]` (inclusive `<=` so touching intervals like `[1,4]` and `[4,5]` merge).'],
    solutionApproach: 'Sort O(n log n) + single linear merge scan.',
    referenceSolutionPython: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda pair: (pair[0], pair[1]))
    merged: list[list[int]] = []

    for start, end in intervals:
        if not merged or start > merged[-1][1]:
            merged.append([start, end])
        else:
            merged[-1][1] = max(merged[-1][1], end)

    return merged


if __name__ == "__main__":
    print(merge_intervals([[1, 3], [2, 6], [8, 10], [15, 18]]))`,
    relatedProblemIds: ['cp-14-koko-bananas', 'cp-17-kth-largest'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe', 'Accenture'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-19-number-of-islands',
    title: 'Number of Islands in Grid',
    difficulty: 'Medium',
    dsaCategory: 'Greedy & Graphs',
    topicTags: ['Graph', 'DFS', 'BFS', 'Grid'],
    weekNumber: 15,
    description:
      'Given a 2D binary grid of `"1"` (land) and `"0"` (water), count the total number of distinct 4-directionally connected islands.',
    inputOutputSpec: {
      inputFormat: '2D grid `grid[R][C]` of `"1"` and `"0"` characters.',
      outputFormat: 'Integer count of connected islands.',
    },
    constraints: ['1 <= rows, cols <= 300'],
    examples: [
      { input: '11000\n11000\n00100\n00011', output: '3', explanation: 'Three separated land groups exist.' },
    ],
    understanding: {
      whatItAsks:
        'Count connected components inside a 2D grid graph where edges connect horizontal/vertical land neighbors.',
      patternName: 'Grid Flood Fill (BFS / DFS Connected Components)',
      howToApproach:
        'Scan every cell. Whenever you hit `"1"`, increment `islands += 1` and run iterative BFS to mark all connected `"1"`s as visited (`"0"`).',
      howToIdentify:
        'Matrix flood-fill, shortest path in a maze, or rotting oranges problems are implicit 4-neighbor graphs.',
    },
    approaches: {
      bruteForce:
        'Build an explicit adjacency list of size R*C, then run DFS (`O(R*C)` memory overhead).',
      optimized:
        'Walk the grid in place; run iterative BFS using `collections.deque` whenever unvisited land is spotted.',
      whyBetter:
        'Iterative BFS never hits Python recursion limits even on a 300x300 snake-shaped island.',
    },
    dryRun: {
      sampleInput: 'grid = [["1","1","0"], ["0","1","0"], ["0","0","1"]]',
      steps: [
        '(0,0)="1": count=1, BFS visits (0,0) -> (0,1) -> (1,1) and marks them "0".',
        'Continue scan across row 0..2: (2,2)="1" -> count=2, BFS sinks (2,2).',
        'Return count = 2.',
      ],
    },
    complexity: {
      time: 'O(R * C)',
      timeWhy: 'Each grid cell is visited at most once in the outer scan and once during BFS.',
      space: 'O(min(R, C)) to O(R * C)',
      spaceWhy: 'Queue holds at most cells on the BFS frontier.',
    },
    hints: ['Mark `grid[nr][nc] = "0"` immediately when pushing onto the queue (not after popping) to prevent duplicate pushes!'],
    solutionApproach: 'Scan every cell; when seeing `"1"`, increment count and sink component with BFS.',
    referenceSolutionPython: `from collections import deque


def count_islands(grid: list[list[str]]) -> int:
    if not grid:
        return 0

    rows, cols = len(grid), len(grid[0])
    islands = 0

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == "1":
                islands += 1
                grid[r][c] = "0"  # Mark visited immediately
                queue = deque([(r, c)])

                while queue:
                    cr, cc = queue.popleft()
                    for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        nr, nc = cr + dr, cc + dc
                        if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1":
                            grid[nr][nc] = "0"
                            queue.append((nr, nc))

    return islands`,
    relatedProblemIds: ['cp-16-tree-level-order', 'cp-20-dijkstra-shortest'],
    companies: ['Amazon', 'Google', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-20-dijkstra-shortest',
    title: 'Network Delay Time (Dijkstra)',
    difficulty: 'Hard',
    dsaCategory: 'Greedy & Graphs',
    topicTags: ['Dijkstra', 'Heap', 'Shortest Path'],
    weekNumber: 16,
    description:
      'Given `n` directed nodes (0..n-1), weighted edges `(u, v, w)` with `w >= 0`, and source node `src`, find the minimum time required for all nodes to receive the signal from `src`, or `-1` if any node is unreachable.',
    inputOutputSpec: {
      inputFormat: '`n`, list of `(u, v, w)` directed edges, and `src`.',
      outputFormat: 'Maximum shortest-path distance across all nodes, or `-1`.',
    },
    constraints: ['1 <= n <= 1000', '0 <= w <= 10^4'],
    examples: [
      { input: 'n = 4, src = 1, edges = [(1,0,1), (1,2,1), (2,3,1)]', output: '2', explanation: 'Node 3 is farthest at cost 1 + 1 = 2.' },
    ],
    understanding: {
      whatItAsks:
        'Compute single-source shortest paths in a non-negative weighted directed graph and take the slowest reachable arrival time.',
      patternName: "Dijkstra's Shortest Path with Min-Heap",
      howToApproach:
        'Initialize `dist = [inf] * n` with `dist[src] = 0`. Push `(0, src)` to `heapq`. Always pop the node with smallest tentative distance, skip stale entries (`d > dist[u]`), and relax outgoing edges.',
      howToIdentify:
        'Non-negative weighted graph + shortest distance/time always uses Dijkstra; unweighted uses plain BFS.',
    },
    approaches: {
      bruteForce:
        'Bellman-Ford relaxing every edge V - 1 times (`O(V * E)`). Works even with negative weights, but slower for large sparse graphs.',
      optimized:
        'Lazy-deletion min-heap Dijkstra processes each edge relaxation in `O(log V)` time.',
      whyBetter:
        'Runs in `O((V + E) log V)` instead of `O(V * E)` on sparse weighted graphs.',
    },
    dryRun: {
      sampleInput: 'n=4, src=1, edges=(1->0,1), (1->2,1), (2->3,1)',
      steps: [
        'dist = [inf, 0, inf, inf], pq = [(0, 1)].',
        'Pop (0, 1): relax 0 -> dist[0]=1, relax 2 -> dist[2]=1. pq=[(1,0), (1,2)].',
        'Pop (1, 0): no outgoing edges.',
        'Pop (1, 2): relax 3 -> dist[3]=2. pq=[(2,3)].',
        'Pop (2, 3): done. max(dist) = max(1, 0, 1, 2) = 2.',
      ],
    },
    complexity: {
      time: 'O((V + E) log V)',
      timeWhy: 'Up to E heap insertions and pops take O(log V) each.',
      space: 'O(V + E)',
      spaceWhy: 'Adjacency list stores E edges and distance/heap arrays use O(V + E).',
    },
    hints: ['Skip outdated heap pairs using `if d > dist[u]: continue`!'],
    solutionApproach: 'Dijkstra with `heapq` in O((V + E) log V) time.',
    referenceSolutionPython: `import heapq


def network_delay_time(n: int, edges: list[tuple[int, int, int]], src: int) -> int:
    graph: list[list[tuple[int, int]]] = [[] for _ in range(n)]
    for u, v, weight in edges:
        graph[u].append((v, weight))

    dist = [float("inf")] * n
    dist[src] = 0
    pq: list[tuple[int, int]] = [(0, src)]

    while pq:
        curr_dist, u = heapq.heappop(pq)
        if curr_dist > dist[u]:
            continue  # Ignore outdated entry

        for v, w in graph[u]:
            if curr_dist + w < dist[v]:
                dist[v] = curr_dist + w
                heapq.heappush(pq, (dist[v], v))

    slowest = max(dist)
    return -1 if slowest == float("inf") else int(slowest)`,
    relatedProblemIds: ['cp-17-kth-largest', 'cp-19-number-of-islands'],
    companies: ['Google', 'Amazon', 'Microsoft'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-21-house-robber',
    title: 'House Robber (Max Non-Adjacent Sum)',
    difficulty: 'Medium',
    dsaCategory: 'Dynamic Programming',
    topicTags: ['1D DP', 'Arrays'],
    weekNumber: 17,
    description:
      'Given an array of non-negative integers representing money in each house along a street, return the maximum total money you can collect without picking two adjacent houses.',
    inputOutputSpec: {
      inputFormat: 'List of non-negative integers `nums`.',
      outputFormat: 'Maximum non-adjacent subset sum.',
    },
    constraints: ['1 <= n <= 10^4'],
    examples: [
      { input: '[2, 7, 9, 3, 1]', output: '12', explanation: 'Pick houses 0 (2), 2 (9), and 4 (1) -> 2 + 9 + 1 = 12.' },
    ],
    understanding: {
      whatItAsks:
        'Make a binary pick/skip choice at every house with a neighbor exclusion constraint.',
      patternName: '1D Rolling Dynamic Programming',
      howToApproach:
        'At house `i`, you either skip it (`dp[i - 1]`) or rob it plus best up to `i - 2` (`dp[i - 2] + nums[i]`). Take `max`.',
      howToIdentify:
        'Optimal value over a linear sequence where choices depend only on the previous 1 or 2 steps.',
    },
    approaches: {
      bruteForce:
        'Try all non-adjacent subsets recursively (`O(2^n)` exponential blowup).',
      optimized:
        'Track only the previous two DP states `prev2, prev1 = prev1, max(prev1, prev2 + x)` in O(1) space.',
      whyBetter:
        'Eliminates both exponential time and the O(n) DP table.',
    },
    dryRun: {
      sampleInput: 'nums = [2, 7, 9, 3, 1]',
      steps: [
        'Init: prev2 = 0, prev1 = 0.',
        'x=2: max(0, 0+2)=2 -> prev2=0, prev1=2.',
        'x=7: max(2, 0+7)=7 -> prev2=2, prev1=7.',
        'x=9: max(7, 2+9)=11 -> prev2=7, prev1=11.',
        'x=3: max(11, 7+3)=11 -> prev2=11, prev1=11.',
        'x=1: max(11, 11+1)=12 -> return 12.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'Single pass updating two scalar states per item.',
      space: 'O(1)',
      spaceWhy: 'Rolling variables replace a full O(n) DP list.',
    },
    hints: ['Write `prev2, prev1 = prev1, max(prev1, prev2 + x)` using simultaneous Python unpacking.'],
    solutionApproach: 'O(n) time, O(1) space rolling 1D DP.',
    referenceSolutionPython: `def rob_houses(nums: list[int]) -> int:
    prev2 = 0  # Best sum up to index i - 2
    prev1 = 0  # Best sum up to index i - 1

    for money in nums:
        best_here = max(prev1, prev2 + money)
        prev2 = prev1
        prev1 = best_here

    return prev1


if __name__ == "__main__":
    print(rob_houses([2, 7, 9, 3, 1]))  # Output: 12`,
    relatedProblemIds: ['cp-09-kadane-max-subarray', 'cp-22-coin-change'],
    companies: ['Amazon', 'Microsoft', 'Google', 'Adobe', 'TCS'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-22-coin-change',
    title: 'Minimum Coins for Amount',
    difficulty: 'Medium',
    dsaCategory: 'Dynamic Programming',
    topicTags: ['1D DP', 'Unbounded Knapsack'],
    weekNumber: 17,
    description:
      'Given coin denominations `coins` and a target `amount`, compute the fewest coins needed to sum to `amount` (with unlimited supply of each coin), or `-1` if impossible.',
    inputOutputSpec: {
      inputFormat: 'Coin list `coins` and integer `amount`.',
      outputFormat: 'Minimum coin count, or `-1`.',
    },
    constraints: ['1 <= n <= 12', '0 <= amount <= 10^4'],
    examples: [
      { input: 'coins = [1, 2, 5], amount = 11', output: '3', explanation: '11 = 5 + 5 + 1.' },
    ],
    understanding: {
      whatItAsks:
        'Find the shortest combination summing to `amount` when greedy largest-coin-first can fail.',
      patternName: 'Bottom-Up Unbounded Knapsack DP',
      howToApproach:
        'Let `dp[a]` = minimum coins for value `a`. Seed `dp[0] = 0` and all others to `amount + 1`. For every amount `a = 1..amount` and coin `c <= a`, update `dp[a] = min(dp[a], 1 + dp[a - c])`.',
      howToIdentify:
        'Counting ways or finding min/max items to hit a target sum with unlimited reuse.',
    },
    approaches: {
      bruteForce:
        'Top-down recursion without memoization tries every coin branch repeatedly (`O(n^amount)`). Greedy fails e.g. coins `[1, 3, 4]`, amount `6` (`3+3=2` vs `4+1+1=3`).',
      optimized:
        'Bottom-up 1D DP computes each sub-amount `1..amount` once.',
      whyBetter:
        'Guaranteed optimal answer in `O(amount * len(coins))` time.',
    },
    dryRun: {
      sampleInput: 'coins = [1, 2, 5], amount = 6',
      steps: [
        'dp = [0, 7, 7, 7, 7, 7, 7].',
        'dp[1] = 1 (coin 1). dp[2] = 1 (coin 2). dp[3] = 2 (2+1).',
        'dp[4] = 2 (2+2). dp[5] = 1 (coin 5).',
        'dp[6] = min(1+dp[5], 1+dp[4], 1+dp[1]) = min(2, 3, 2) = 2 -> return 2.',
      ],
    },
    complexity: {
      time: 'O(amount * len(coins))',
      timeWhy: 'Outer loop runs `amount` times, inner loop tries up to 12 coins.',
      space: 'O(amount)',
      spaceWhy: 'Single 1D array of length `amount + 1`.',
    },
    hints: ['Use sentinel `amount + 1` instead of `float("inf")` so integer comparisons stay fast and clean.'],
    solutionApproach: 'Bottom-up `dp[a] = min(dp[a], 1 + dp[a - c])` in O(amount * n).',
    referenceSolutionPython: `def min_coins(coins: list[int], amount: int) -> int:
    sentinel = amount + 1
    dp = [sentinel] * (amount + 1)
    dp[0] = 0

    for current_amount in range(1, amount + 1):
        for coin in coins:
            if coin <= current_amount:
                dp[current_amount] = min(dp[current_amount], 1 + dp[current_amount - coin])

    return -1 if dp[amount] > amount else dp[amount]


if __name__ == "__main__":
    print(min_coins([1, 2, 5], 11))  # Output: 3`,
    relatedProblemIds: ['cp-21-house-robber', 'cp-23-lcs-length'],
    companies: ['Amazon', 'Microsoft', 'Google', 'Adobe', 'Infosys'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-23-lcs-length',
    title: 'Longest Common Subsequence Length',
    difficulty: 'Medium',
    dsaCategory: 'Dynamic Programming',
    topicTags: ['2D DP', 'Strings'],
    weekNumber: 18,
    description:
      'Given two strings `s1` and `s2`, return the length of their longest common subsequence (characters appearing in the same relative order, not necessarily contiguous).',
    inputOutputSpec: {
      inputFormat: 'Two strings `s1` and `s2`.',
      outputFormat: 'Integer length of the LCS.',
    },
    constraints: ['1 <= len(s1), len(s2) <= 1000'],
    examples: [
      { input: 's1 = "abcde", s2 = "ace"', output: '3', explanation: '"ace" appears inside both strings.' },
    ],
    understanding: {
      whatItAsks:
        'Align two sequences to maximize shared characters in order while allowing deletions.',
      patternName: '2D Grid / Dual-String Dynamic Programming',
      howToApproach:
        'Compare `s1[i]` and `s2[j]`: if they match, score `1 + lcs(i+1, j+1)`; if they differ, branch `max(lcs(i+1, j), lcs(i, j+1))`.',
      howToIdentify:
        'Comparing two strings/sequences character-by-character (LCS, diff, Edit Distance) maps to a 2D DP table `(i, j)`.',
    },
    approaches: {
      bruteForce:
        'Generate all `2^m` subsequences of `s1` and test if each exists inside `s2` (`O(n * 2^m)`).',
      optimized:
        'Bottom-up DP table compressed into two 1D rows of size `n + 1` (`O(m * n)` time, `O(n)` memory).',
      whyBetter:
        'Eliminates exponential subsequence branching and shrinks space from `m * n` to a single row.',
    },
    dryRun: {
      sampleInput: 's1 = "abc", s2 = "ac"',
      steps: [
        'Bottom-up backwards from i=2..0, j=1..0.',
        'i=2 ("c"): matches j=1 ("c") -> ndp[1]=1, ndp[0]=1.',
        'i=1 ("b"): no match with "a" or "c" -> carries 1 down.',
        'i=0 ("a"): matches j=0 ("a") -> ndp[0] = 1 + dp[1] = 2 -> return 2.',
      ],
    },
    complexity: {
      time: 'O(m * n)',
      timeWhy: 'Every pair of indices `(i, j)` is evaluated once.',
      space: 'O(n)',
      spaceWhy: 'Rolling 1D rows store only the current and next row.',
    },
    hints: ['Keep an extra zero-padded column/row at index `n` and `m` to eliminate boundary `if` checks.'],
    solutionApproach: 'Space-optimized 2D DP in O(m * n) time and O(n) space.',
    referenceSolutionPython: `def longest_common_subsequence(s1: str, s2: str) -> int:
    m, n = len(s1), len(s2)
    next_row = [0] * (n + 1)

    for i in range(m - 1, -1, -1):
        curr_row = [0] * (n + 1)
        for j in range(n - 1, -1, -1):
            if s1[i] == s2[j]:
                curr_row[j] = 1 + next_row[j + 1]
            else:
                curr_row[j] = max(next_row[j], curr_row[j + 1])
        next_row = curr_row

    return next_row[0]


if __name__ == "__main__":
    print(longest_common_subsequence("abcde", "ace"))  # Output: 3`,
    relatedProblemIds: ['cp-24-edit-distance', 'cp-22-coin-change'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-24-edit-distance',
    title: 'Edit Distance (Levenshtein)',
    difficulty: 'Hard',
    dsaCategory: 'Dynamic Programming',
    topicTags: ['2D DP', 'Strings'],
    weekNumber: 18,
    description:
      'Given two strings `word1` and `word2`, return the minimum number of character insertions, deletions, or replacements required to transform `word1` into `word2`.',
    inputOutputSpec: {
      inputFormat: 'Two strings `word1` and `word2`.',
      outputFormat: 'Minimum edit operation count.',
    },
    constraints: ['0 <= len(word1), len(word2) <= 500'],
    examples: [
      { input: 'word1 = "horse", word2 = "ros"', output: '3', explanation: 'horse -> rorse (replace h->r) -> rose (delete r) -> ros (delete e).' },
    ],
    understanding: {
      whatItAsks:
        'Find the cheapest alignment cost between two strings under 3 single-character edit rules.',
      patternName: '2D String Alignment DP',
      howToApproach:
        'Let `dp[i][j]` be min edits to convert `word1[i:]` to `word2[j:]`. Match -> `dp[i+1][j+1]`. Mismatch -> `1 + min(delete: dp[i+1][j], insert: dp[i][j+1], replace: dp[i+1][j+1])`.',
      howToIdentify:
        'Spell-check distance, string transformation cost, and sequence alignment problems.',
    },
    approaches: {
      bruteForce:
        'Try all 3 operations recursively at each mismatch (`O(3^(m+n))`). Completely infeasible past length 15.',
      optimized:
        'Fill an `(m + 1) x (n + 1)` bottom-up DP grid using base cases along the last row and column.',
      whyBetter:
        'Eliminates overlapping subproblem explosion, solving length-500 pairs in milliseconds.',
    },
    dryRun: {
      sampleInput: 'word1 = "ab", word2 = "a"',
      steps: [
        'Base row/col: dp[2][1]=0, dp[1][1]=1, dp[0][1]=2, dp[2][0]=1.',
        'i=1 ("b"), j=0 ("a"): mismatch -> 1 + min(dp[2][0]=1, dp[1][1]=1, dp[2][1]=0) = 1.',
        'i=0 ("a"), j=0 ("a"): match! -> dp[0][0] = dp[1][1] = 1 -> return 1 (delete "b").',
      ],
    },
    complexity: {
      time: 'O(m * n)',
      timeWhy: 'Fills each cell of the `(m+1) x (n+1)` table once.',
      space: 'O(m * n)',
      spaceWhy: 'Stores the 2D table (can be further compressed to O(n) rolling rows).',
    },
    hints: ['Base cases: transforming empty `word1[m:]` into `word2[j:]` takes `n - j` insertions; the reverse takes `m - i` deletions.'],
    solutionApproach: '2D DP table of size `(m+1) x (n+1)` in O(m * n) time.',
    referenceSolutionPython: `def edit_distance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]

    # Base cases: converting to/from an empty suffix
    for i in range(m + 1):
        dp[i][n] = m - i
    for j in range(n + 1):
        dp[m][j] = n - j

    for i in range(m - 1, -1, -1):
        for j in range(n - 1, -1, -1):
            if word1[i] == word2[j]:
                dp[i][j] = dp[i + 1][j + 1]
            else:
                dp[i][j] = 1 + min(
                    dp[i + 1][j],     # Delete word1[i]
                    dp[i][j + 1],     # Insert word2[j]
                    dp[i + 1][j + 1]  # Replace word1[i] with word2[j]
                )

    return dp[0][0]


if __name__ == "__main__":
    print(edit_distance("horse", "ros"))  # Output: 3`,
    relatedProblemIds: ['cp-23-lcs-length', 'cp-22-coin-change'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-25-single-number-xor',
    title: 'Single Non-Duplicate via XOR',
    difficulty: 'Easy',
    dsaCategory: 'Tries & Bit Manipulation',
    topicTags: ['Bit Manipulation', 'XOR'],
    weekNumber: 19,
    description:
      'Given a non-empty array of integers where every element appears twice except for one unique integer, find that single element in O(n) time and O(1) extra space.',
    inputOutputSpec: {
      inputFormat: 'List `nums` where every number repeats twice except one.',
      outputFormat: 'The single unique integer.',
    },
    constraints: ['1 <= n <= 10^5'],
    examples: [
      { input: '[4, 1, 2, 1, 2]', output: '4', explanation: '1 ^ 1 = 0 and 2 ^ 2 = 0, leaving 4 ^ 0 = 4.' },
    ],
    understanding: {
      whatItAsks:
        'Identify the lone unpaired number without sorting or using extra hash-set memory.',
      patternName: 'XOR Bit Cancellation',
      howToApproach:
        'Bitwise XOR obeys two crucial identities: `a ^ a == 0` and `a ^ 0 == a`, plus commutativity/associativity. XORing the entire list cancels every twin pair to `0`!',
      howToIdentify:
        '"Every element appears twice except one" + strict O(1) space constraint.',
    },
    approaches: {
      bruteForce:
        'Count frequencies in a dictionary or sort adjacent pairs (`O(n)` extra space or `O(n log n)` time).',
      optimized:
        'Accumulate `ans ^= x` across all items.',
      whyBetter:
        'Single linear pass with zero auxiliary collections (`O(1)` space).',
    },
    dryRun: {
      sampleInput: 'nums = [4, 1, 2, 1, 2]',
      steps: [
        'Start: ans = 0.',
        'ans = 0 ^ 4 = 4 -> 4 ^ 1 = 5 -> 5 ^ 2 = 7 -> 7 ^ 1 = 6 -> 6 ^ 2 = 4.',
        'Return 4.',
      ],
    },
    complexity: {
      time: 'O(n)',
      timeWhy: 'One XOR operation per array element.',
      space: 'O(1)',
      spaceWhy: 'Only a single accumulator integer is maintained.',
    },
    hints: ['Remember `x ^ x == 0` regardless of element ordering!'],
    solutionApproach: 'XOR self-cancels duplicate pairs in O(n) time, O(1) space.',
    referenceSolutionPython: `def find_single_number(nums: list[int]) -> int:
    accumulator = 0
    for num in nums:
        # Twin elements cancel to 0; the unique element remains
        accumulator ^= num
    return accumulator


if __name__ == "__main__":
    print(find_single_number([4, 1, 2, 1, 2]))  # Output: 4`,
    relatedProblemIds: ['cp-01-sum-digits', 'cp-04-two-sum'],
    companies: ['Amazon', 'TCS', 'Wipro', 'Cognizant', 'Capgemini', 'Accenture'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
  {
    id: 'cp-26-trie-prefix-count',
    title: 'Trie Prefix Query Counter',
    difficulty: 'Medium',
    dsaCategory: 'Tries & Bit Manipulation',
    topicTags: ['Trie', 'Strings'],
    weekNumber: 19,
    description:
      'Given a dictionary of `n` words and `q` prefix query strings, return for each prefix how many dictionary words start with that prefix.',
    inputOutputSpec: {
      inputFormat: 'List of dictionary `words` and list of `queries`.',
      outputFormat: 'List of match counts corresponding to each prefix.',
    },
    constraints: ['1 <= n, q <= 2000'],
    examples: [
      { input: 'words = ["apple", "app", "banana"], queries = ["app", "ba"]', output: '[2, 1]', explanation: '"apple" and "app" start with "app"; "banana" starts with "ba".' },
    ],
    understanding: {
      whatItAsks:
        'Answer multiple prefix-membership frequency queries much faster than scanning the entire dictionary per query.',
      patternName: 'Prefix Trie with Pass-Count Augmentation',
      howToApproach:
        'Build a character tree (Trie) storing `pass_count` on every node. During word insertion, increment `node.pass_count += 1` along each visited edge. A query simply walks the prefix path and reads `node.pass_count`.',
      howToIdentify:
        'Autocomplete, prefix counting, and dictionary wildcard queries always point to a Trie.',
    },
    approaches: {
      bruteForce:
        'For every query, scan all n words using `.startswith(prefix)` (`O(q * n * L)`).',
      optimized:
        'Insert all words once into a Trie (`O(n * L)`), then answer each query in `O(|prefix|)` independent of dictionary size `n`!',
      whyBetter:
        'Query cost drops from scanning thousands of words to walking just the prefix length.',
    },
    dryRun: {
      sampleInput: 'words = ["apple", "app", "banana"], query = "app"',
      steps: [
        'Insert "apple": root -> a(1) -> p(1) -> p(1) -> l(1) -> e(1).',
        'Insert "app": root -> a(2) -> p(2) -> p(2).',
        'Insert "banana": root -> b(1) -> a(1) -> ...',
        'Query "app": walk a -> p -> p -> read pass_count = 2 -> return 2.',
      ],
    },
    complexity: {
      time: 'O(N * L + sum(|query|))',
      timeWhy: 'Building inserts total characters across dictionary; each query traverses only its prefix.',
      space: 'O(total characters across words)',
      spaceWhy: 'Shared prefixes reuse common Trie nodes.',
    },
    hints: ['Store `pass_count` on each node during insertion instead of running a subtree DFS at query time!'],
    solutionApproach: 'Prefix Trie storing `pass_count` per node answers each query in O(|prefix|).',
    referenceSolutionPython: `class TrieNode:
    def __init__(self):
        self.children: dict[str, TrieNode] = {}
        self.pass_count: int = 0


class PrefixTrie:
    def __init__(self):
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        curr = self.root
        for ch in word:
            if ch not in curr.children:
                curr.children[ch] = TrieNode()
            curr = curr.children[ch]
            curr.pass_count += 1

    def count_prefix(self, prefix: str) -> int:
        curr = self.root
        for ch in prefix:
            if ch not in curr.children:
                return 0
            curr = curr.children[ch]
        return curr.pass_count


def count_words_with_prefixes(words: list[str], queries: list[str]) -> list[int]:
    trie = PrefixTrie()
    for w in words:
        trie.insert(w)
    return [trie.count_prefix(q) for q in queries]`,
    relatedProblemIds: ['cp-05-valid-anagram', 'cp-08-longest-unique-substr'],
    companies: ['Google', 'Amazon', 'Microsoft', 'Adobe'],
    companyOrigin: 'original_company_style',
    sourceNote: ORIGINAL_NOTE,
  },
];

export function getCodingProblemById(id: string): CodingProblem | undefined {
  return PLACEMENT_PROBLEMS.find((p) => p.id === id);
}
