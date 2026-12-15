# Technical design and algorithms

## Architecture
React pages use a shared API service to call Express routes. Validation middleware checks request data; controllers coordinate operations and responses; the Mongoose model enforces schema and lifecycle rules. MongoDB persists assets and embedded history. The frontend uses route-based lazy loading to reduce the initial bundle.

## Database design
The Asset document contains a unique uppercase `assetTag` (max 30), required `name` (max 100) and enumerated `category`. Optional manufacturer and serial number are strings; purchaseDate is a date or null; purchaseCost is non-negative and defaults to zero. Status defaults to Available; condition defaults to Good. Assignment fields are assignedTo and allocatedAt. Department, location and notes provide descriptive metadata. Embedded history entries contain action, description and timestamp. Mongoose maintains `_id`, `__v`, createdAt and updatedAt. Indexes cover unique assetTag, status/category and descending createdAt.

## Algorithm 1: Finite state machine

```mermaid
stateDiagram-v2
  [*] --> Available
  Available --> Allocated: allocate
  Allocated --> Available: return
  Available --> Maintenance: start maintenance
  Allocated --> Maintenance: start maintenance
  Maintenance --> Available: complete maintenance
  Available --> Retired: retire
  Maintenance --> Retired: retire
  Retired --> [*]
```

Source: `backend/models/Asset.js`, LIFECYCLE_TRANSITIONS and transitionAsset.

```text
TRANSITION(id, allowedSources, target, changes, action, description)
    validSources = sources in allowedSources permitting target in transition table
    result = atomic findOneAndUpdate matching id and status in validSources
        SET status = target and operation-specific changes
        INCREMENT version
        APPEND history(action, description, current time)
        run validators and return updated document
    IF result is missing
        IF id exists: return conflict (409)
        ELSE: return not found (404)
    RETURN result
```
Allocation requires a nonempty assignee of at most 100 characters and sets allocation time. Return, maintenance and retirement clear assignment fields. Retired is terminal. Status predicate and history append occur in the same atomic document update. Transition-table lookup is constant-size; database lookup and document update costs depend on indexes and document size.

## Algorithm 2: Optimistic concurrency
Generic updates load the asset, reject Retired, select editable fields, append Updated history and save with Mongoose optimisticConcurrency enabled. Lifecycle updates increment `__v`. Deletion requires Available and matches both status and the version observed during the initial read; zero deleted documents produces a conflict. This prevents stale generic saves and stale deletions from silently overwriting concurrent changes. Lifecycle transitions use status-based atomic conditions, not a client-supplied version.

## Algorithm 3: Inventory retrieval
```text
validate query parameters
build equality filters for status, category, condition, department
escape regex metacharacters in search text
match search case-insensitively across seven searchable fields
select whitelisted sort field and direction
query sorted results with _id tie-breaker, skip and limit
count matching documents concurrently
return rows and pagination metadata
```
Default page 1, limit 10, maximum 100. Unanchored case-insensitive regex may scan records. Worst-case scan is linear in asset count (assuming bounded text); unindexed sorting may require O(N log N) comparisons. Offset pagination can become expensive at large offsets.

## Algorithm 4: Dashboard aggregation
MongoDB `$facet` produces summary, status, category and condition groups. Summary counts assets and sums purchaseCost. Normalize each enum group to include zero-count categories. For N assets and fixed enum sizes, grouping work is approximately O(N); category sorting is bounded by eight categories. This is a conceptual complexity estimate, not a measured database execution plan.

## Algorithm 5: Activity history
Individual history is copied and sorted by descending timestamp. Global activity unwinds embedded history, matches action/search, then uses a facet to sort by timestamp, asset ID and event index, paginate, count events and count distinct assets. For H total events and M matches, conceptual worst-case processing is O(H + M log M), excluding database optimization and string matching costs. Individual history sorting is O(h log h) for h events. Global activity shows current asset names/status, not historical snapshots of those fields. Hard deletion removes the embedded history.

## Validation
Request middleware checks IDs, required fields, enum values, lengths, dates, non-negative costs and pagination. Protected fields cannot be directly supplied through create/update requests. The model additionally enforces schema constraints and lifecycle invariants. These are integrity controls, not authentication or authorization.
