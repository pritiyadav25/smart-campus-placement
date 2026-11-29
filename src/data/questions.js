// q(difficulty 1-3, question, options, index of correct option, explanation)
const q = (level, text, options, answer, why) => ({ level, text, options, answer, why });

export const QUESTION_BANK = {
  Java: [
    q(1, 'Which keyword prevents a class from being subclassed?', ['static', 'final', 'private', 'sealed off'], 1, 'A final class cannot be extended.'),
    q(1, 'Which collection does not allow duplicate elements?', ['ArrayList', 'LinkedList', 'HashSet', 'Vector'], 2, 'A Set models uniqueness; HashSet is a Set.'),
    q(2, 'What does the hashCode/equals contract require?', ['Equal objects have equal hash codes', 'Equal hash codes mean equal objects', 'hashCode must be unique', 'equals must call hashCode'], 0, 'Equal objects must hash alike; collisions between unequal objects are allowed.'),
    q(2, 'A service must update two tables atomically in Spring. What do you use?', ['@Async', '@Transactional', '@Bean', '@Lazy'], 1, '@Transactional commits or rolls back both updates together.'),
    q(3, 'Which guarantee does volatile give?', ['Atomic increment', 'Mutual exclusion', 'Visibility of writes across threads', 'Deadlock prevention'], 2, 'volatile ensures visibility and ordering, not atomic compound actions.'),
    q(3, 'Many short blocking I/O tasks on Java 21: what scales best?', ['One platform thread per task', 'Virtual threads', 'A single thread', 'synchronized blocks'], 1, 'Virtual threads are cheap to block.'),
  ],
  SQL: [
    q(1, 'Which clause filters rows before grouping?', ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'], 1, 'WHERE filters rows; HAVING filters groups.'),
    q(1, 'A primary key must be:', ['Nullable', 'Unique and not null', 'A number', 'A foreign key'], 1, 'It uniquely identifies every row.'),
    q(2, 'Which join keeps all rows of the left table?', ['INNER JOIN', 'CROSS JOIN', 'LEFT JOIN', 'SELF JOIN'], 2, 'LEFT JOIN fills missing right-side values with NULL.'),
    q(2, 'COUNT(column) counts:', ['All rows', 'Non-null values in the column', 'Distinct values', 'Only NULLs'], 1, 'COUNT(*) counts rows; COUNT(column) skips NULL.'),
    q(3, 'Which index helps WHERE a = ? AND b > ? most?', ['(b, a)', '(a, b)', '(b) only', 'No index can help'], 1, 'Put the equality column before the range column.'),
    q(3, 'Which isolation level prevents phantom reads in the SQL standard?', ['Read committed', 'Repeatable read', 'Serializable', 'Read uncommitted'], 2, 'Only Serializable rules out phantoms in the standard.'),
  ],
  JavaScript: [
    q(1, 'What is typeof null?', ['"null"', '"object"', '"undefined"', '"number"'], 1, 'A long-standing quirk of the language.'),
    q(1, 'Which declares a block-scoped constant?', ['var', 'let', 'const', 'static'], 2, 'const is block scoped and cannot be reassigned.'),
    q(2, 'A closure is:', ['A function plus the variables in its outer scope', 'A closed loop', 'A private class', 'An immediately ended promise'], 0, 'Inner functions retain access to outer variables.'),
    q(2, 'Promise.all rejects when:', ['All reject', 'Any one rejects', 'None resolve in 1s', 'Never'], 1, 'It fails fast on the first rejection.'),
    q(3, 'Which runs first after the current script?', ['setTimeout callback', 'Promise then callback', 'setInterval callback', 'requestIdleCallback'], 1, 'Microtasks run before the next macrotask.'),
    q(3, 'What does [..."ab"].map(parseInt) return?', ['[NaN, NaN]', '[10, 11]', '[1, 2]', '[0, 1]'], 0, 'map passes the index as radix: "a" in base 10 and "b" in radix 1 are both NaN.'),
  ],
  React: [
    q(1, 'Props are:', ['Mutable inside the child', 'Read-only inputs to a component', 'Global variables', 'CSS rules'], 1, 'Children must not mutate props.'),
    q(1, 'Which hook stores local state?', ['useMemo', 'useRef', 'useState', 'useId'], 2, 'useState triggers a re-render on change.'),
    q(2, 'Why give list items a stable key?', ['Styling', 'So React can match items across renders', 'SEO', 'Sorting'], 1, 'Keys preserve identity during reconciliation.'),
    q(2, 'An effect with an empty dependency array runs:', ['Every render', 'After mount (and cleans up on unmount)', 'Never', 'Before render'], 1, 'Strict Mode may run it twice in development.'),
    q(3, 'setCount(count + 1) called twice in one handler adds:', ['2', '1', '0', 'It throws'], 1, 'Both calls read the same stale count; use the updater form.'),
    q(3, 'useMemo is mainly for:', ['Side effects', 'Caching an expensive computed value', 'Fetching data', 'Persisting to disk'], 1, 'It recomputes only when dependencies change.'),
  ],
  DSA: [
    q(1, 'Which structure is LIFO?', ['Queue', 'Stack', 'Heap', 'Graph'], 1, 'Last in, first out.'),
    q(1, 'Binary search needs the data to be:', ['Unique', 'Sorted', 'Numeric', 'Hashed'], 1, 'It halves a sorted range.'),
    q(2, 'Average lookup time in a hash table:', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 0, 'Assuming a good hash and load factor.'),
    q(2, 'BFS on an unweighted graph finds:', ['A minimum spanning tree only', 'Shortest paths by edge count', 'Topological order', 'Cycles only'], 1, 'It explores level by level.'),
    q(3, 'Building a binary heap from n items costs:', ['O(n)', 'O(n log n)', 'O(log n)', 'O(n²)'], 0, 'Bottom-up heapify is linear.'),
    q(3, 'Dynamic programming applies when a problem has:', ['Random input', 'Overlapping subproblems and optimal substructure', 'Only greedy choices', 'No recursion'], 1, 'Those two properties make memoisation pay off.'),
  ],
  Aptitude: [
    q(1, '20% of 250 is:', ['25', '40', '50', '60'], 2, '0.2 × 250 = 50.'),
    q(1, 'Next in 2, 4, 8, 16, …', ['18', '24', '32', '30'], 2, 'Each term doubles.'),
    q(2, 'A 120 m train at 72 km/h passes a pole in:', ['4 s', '6 s', '8 s', '10 s'], 1, '72 km/h = 20 m/s; 120 / 20 = 6.'),
    q(2, 'A does a job in 10 days, B in 15. Together:', ['5 days', '6 days', '8 days', '12.5 days'], 1, '1/10 + 1/15 = 1/6.'),
    q(3, 'Two dice: probability the sum is 7?', ['1/12', '1/6', '1/9', '5/36'], 1, '6 of 36 outcomes.'),
    q(3, 'A price rises 25% then falls 20%. Net change:', ['+5%', '-5%', '0%', '+2%'], 2, '1.25 × 0.8 = 1.'),
  ],
};

// Each question lists the ideas a strong answer usually mentions.
const iq = (text, keywords, followUp) => ({ text, keywords, followUp });

export const INTERVIEW_BANK = {
  Technical: [
    iq('Explain the difference between an interface and an abstract class.', ['contract', 'implement', 'extend', 'multiple', 'state', 'method', 'constructor'], 'Give a situation from a project where you would pick one over the other.'),
    iq('How does an index speed up a database query, and what does it cost?', ['b-tree', 'lookup', 'scan', 'write', 'storage', 'column', 'slow'], 'When would adding an index make things worse?'),
    iq('What happens between typing a URL and seeing the page?', ['dns', 'tcp', 'tls', 'http', 'server', 'render', 'response'], 'Where would you look first if the page felt slow?'),
  ],
  HR: [
    iq('Tell me about yourself.', ['project', 'learn', 'skill', 'team', 'goal', 'experience', 'interest'], 'Which of those experiences are you proudest of, and why?'),
    iq('Describe a time you handled a disagreement in a team.', ['situation', 'listen', 'discuss', 'decided', 'result', 'learned', 'team'], 'What would you do differently next time?'),
    iq('Why should we hire you?', ['skill', 'contribute', 'learn', 'company', 'role', 'project', 'value'], 'What is one gap you are actively working on?'),
  ],
  'Role-Based': [
    iq('Design a REST API for submitting job applications.', ['post', 'get', 'status', 'validation', 'authentication', 'resource', 'error'], 'How would you stop the same student applying twice?'),
    iq('A page in your app takes 8 seconds to load. How do you investigate?', ['measure', 'network', 'query', 'cache', 'profile', 'index', 'bundle'], 'Which fix would you ship first and how would you verify it?'),
    iq('How do you store user passwords safely?', ['hash', 'salt', 'bcrypt', 'never', 'plain', 'https', 'reset'], 'Why is a fast hash such as SHA-256 a poor choice here?'),
  ],
};
