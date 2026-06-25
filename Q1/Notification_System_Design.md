## Approach & Efficiency Analysis
To maintain and filter the top 'n' notification objects efficiently from the real-time API stream without a persistent database, the system uses an in-memory priority evaluation.

## Time Complexity
**Sorting Mechanism**: The application utilizes modern sorting implementations.
**Complexity**: For a total payload of $K$ notifications, sorting takes $O(K \log K)$ time. Extracting the slice takes $O(n)$ time.
**Scalability Alternative**: If data sizes scale significantly, a **Bounded Min-Heap** of fixed size $n$ should be substituted. This optimizes insertion to $O(K \log n)$ time complexity and stabilizes memory layout.

## Priority Ordering Rule
1. **Category Weight**: Rules enforced via explicit config mappings: `Placement` (3) > `Result` (2) > `Event` (1).
2. **Recency Break**: Timestamps are compared in descending order to prioritize real-time updates when category weights match.



