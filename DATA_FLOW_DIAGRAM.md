# CipherSQLStudio - Data Flow Diagram

## User Journey: "Execute Query" Flow

**IMPORTANT: This diagram must be drawn by hand to demonstrate understanding**

### Step-by-Step Data Flow:

```
[USER] clicks "Execute Query" button
    ↓
[FRONTEND] SQLEditor component
    ↓ (1) handleExecuteQuery()
[FRONTEND] useQueryExecution hook
    ↓ (2) executeQuery(sqlQuery, assignmentId)
[FRONTEND] API Service (utils/api.js)
    ↓ (3) POST /api/query/execute
[BACKEND] Express.js Router
    ↓ (4) queryController.executeQuery()
[BACKEND] Security Middleware
    ↓ (5) sanitizeSQL(query)
[BACKEND] PostgreSQL Connection Pool
    ↓ (6) CREATE SCHEMA IF NOT EXISTS workspace_${assignmentId}
[BACKEND] PostgreSQL Database
    ↓ (7) SET search_path TO workspace_schema
[BACKEND] PostgreSQL Database
    ↓ (8) Execute user's SQL query
[BACKEND] PostgreSQL Database
    ↓ (9) Return query results/error
[BACKEND] queryController
    ↓ (10) Format response with results/error
[BACKEND] Express.js Response
    ↓ (11) JSON response to frontend
[FRONTEND] API Service
    ↓ (12) Update React state
[FRONTEND] QueryResults component
    ↓ (13) Display results in table format
[USER] sees query results
```

### Detailed Component Interactions:

**Frontend State Updates:**
- SQLEditor → useState(sqlQuery)
- useQueryExecution → useState(result, loading, error)
- QueryResults → Renders based on result/error state

**Backend Database Operations:**
- MongoDB: Fetch assignment details
- PostgreSQL: Create isolated workspace schema
- PostgreSQL: Execute sanitized SQL query
- MongoDB: Save user progress (optional)

**API Calls:**
1. GET /api/assignments/:id (load assignment)
2. POST /api/query/setup (setup sample data)
3. POST /api/query/execute (execute user query)
4. POST /api/query/hint (get LLM hint)
5. POST /api/assignments/progress (save progress)

### Error Handling Flow:

```
[SQL Error] → PostgreSQL
    ↓
[Backend] Error categorization
    ↓
[Frontend] Display user-friendly error
    ↓
[HintPanel] Offer contextual help
```

### Security Checkpoints:

1. **Input Validation**: Query sanitization
2. **Rate Limiting**: 20 queries/minute
3. **SQL Injection Prevention**: Dangerous pattern detection
4. **Schema Isolation**: Separate workspace per assignment

### Performance Optimizations:

- Connection pooling (max 20 connections)
- Query timeout (30 seconds)
- Result caching in React state
- Lazy loading of components

---

**Drawing Instructions:**
- Use boxes for components/services
- Use arrows for data flow direction
- Label each step with numbers (1-13)
- Include database symbols for PostgreSQL/MongoDB
- Show error paths with dashed lines
- Highlight security checkpoints with different colors