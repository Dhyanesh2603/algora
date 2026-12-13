import { TraceBuilder } from '../emitter';
import { AlgorithmDefinition, Language } from '../types';

function makeCode(
  python: string[],
  cpp: string[],
  java: string[],
  rust: string[],
  javascript: string[]
): Record<Language, string[]> {
  return { python, cpp, java, rust, javascript };
}

function toBits(n: number, width: number): number[] {
  const mask = (1 << width) - 1;
  const v = ((n % (mask + 1)) + (mask + 1)) % (mask + 1);
  return Array.from({ length: width }, (_, i) => (v >> (width - 1 - i)) & 1);
}

const DEFAULT_HULL_POINTS = [
  { x: 48, y: 10 },
  { x: 82, y: 22 },
  { x: 62, y: 38 },
  { x: 90, y: 54 },
  { x: 72, y: 78 },
  { x: 52, y: 88 },
  { x: 34, y: 64 },
  { x: 20, y: 80 },
  { x: 10, y: 48 },
  { x: 18, y: 22 },
  { x: 44, y: 46 },
  { x: 66, y: 58 },
  { x: 32, y: 34 },
  { x: 78, y: 42 },
];

export const STRINGS_BITS_MATH_GEO_ALGORITHMS: AlgorithmDefinition[] = [
  // Category 15: Strings — KMP Pattern Matching
  {
    id: 'kmp-search',
    name: 'KMP Pattern Matching',
    category: 'strings',
    shortDesc: 'Uses a precomputed Longest Prefix-Suffix (LPS) table so mismatches never rewind the text pointer.',
    intuition: 'When a mismatch happens after matching k characters, LPS tells us the exact longest border we already matched—jumping the pattern smartly.',
    visualKind: 'string',
    complexity: {
      best: 'O(n + m)',
      average: 'O(n + m)',
      worst: 'O(n + m)',
      space: 'O(m)',
      curveClass: 'O(n)',
      note: 'Text index i moves strictly forward—eliminating O(n · m) worst-case backtracking.',
    },
    inputConfig: {
      type: 'stringPair',
      maxLen: 32,
      patternMustFit: true,
      defaultDisplay: 'ABABDABACDABABCABAB | ABABCAB',
      placeholder: 'ABABDABACDABABCABAB | ABABCAB',
      helperText: 'Format: "TEXT | PATTERN" (up to 32 characters)',
    },
    code: makeCode(
      [
        'def kmp_search(text, pat):',
        '  lps = build_lps(pat); i = j = 0',
        '  while i < len(text):',
        '    if text[i] == pat[j]: i += 1; j += 1',
        '    if j == len(pat): matches.append(i - j); j = lps[j - 1]',
        '    elif i < len(text) and text[i] != pat[j]:',
        '      j = lps[j - 1] if j > 0 else 0',
        '      if j == 0: i += 1',
      ],
      [
        'vector<int> kmp(string& t, string& p) {',
        '  auto lps = buildLPS(p); int i = 0, j = 0;',
        '  while (i < t.size()) {',
        '    if (t[i] == p[j]) { i++; j++; }',
        '    if (j == p.size()) { res.push_back(i - j); j = lps[j - 1]; }',
        '    else if (i < t.size() && t[i] != p[j]) {',
        '      if (j != 0) j = lps[j - 1];',
        '      else i++; } } }',
      ],
      [
        'List<Integer> kmp(String t, String p) {',
        '  int[] lps = buildLPS(p); int i = 0, j = 0;',
        '  while (i < t.length()) {',
        '    if (t.charAt(i) == p.charAt(j)) { i++; j++; }',
        '    if (j == p.length()) { res.add(i - j); j = lps[j - 1]; }',
        '    else if (i < t.length() && t.charAt(i) != p.charAt(j)) {',
        '      if (j != 0) j = lps[j - 1];',
        '      else i++; } } }',
      ],
      [
        'fn kmp(t: &[u8], p: &[u8]) -> Vec<usize> {',
        '  let lps = build_lps(p); let (mut i, mut j) = (0, 0);',
        '  while i < t.len() {',
        '    if t[i] == p[j] { i += 1; j += 1; }',
        '    if j == p.len() { res.push(i - j); j = lps[j - 1]; }',
        '    else if i < t.len() && t[i] != p[j] {',
        '      if j != 0 { j = lps[j - 1]; } else { i += 1; } } } res }',
      ],
      [
        'function kmpSearch(t, p) {',
        '  const lps = buildLPS(p); let i = 0, j = 0;',
        '  while (i < t.length) {',
        '    if (t[i] === p[j]) { i++; j++; }',
        '    if (j === p.length) { res.push(i - j); j = lps[j - 1]; }',
        '    else if (i < t.length && t[i] !== p[j]) {',
        '      if (j !== 0) j = lps[j - 1];',
        '      else i++; } } }',
      ]
    ),
    run(input) {
      const text = (input.text ?? 'ABABDABACDABABCABAB').toUpperCase();
      const pat = (input.pattern ?? 'ABABCAB').toUpperCase();
      const lps = Array(pat.length).fill(0);
      for (let i = 1, len = 0; i < pat.length; ) {
        if (pat[i] === pat[len]) lps[i++] = ++len;
        else if (len > 0) len = lps[len - 1];
        else lps[i++] = 0;
      }

      const tb = new TraceBuilder(240);
      const found: number[] = [];
      let i = 0;
      let j = 0;

      tb.init({
        line: 2,
        what: `Built LPS table for "${pat}": [${lps.join(', ')}]`,
        why: 'LPS[k] stores the longest proper prefix of pat[0..k] that is also a suffix.',
        next: 'Scan text left-to-right without ever stepping i backward.',
        variables: { i: 0, j: 0, lps: lps.join(',') },
        state: {
          kind: 'string',
          text,
          pattern: pat,
          textOffset: 0,
          auxTable: { label: 'LPS Table', values: [...lps] },
          foundOffsets: [],
        },
      });

      while (i < text.length) {
        if (text[i] === pat[j]) {
          const offset = i - j;
          const matchIndices = Array.from({ length: j + 1 }, (_, k) => offset + k);
          tb.compare({
            line: 4,
            what: `Match text[${i}] == pat[${j}] ('${text[i]}')`,
            why: 'Characters agree; extend matched prefix length to ' + (j + 1) + '.',
            next: j + 1 === pat.length ? `Full pattern match at index ${offset}!` : `Compare next pair (${i + 1}, ${j + 1}).`,
            variables: { i, j, char: text[i], matchedLen: j + 1 },
            state: {
              kind: 'string',
              text,
              pattern: pat,
              textOffset: offset,
              compareIndex: i,
              matchIndices,
              auxTable: { label: 'LPS Table', values: [...lps], activeIndex: j },
              foundOffsets: [...found],
            },
          });
          i++;
          j++;
          if (j === pat.length) {
            found.push(i - j);
            tb.mark({
              line: 5,
              what: `Pattern "${pat}" found at offset ${i - j}!`,
              why: `All ${pat.length} characters matched; fallback j -> lps[${j - 1}] = ${lps[j - 1]}.`,
              next: i < text.length ? 'Continue scanning for additional matches.' : 'End of text reached.',
              variables: { matchAt: i - j, totalMatches: found.length },
              state: {
                kind: 'string',
                text,
                pattern: pat,
                textOffset: i - j,
                matchIndices: Array.from({ length: pat.length }, (_, k) => i - j + k),
                auxTable: { label: 'LPS Table', values: [...lps], activeIndex: j - 1 },
                foundOffsets: [...found],
              },
            });
            j = lps[j - 1];
          }
        } else {
          const offset = i - j;
          const nextJ = j > 0 ? lps[j - 1] : 0;
          tb.compare({
            line: 7,
            what: `Mismatch text[${i}] ('${text[i]}') != pat[${j}] ('${pat[j]}')`,
            why: j > 0 ? `Consult lps[${j - 1}] = ${nextJ}: keep i=${i} and shift pattern cleanly!` : 'j is 0, so advance text pointer i.',
            next: j > 0 ? `Resume at j = ${nextJ} without re-reading matched prefix.` : `Move to text[${i + 1}].`,
            variables: { i, j, fallbackJ: nextJ },
            state: {
              kind: 'string',
              text,
              pattern: pat,
              textOffset: offset,
              mismatchIndex: i,
              matchIndices: Array.from({ length: j }, (_, k) => offset + k),
              auxTable: { label: 'LPS Table', values: [...lps], activeIndex: Math.max(0, j - 1) },
              foundOffsets: [...found],
            },
          });
          if (j > 0) j = lps[j - 1];
          else i++;
        }
      }

      tb.complete({
        line: 5,
        what: found.length ? `KMP finished — matches at offset(s): [${found.join(', ')}]` : 'KMP finished — pattern not found',
        why: 'Linear O(n + m) scan completed with zero text pointer rewinds.',
        next: 'Explore Rabin-Karp or test any TEXT | PATTERN in Custom Input.',
        variables: { matches: found.length ? found.join(', ') : 'none' },
        state: {
          kind: 'string',
          text,
          pattern: pat,
          textOffset: found[0] ?? 0,
          auxTable: { label: 'LPS Table', values: [...lps] },
          foundOffsets: [...found],
        },
      });
      return tb.build();
    },
  },

  // Category 15: Rabin-Karp Rolling Hash
  {
    id: 'rabin-karp',
    name: 'Rabin-Karp Rolling Hash',
    category: 'strings',
    shortDesc: 'Hashes each text window in O(1) rolling time and only compares characters when hashes match.',
    intuition: 'Instead of comparing every character at every offset, slide a numeric fingerprint across the text in constant time.',
    visualKind: 'string',
    complexity: {
      best: 'O(n + m)',
      average: 'O(n + m)',
      worst: 'O(n · m)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Ideal for multi-pattern search and plagiarism detection.',
    },
    inputConfig: {
      type: 'stringPair',
      maxLen: 32,
      patternMustFit: true,
      defaultDisplay: 'VISUALALGORITHMFLOW | RITHM',
      placeholder: 'VISUALALGORITHMFLOW | RITHM',
      helperText: 'Format: "TEXT | PATTERN" (up to 32 characters)',
    },
    code: makeCode(
      [
        'def rabin_karp(text, pat):',
        '  p_hash = poly_hash(pat); w_hash = poly_hash(text[:m])',
        '  for s in range(len(text) - m + 1):',
        '    if w_hash == p_hash and text[s:s+m] == pat:',
        '      matches.append(s)',
        '    w_hash = roll_hash(w_hash, text[s], text[s+m])',
      ],
      [
        'vector<int> rabinKarp(string& t, string& p) {',
        '  int ph = hash(p), wh = hash(t.substr(0, m));',
        '  for (int s = 0; s <= n - m; ++s) {',
        '    if (wh == ph && t.substr(s, m) == p) res.push_back(s);',
        '    wh = roll(wh, t[s], t[s + m]); } }',
      ],
      [
        'List<Integer> rabinKarp(String t, String p) {',
        '  int ph = hash(p), wh = hash(t.substring(0, m));',
        '  for (int s = 0; s <= n - m; s++) {',
        '    if (wh == ph && t.substring(s, s+m).equals(p)) res.add(s);',
        '    wh = roll(wh, t.charAt(s), t.charAt(s + m)); } }',
      ],
      [
        'fn rabin_karp(t: &[u8], p: &[u8]) -> Vec<usize> {',
        '  let (ph, mut wh) = (hash(p), hash(&t[..p.len()]));',
        '  for s in 0..=t.len() - p.len() {',
        '    if wh == ph && &t[s..s+p.len()] == p { res.push(s); }',
        '    wh = roll(wh, t[s], t[s + p.len()]); } res }',
      ],
      [
        'function rabinKarp(t, p) {',
        '  let ph = hash(p), wh = hash(t.slice(0, m));',
        '  for (let s = 0; s <= t.length - m; s++) {',
        '    if (wh === ph && t.slice(s, s + m) === p) res.push(s);',
        '    wh = roll(wh, t[s], t[s + m]); } }',
      ]
    ),
    run(input) {
      const text = (input.text ?? 'VISUALALGORITHMFLOW').toUpperCase();
      const pat = (input.pattern ?? 'RITHM').toUpperCase();
      const m = pat.length;
      const mod = 101;
      const hashStr = (s: string) => s.split('').reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) % mod, 0);
      const pHash = hashStr(pat);
      const found: number[] = [];
      const tb = new TraceBuilder(120);

      tb.init({
        line: 2,
        what: `Compute pattern hash("${pat}") = ${pHash} (mod ${mod})`,
        why: 'We slide a window of width ' + m + ' and compare integer fingerprints in O(1).',
        next: 'Evaluate first window hash.',
        variables: { patternHash: pHash, mod },
        state: { kind: 'string', text, pattern: pat, textOffset: 0, auxTable: { label: 'Hash', values: [`pat=${pHash}`] }, foundOffsets: [] },
      });

      for (let s = 0; s <= text.length - m; s++) {
        const win = text.slice(s, s + m);
        const wHash = hashStr(win);
        const exact = wHash === pHash && win === pat;
        if (exact) found.push(s);
        tb.compare({
          line: exact ? 5 : 4,
          what: exact
            ? `Hash hit (${wHash} == ${pHash}) & verified match "${win}" at offset ${s}!`
            : wHash === pHash
            ? `Spurious hash collision (${wHash}) on "${win}" at ${s} — rejected on exact check`
            : `Window "${win}" at ${s}: hash=${wHash} != ${pHash} — skip char check`,
          why: exact ? 'Matching hash triggered exact verification.' : 'Unequal hashes prove instantly the strings cannot match.',
          next: s < text.length - m ? 'Roll hash forward by 1 character.' : 'Scan finished.',
          variables: { offset: s, window: win, windowHash: wHash, patternHash: pHash },
          state: {
            kind: 'string',
            text,
            pattern: pat,
            textOffset: s,
            matchIndices: exact ? Array.from({ length: m }, (_, k) => s + k) : [],
            mismatchIndex: exact ? null : s,
            auxTable: { label: 'Rolling Fingerprint', values: [`pat:${pHash}`, `win:${wHash}`], activeIndex: 1 },
            foundOffsets: [...found],
          },
        });
      }

      tb.complete({
        line: 5,
        what: found.length ? `Rabin-Karp found "${pat}" at [${found.join(', ')}]` : 'No match found',
        why: 'Rolling hash skipped direct character loops at non-matching offsets.',
        next: 'Explore Bit Manipulation next.',
        variables: { matches: found.join(', ') || 'none' },
        state: { kind: 'string', text, pattern: pat, textOffset: found[0] ?? 0, foundOffsets: [...found] },
      });
      return tb.build();
    },
  },

  // Category 16: Bit Manipulation — XOR Single Number
  {
    id: 'bit-xor-single',
    name: 'XOR Tricks (Find Unique Element)',
    category: 'bits',
    shortDesc: 'Cancels all duplicate pairs in O(1) space using x ^ x = 0 and x ^ 0 = x.',
    intuition: 'XOR is commutative and self-inverse: every duplicated bit toggles on and off, leaving only the lone unique number’s bits lit.',
    visualKind: 'bits',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Zero hash set memory—pure bitwise arithmetic.',
    },
    inputConfig: {
      type: 'array',
      minLen: 3,
      maxLen: 17,
      minVal: 0,
      maxVal: 65535,
      defaultDisplay: '13, 27, 42, 13, 59, 27, 59, 88, 42',
      helperText: 'Integers 0..65535 (pairs cancel out, leaving the lone unique value)',
    },
    code: makeCode(
      [
        'def single_number(nums):',
        '  acc = 0',
        '  for x in nums:',
        '    acc ^= x  # duplicates cancel out',
        '  return acc',
      ],
      [
        'int singleNumber(vector<int>& nums) {',
        '  int acc = 0;',
        '  for (int x : nums)',
        '    acc ^= x;',
        '  return acc; }',
      ],
      [
        'int singleNumber(int[] nums) {',
        '  int acc = 0;',
        '  for (int x : nums)',
        '    acc ^= x;',
        '  return acc; }',
      ],
      [
        'fn single_number(nums: &[i32]) -> i32 {',
        '  let mut acc = 0;',
        '  for &x in nums {',
        '    acc ^= x; }',
        '  acc }',
      ],
      [
        'function singleNumber(nums) {',
        '  let acc = 0;',
        '  for (const x of nums)',
        '    acc ^= x;',
        '  return acc; }',
      ]
    ),
    run(input) {
      const nums = (input.array ?? [13, 27, 42, 13, 59, 27, 59, 88, 42]).map((v) => Math.abs(v) & 0xffff);
      const bitWidth = Math.max(...nums, 0) > 255 ? 16 : 8;
      const tb = new TraceBuilder(100);
      let acc = 0;

      tb.init({
        line: 2,
        what: `Initialize ${bitWidth}-bit accumulator acc = 0 over [${nums.join(', ')}]`,
        why: '0 is the identity element for bitwise XOR.',
        next: `XOR acc with first number ${nums[0]}.`,
        variables: { acc: 0, bits: bitWidth, binary: toBits(0, bitWidth).join('') },
        state: {
          kind: 'bits',
          registers: [{ label: 'acc', decimal: 0, bits: toBits(0, bitWidth) }],
          operationLabel: 'acc = 0',
        },
      });

      for (let i = 0; i < nums.length; i++) {
        const x = nums[i];
        const prev = acc;
        const next = prev ^ x;
        const prevBits = toBits(prev, bitWidth);
        const xBits = toBits(x, bitWidth);
        const nextBits = toBits(next, bitWidth);
        const changed = nextBits.map((b, idx) => (b !== prevBits[idx] ? idx : -1)).filter((idx) => idx >= 0);

        acc = next;
        tb.write({
          line: 4,
          what: `acc (${prev}) XOR ${x} = ${next}`,
          why: 'Bits that match become 0; bits that differ become 1. Duplicate numbers annihilate each other!',
          next: i + 1 < nums.length ? `XOR with next element ${nums[i + 1]}.` : 'Only the unique value survives!',
          variables: { i, x, prevAcc: prev, newAcc: acc, bitsFlipped: changed.length },
          state: {
            kind: 'bits',
            registers: [
              { label: 'prev acc', decimal: prev, bits: prevBits },
              {
                label: `nums[${i}]`,
                decimal: x,
                bits: xBits,
                activeBits: xBits.map((b, idx) => (b === 1 ? idx : -1)).filter((k) => k >= 0),
              },
              { label: 'new acc', decimal: next, bits: nextBits, changedBits: changed },
            ],
            operationLabel: `${prev} ^ ${x} = ${next}`,
          },
        });
      }

      const finalBits = toBits(acc, bitWidth);
      tb.complete({
        line: 5,
        what: `Lone unique value discovered: ${acc} (${finalBits.join('')}₂)`,
        why: 'Every duplicated number canceled itself via a ^ a = 0.',
        next: 'Try Brian Kernighan Count Bits next.',
        variables: { uniqueNumber: acc },
        state: {
          kind: 'bits',
          registers: [
            {
              label: 'Result',
              decimal: acc,
              bits: finalBits,
              changedBits: finalBits.map((b, idx) => (b === 1 ? idx : -1)).filter((k) => k >= 0),
            },
          ],
          operationLabel: `Unique = ${acc}`,
        },
      });
      return tb.build();
    },
  },

  // Category 16: Count Set Bits (Brian Kernighan)
  {
    id: 'bit-count-kernighan',
    name: "Count Set Bits (Brian Kernighan's)",
    category: 'bits',
    shortDesc: 'Clears the lowest set bit each loop via n = n & (n − 1) in O(popcount) iterations.',
    intuition: 'Subtracting 1 flips the rightmost 1 to 0 and all trailing 0s to 1; ANDing with n wipes that lowest 1 cleanly in a single CPU instruction.',
    visualKind: 'bits',
    complexity: {
      best: 'O(1)',
      average: 'O(k) set bits',
      worst: 'O(log n)',
      space: 'O(1)',
      curveClass: 'O(log n)',
      note: 'Skips all zero bits completely—runs only once per 1-bit.',
    },
    inputConfig: {
      type: 'number',
      minVal: 1,
      maxVal: 65535,
      defaultDisplay: '219',
      placeholder: '219',
      helperText: 'Integer between 1 and 65,535 (switches automatically to 16-bit above 255)',
    },
    code: makeCode(
      [
        'def count_bits(n):',
        '  count = 0',
        '  while n > 0:',
        '    n = n & (n - 1)  # drop lowest 1-bit',
        '    count += 1',
        '  return count',
      ],
      [
        'int countBits(int n) {',
        '  int count = 0;',
        '  while (n > 0) {',
        '    n &= (n - 1);',
        '    count++; }',
        '  return count; }',
      ],
      [
        'int countBits(int n) {',
        '  int count = 0;',
        '  while (n > 0) {',
        '    n &= (n - 1);',
        '    count++; }',
        '  return count; }',
      ],
      [
        'fn count_bits(mut n: u32) -> u32 {',
        '  let mut count = 0;',
        '  while n > 0 {',
        '    n &= n - 1;',
        '    count += 1; }',
        '  count }',
      ],
      [
        'function countBits(n) {',
        '  let count = 0;',
        '  while (n > 0) {',
        '    n &= (n - 1);',
        '    count++; }',
        '  return count; }',
      ]
    ),
    run(input) {
      let n = Math.max(1, Math.min(65535, input.n ?? 219));
      const orig = n;
      const bitWidth = orig > 255 ? 16 : 8;
      let count = 0;
      const tb = new TraceBuilder(60);

      tb.init({
        line: 2,
        what: `Count 1-bits in n = ${n} (${toBits(n, bitWidth).join('')}₂)`,
        why: 'n & (n − 1) clears only the rightmost set bit each iteration.',
        next: 'Apply n & (n − 1).',
        variables: { n, count: 0, width: bitWidth },
        state: {
          kind: 'bits',
          registers: [{ label: 'n', decimal: n, bits: toBits(n, bitWidth) }],
          operationLabel: `start n = ${n}`,
        },
      });

      while (n > 0) {
        const nMinus = n - 1;
        const nextN = n & nMinus;
        const oldBits = toBits(n, bitWidth);
        const newBits = toBits(nextN, bitWidth);
        const cleared = oldBits.map((b, i) => (b === 1 && newBits[i] === 0 ? i : -1)).filter((i) => i >= 0);
        count++;
        tb.write({
          line: 4,
          what: `${n} & ${nMinus} = ${nextN} — cleared lowest 1-bit (count = ${count})`,
          why: 'Borrowing 1 inverted every trailing zero up to the lowest 1-bit.',
          next: nextN > 0 ? `Repeat with n = ${nextN}.` : 'n reached 0 — all set bits counted!',
          variables: { prevN: n, 'n-1': nMinus, newN: nextN, count },
          state: {
            kind: 'bits',
            registers: [
              { label: 'n', decimal: n, bits: oldBits, activeBits: cleared },
              { label: 'n - 1', decimal: nMinus, bits: toBits(nMinus, bitWidth) },
              { label: 'n & (n-1)', decimal: nextN, bits: newBits, changedBits: cleared },
            ],
            operationLabel: `${n} & ${nMinus} = ${nextN}`,
          },
        });
        n = nextN;
      }

      tb.complete({
        line: 6,
        what: `popcount(${orig}) = ${count} set bits in just ${count} iterations`,
        why: 'Zero bits were skipped completely.',
        next: 'Try a 16-bit number like 43690 in Custom Input.',
        variables: { original: orig, setBits: count },
        state: {
          kind: 'bits',
          registers: [{ label: `popcount(${orig})`, decimal: count, bits: toBits(orig, bitWidth) }],
          operationLabel: `${count} bits set`,
        },
      });
      return tb.build();
    },
  },

  // Category 17: Mathematical Algorithms — Sieve of Eratosthenes
  {
    id: 'sieve-eratosthenes',
    name: 'Sieve of Eratosthenes',
    category: 'math',
    shortDesc: 'Eliminates multiples of each prime p starting from p² to find all primes up to N.',
    intuition: 'Any composite number <= N must have a prime factor <= √N, and multiples below p² were already crossed off by smaller primes.',
    visualKind: 'board',
    complexity: {
      best: 'O(n log log n)',
      average: 'O(n log log n)',
      worst: 'O(n log log n)',
      space: 'O(n)',
      curveClass: 'O(n)',
      note: 'Nearly linear prime generation; sum of 1/p converges to log log n.',
    },
    inputConfig: {
      type: 'number',
      minVal: 10,
      maxVal: 100,
      defaultDisplay: '60',
      placeholder: '60',
      helperText: 'Upper bound N (10 to 100, e.g., 60 or 100)',
    },
    code: makeCode(
      [
        'def sieve(n):',
        '  prime = [True] * (n + 1)',
        '  for p in range(2, int(n**0.5) + 1):',
        '    if prime[p]:',
        '      for m in range(p * p, n + 1, p):',
        '        prime[m] = False',
        '  return [i for i in range(2, n+1) if prime[i]]',
      ],
      [
        'vector<int> sieve(int n) {',
        '  vector<bool> prime(n + 1, true);',
        '  for (int p = 2; p * p <= n; ++p)',
        '    if (prime[p])',
        '      for (int m = p * p; m <= n; m += p)',
        '        prime[m] = false;',
        '  return collectPrimes(prime); }',
      ],
      [
        'List<Integer> sieve(int n) {',
        '  boolean[] prime = fillTrue(n + 1);',
        '  for (int p = 2; p * p <= n; p++)',
        '    if (prime[p])',
        '      for (int m = p * p; m <= n; m += p)',
        '        prime[m] = false;',
        '  return collectPrimes(prime); }',
      ],
      [
        'fn sieve(n: usize) -> Vec<usize> {',
        '  let mut prime = vec![true; n + 1];',
        '  for p in 2..=((n as f64).sqrt() as usize) {',
        '    if prime[p] {',
        '      for m in (p * p..=n).step_by(p) {',
        '        prime[m] = false; } } }',
        '  (2..=n).filter(|&i| prime[i]).collect() }',
      ],
      [
        'function sieve(n) {',
        '  const prime = Array(n + 1).fill(true);',
        '  for (let p = 2; p * p <= n; p++)',
        '    if (prime[p])',
        '      for (let m = p * p; m <= n; m += p)',
        '        prime[m] = false;',
        '  return collectPrimes(prime); }',
      ]
    ),
    run(input) {
      const N = Math.max(10, Math.min(100, input.n ?? 60));
      const cols = N <= 25 ? 5 : N <= 42 ? 7 : 10;
      const rows = Math.ceil(N / cols);
      const isPrime = Array(N + 1).fill(true);
      isPrime[0] = false;
      isPrime[1] = false;
      const tb = new TraceBuilder(180);

      const render = (activeP?: number, crossing?: number) => ({
        kind: 'board' as const,
        rows,
        cols,
        cells: Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => {
            const num = r * cols + c + 1;
            if (num > N) return { value: '', state: 'idle' as const };
            if (num === 1) return { value: '1', state: 'wall' as const };
            if (num === activeP) return { value: String(num), state: 'active' as const };
            if (num === crossing) return { value: String(num), state: 'conflict' as const };
            if (!isPrime[num]) return { value: String(num), state: 'visited' as const };
            return { value: String(num), state: 'placed' as const };
          })
        ),
        caption: `Sieve 1..${N} · Primes remaining: ${isPrime.filter(Boolean).length}`,
      });

      const limit = Math.floor(Math.sqrt(N));
      tb.init({
        line: 2,
        what: `Mark numbers 2..${N} as prime candidates (1 is neither prime nor composite)`,
        why: `We only need to sieve multiples of primes up to √${N} = ${limit}.`,
        next: 'Start with prime p = 2.',
        variables: { N, limit, candidates: N - 1 },
        state: render(),
      });

      for (let p = 2; p * p <= N; p++) {
        if (!isPrime[p]) continue;
        tb.visit({
          line: 4,
          what: `Confirmed prime p = ${p} — begin crossing multiples from p² = ${p * p}`,
          why: `Smaller multiples of ${p} were already eliminated by primes < ${p}.`,
          next: `Step through multiples ${p * p}, ${p * p + p}, ...`,
          variables: { p, startMultiple: p * p },
          state: render(p),
        });
        for (let m = p * p; m <= N; m += p) {
          if (isPrime[m]) {
            isPrime[m] = false;
            tb.mark({
              line: 6,
              what: `Cross out composite ${m} (${p} × ${m / p})`,
              why: `Divisible by ${p}, so ${m} is not prime.`,
              next: m + p <= N ? `Jump by +${p} to ${m + p}.` : `Done with prime ${p}.`,
              variables: { p, composite: m, remainingPrimes: isPrime.filter(Boolean).length },
              state: render(p, m),
            });
          }
        }
      }

      const primes: number[] = [];
      for (let i = 2; i <= N; i++) if (isPrime[i]) primes.push(i);
      tb.complete({
        line: 7,
        what: `Found all ${primes.length} primes <= ${N}: [${primes.slice(0, 14).join(', ')}${primes.length > 14 ? ', …' : ''}]`,
        why: `Only primes <= √${N} (${limit}) needed to be sieved.`,
        next: 'Try N = 100 in Custom Input to find all 25 primes below 100.',
        variables: { N, primeCount: primes.length, primes: primes.join(', ') },
        state: render(),
      });
      return tb.build();
    },
  },

  // Category 17: Euclidean GCD
  {
    id: 'euclidean-gcd',
    name: 'Euclidean GCD',
    category: 'math',
    shortDesc: 'Computes greatest common divisor via repeated remainders gcd(a, b) = gcd(b, a mod b).',
    intuition: 'Any divisor of both a and b also divides a − q·b = a mod b, shrinking the pair at Fibonacci speed O(log min(a, b)).',
    visualKind: 'array',
    complexity: {
      best: 'O(1)',
      average: 'O(log min(a,b))',
      worst: 'O(log min(a,b))',
      space: 'O(1)',
      curveClass: 'O(log n)',
      note: 'One of the oldest and fastest algorithms in history (300 BCE).',
    },
    inputConfig: {
      type: 'numberPair',
      minVal: 1,
      maxVal: 100000,
      defaultDisplay: '1071, 462',
      placeholder: '1071, 462',
      helperText: 'Two positive integers up to 100,000 (e.g., 1071, 462 or 987, 610)',
    },
    code: makeCode(
      [
        'def gcd(a, b):',
        '  while b != 0:',
        '    r = a % b',
        '    a, b = b, r',
        '  return a',
      ],
      [
        'int gcd(int a, int b) {',
        '  while (b != 0) {',
        '    int r = a % b;',
        '    a = b; b = r; }',
        '  return a; }',
      ],
      [
        'int gcd(int a, int b) {',
        '  while (b != 0) {',
        '    int r = a % b;',
        '    a = b; b = r; }',
        '  return a; }',
      ],
      [
        'fn gcd(mut a: u64, mut b: u64) -> u64 {',
        '  while b != 0 {',
        '    let r = a % b;',
        '    a = b; b = r; }',
        '  a }',
      ],
      [
        'function gcd(a, b) {',
        '  while (b !== 0) {',
        '    const r = a % b;',
        '    [a, b] = [b, r]; }',
        '  return a; }',
      ]
    ),
    run(input) {
      let a = Math.abs(input.a ?? 1071);
      let b = Math.abs(input.b ?? 462);
      const history: number[] = [a, b];
      const tb = new TraceBuilder(60);

      tb.init({
        line: 1,
        what: `Compute gcd(${a}, ${b})`,
        why: 'Replacing (a, b) with (b, a mod b) preserves all common divisors while rapidly shrinking magnitude.',
        next: `Compute remainder ${a} mod ${b}.`,
        variables: { a, b },
        state: { kind: 'array', values: [...history], barMode: true, active: [0, 1] },
      });

      while (b !== 0) {
        const q = Math.floor(a / b);
        const r = a % b;
        history.push(r);
        tb.visit({
          line: 3,
          what: `${a} = ${q} × ${b} + ${r} -> next pair (${b}, ${r})`,
          why: `Remainder ${r} is strictly smaller than ${b}.`,
          next: r === 0 ? `Remainder hit 0! GCD is ${b}.` : `Compute ${b} mod ${r}.`,
          variables: { a, b, quotient: q, remainder: r },
          state: {
            kind: 'array',
            values: [...history],
            barMode: true,
            comparing: [history.length - 3, history.length - 2],
            active: [history.length - 1],
          },
        });
        a = b;
        b = r;
      }

      tb.complete({
        line: 5,
        what: `Greatest Common Divisor = ${a}`,
        why: 'When b reaches 0, a is the exact greatest common divisor.',
        next: 'Try consecutive Fibonacci numbers like "987, 610" to see worst-case steps!',
        variables: { gcd: a },
        state: { kind: 'array', values: [...history], barMode: true, sorted: [history.length - 2] },
      });
      return tb.build();
    },
  },

  // Category 18: Computational Geometry — Convex Hull (Graham Scan)
  {
    id: 'convex-hull',
    name: 'Convex Hull (Graham Scan)',
    category: 'geometry',
    shortDesc: 'Wraps a point cloud in the tightest convex polygon by rejecting clockwise right turns.',
    intuition: 'Think of snapping a rubber band around pegs—whenever three consecutive hull points turn clockwise, the middle peg lies inside and gets popped.',
    visualKind: 'geometry',
    complexity: {
      best: 'O(n log n)',
      average: 'O(n log n)',
      worst: 'O(n log n)',
      space: 'O(n)',
      curveClass: 'O(n log n)',
      note: 'Dominated by polar angle sort; the stack sweep itself is strictly O(n).',
    },
    inputConfig: {
      type: 'points',
      defaultDisplay: DEFAULT_HULL_POINTS.map((p) => `(${p.x},${p.y})`).join(', '),
      placeholder: '(10,20), (80,25), (50,85), (45,45), (20,75)',
      helperText: 'Format: "(x,y), (x,y), ..." (3–20 Cartesian points; auto-scales to canvas)',
    },
    code: makeCode(
      [
        'def graham_scan(pts):',
        '  pivot = lowest_y(pts)',
        '  pts.sort(key=lambda p: polar_angle(pivot, p))',
        '  hull = [pivot, pts[0]]',
        '  for p in pts[1:]:',
        '    while len(hull) > 1 and cross(hull[-2], hull[-1], p) <= 0:',
        '      hull.pop()  # clockwise turn -> pop interior point',
        '    hull.append(p)',
        '  return hull',
      ],
      [
        'vector<Pt> grahamScan(vector<Pt>& pts) {',
        '  Pt pivot = lowestY(pts);',
        '  sortByPolarAngle(pts, pivot);',
        '  vector<Pt> hull = {pivot, pts[0]};',
        '  for (int i = 1; i < pts.size(); ++i) {',
        '    while (hull.size() > 1 && cross(hull[k-2], hull[k-1], pts[i]) <= 0)',
        '      hull.pop_back();',
        '    hull.push_back(pts[i]); }',
        '  return hull; }',
      ],
      [
        'List<Pt> grahamScan(List<Pt> pts) {',
        '  Pt pivot = lowestY(pts);',
        '  sortByPolarAngle(pts, pivot);',
        '  Deque<Pt> hull = init(pivot, pts.get(0));',
        '  for (Pt p : pts.subList(1, pts.size())) {',
        '    while (hull.size() > 1 && cross(secondTop, top, p) <= 0)',
        '      hull.pop();',
        '    hull.push(p); }',
        '  return new ArrayList<>(hull); }',
      ],
      [
        'fn graham_scan(mut pts: Vec<Pt>) -> Vec<Pt> {',
        '  let pivot = lowest_y(&pts);',
        '  sort_by_angle(&mut pts, pivot);',
        '  let mut hull = vec![pivot, pts[0]];',
        '  for p in pts.into_iter().skip(1) {',
        '    while hull.len() > 1 && cross(hull[hull.len()-2], hull[hull.len()-1], p) <= 0 {',
        '      hull.pop(); }',
        '    hull.push(p); }',
        '  hull }',
      ],
      [
        'function grahamScan(pts) {',
        '  const pivot = lowestY(pts);',
        '  pts.sort((a, b) => angle(pivot, a) - angle(pivot, b));',
        '  const hull = [pivot, pts[0]];',
        '  for (const p of pts.slice(1)) {',
        '    while (hull.length > 1 && cross(hull.at(-2), hull.at(-1), p) <= 0)',
        '      hull.pop();',
        '    hull.push(p); }',
        '  return hull; }',
      ]
    ),
    run(input) {
      const userPts = input.points ?? DEFAULT_HULL_POINTS;
      // Deduplicate identical coordinates
      const uniquePts: { x: number; y: number }[] = [];
      for (const pt of userPts) {
        if (!uniquePts.some((u) => u.x === pt.x && u.y === pt.y)) {
          uniquePts.push(pt);
        }
      }
      const ptsSource = uniquePts.length >= 3 ? uniquePts : DEFAULT_HULL_POINTS;

      // Normalize arbitrary coordinates into 10..90 for clean viewport rendering while keeping exact math on raw coords!
      const minX = Math.min(...ptsSource.map((p) => p.x));
      const maxX = Math.max(...ptsSource.map((p) => p.x));
      const minY = Math.min(...ptsSource.map((p) => p.y));
      const maxY = Math.max(...ptsSource.map((p) => p.y));
      const spanX = Math.max(1e-6, maxX - minX);
      const spanY = Math.max(1e-6, maxY - minY);

      const raw = ptsSource.map((pt, i) => ({
        id: `P${i}`,
        label: `P${i}`,
        rx: pt.x,
        ry: pt.y,
        x: maxX === minX ? 50 : 10 + ((pt.x - minX) / spanX) * 80,
        y: maxY === minY ? 50 : 10 + ((pt.y - minY) / spanY) * 80,
      }));

      // True lowest-Y pivot (tiebreak lowest X)
      let pivotIdx = 0;
      for (let i = 1; i < raw.length; i++) {
        if (raw[i].ry < raw[pivotIdx].ry || (raw[i].ry === raw[pivotIdx].ry && raw[i].rx < raw[pivotIdx].rx)) {
          pivotIdx = i;
        }
      }
      const pivot = raw[pivotIdx];
      const distSq = (a: typeof pivot, b: typeof pivot) => (a.rx - b.rx) ** 2 + (a.ry - b.ry) ** 2;
      const rest = raw
        .filter((_, i) => i !== pivotIdx)
        .sort((a, b) => {
          const ang = Math.atan2(a.ry - pivot.ry, a.rx - pivot.rx) - Math.atan2(b.ry - pivot.ry, b.rx - pivot.rx);
          return Math.abs(ang) > 1e-9 ? ang : distSq(pivot, a) - distSq(pivot, b);
        });

      const cross = (o: typeof pivot, a: typeof pivot, b: typeof pivot) =>
        (a.rx - o.rx) * (b.ry - o.ry) - (a.ry - o.ry) * (b.rx - o.rx);

      const hull = [pivot, rest[0]];
      const tb = new TraceBuilder(140);

      const makeState = (activeId?: string, closed = false) => {
        const hullSet = new Set(hull.map((h) => h.id));
        const segments: { from: string; to: string; state: 'hull' | 'active' }[] = [];
        for (let i = 0; i < hull.length - 1; i++) {
          segments.push({ from: hull[i].id, to: hull[i + 1].id, state: 'hull' });
        }
        if (closed && hull.length > 2) {
          segments.push({ from: hull[hull.length - 1].id, to: hull[0].id, state: 'hull' });
        }
        return {
          kind: 'geometry' as const,
          points: raw.map((p) => ({
            id: p.id,
            label: p.label,
            x: p.x,
            y: p.y,
            state: p.id === activeId ? ('active' as const) : hullSet.has(p.id) ? ('hull' as const) : ('idle' as const),
          })),
          segments,
          polygonIds: closed ? hull.map((h) => h.id) : undefined,
        };
      };

      tb.init({
        line: 4,
        what: `Anchor lowest-Y pivot ${pivot.label} (${pivot.rx}, ${pivot.ry}) and sort ${rest.length} points counter-clockwise`,
        why: 'Sorting by polar angle lets us sweep around the boundary in a single stack pass.',
        next: rest.length > 1 ? `Inspect candidate ${rest[1].label}.` : 'Close hull.',
        variables: { pivot: `${pivot.label}(${pivot.rx},${pivot.ry})`, totalPoints: raw.length, hullSize: hull.length },
        state: makeState(rest[0].id),
      });

      for (let i = 1; i < rest.length; i++) {
        const p = rest[i];
        while (hull.length > 1 && cross(hull[hull.length - 2], hull[hull.length - 1], p) <= 0) {
          const popped = hull.pop()!;
          tb.pop({
            line: 7,
            what: `Clockwise/collinear turn at ${popped.label} toward ${p.label} — pop interior point ${popped.label}`,
            why: 'Cross product <= 0 proves ' + popped.label + ' bends inward and cannot lie on the convex hull.',
            next: `Re-test turn with ${hull[hull.length - 1].label} -> ${p.label}.`,
            variables: { candidate: p.label, popped: popped.label, hullSize: hull.length },
            state: makeState(p.id),
          });
        }
        hull.push(p);
        tb.push({
          line: 8,
          what: `Counter-clockwise left turn — push ${p.label} (${p.rx}, ${p.ry}) onto Convex Hull`,
          why: 'Maintains strict convexity along the boundary.',
          next: i + 1 < rest.length ? `Inspect next sorted point ${rest[i + 1].label}.` : `Close polygon back to ${pivot.label}.`,
          variables: { pushed: p.label, hullSize: hull.length },
          state: makeState(p.id),
        });
      }

      const interiorCount = raw.length - hull.length;
      tb.complete({
        line: 9,
        what: `Convex Hull closed with ${hull.length} boundary vertices (${interiorCount} interior points pruned)`,
        why: 'Every remaining vertex makes a strict counter-clockwise left turn around the perimeter.',
        next: 'Enter any custom (x,y) coordinates in Custom Input to compute their hull.',
        variables: { hullCount: hull.length, hullVertices: hull.map((h) => h.label).join(', ') },
        state: makeState(undefined, true),
      });
      return tb.build();
    },
  },
];
