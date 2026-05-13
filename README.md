# Usage and Billing System Backend

A Node.js backend for managing shared resources with capacity limits and automatic billing. Built using only Node.js core modules - no external dependencies.

## Problem Statement

The system manages resources (meeting rooms, gym equipment, workstations) with:
- Limited capacity (only a fixed number of users at a time)
- Usage tracking (time-based)
- Automatic billing based on usage duration
- Prevents usage when capacity is full



### Resource Object
```javascript
{
  id: "1",
  name: "Meeting Room A",
  capacity: 2,
  ratePerHour: 500,
  activeSessionIds: ["1", "2"],    // Currently using this resource
  usageHistory: ["1", "2", "3"]    // All sessions (past and present)
}
```

### Session Object
```javascript
{
  id: "1",
  resourceId: "1",
  userId: "user1",
  startTime: "2026-05-13T11:46:14.590Z",
  endTime: null,              // null if still using
  durationMinutes: null,      // calculated when endTime is set
  billAmount: null            // calculated when endTime is set
}
```

### Storage
- **In-memory Maps**: Resources and Sessions stored in JavaScript `Map` objects
- Location: `src/models/store.js`
- Data lost on server restart (acceptable for assignment)

## Logic and Approach

### Architecture (MERN-style)
- **Routes** (`src/routes/`) - Define API endpoints and route matching
- **Controllers** (`src/controllers/`) - Handle HTTP requests/responses
- **Services** (`src/services/`) - Business logic and data operations
- **Models** (`src/models/`) - Data storage and management
- **Utils** (`src/utils/`) - Helper functions (JSON parsing, HTTP response)

### Core Logic Flow

#### 1. Start Usage (`POST /api/resources/:id/start`)
```
Input: resourceId, userId
↓
Check: Resource exists?
↓
Check: Capacity available? (activeSessionIds.length < capacity)
↓
Check: User doesn't already have active session?
↓
If all checks pass:
  - Create new Session with startTime = now
  - Add sessionId to resource's activeSessionIds
  - Return session (billAmount = null, no charges yet)
↓
If any check fails:
  - Throw error, reject request
```

#### 2. Stop Usage (`POST /api/resources/:id/stop`)
```
Input: resourceId, userId
↓
Find: User's active session on this resource
↓
If found:
  - Set endTime = now
  - Calculate durationMinutes = (endTime - startTime) / 60000
  - Calculate billAmount = (ratePerHour / 60) × durationMinutes
  - Remove sessionId from resource's activeSessionIds (free the slot)
  - Return session with bill
↓
If not found:
  - Throw error
```

#### 3. Get Summary (`GET /api/resources/:id/summary`)
```
Returns:
  - Resource details (name, capacity, rate)
  - Number of active users
  - List of all sessions (active and completed)
```

### Key Decisions
- **No early charging**: Bills calculated only when usage stops
- **Capacity check on start**: Prevents overselling
- **One session per user per resource**: Prevents double booking
- **Minute-level precision**: Duration rounded up to nearest minute
- **2 decimal places**: Bills rounded for currency

## Running the Code

### Prerequisites
- Node.js v18+ (uses ES6 modules)
- No package installation needed (zero dependencies)

### Start Server



   ```

1. Start the server:
   ```bash
   npm start
   ```

   Expected output:
   ```
   Usage billing backend listening on http://localhost:4000
   Environment: development
   ```

3. Server is ready on `http://localhost:8000`

### Environment Configuration

Create or edit `.env` file in project root:
```
PORT=4000
NODE_ENV=development
```

If `.env` not found, defaults are used (PORT=4000, NODE_ENV=development).

## Testing


### Complete Test Scenario

Run this PowerShell script to test the full usage flow:



## API Reference

### Create Resource
- **POST** `/api/resources`
- Body: `{name, capacity, ratePerHour}`
- Returns: Resource object with id

### List Resources
- **GET** `/api/resources`
- Returns: Array of all resources

### Get Resource
- **GET** `/api/resources/:resourceId`
- Returns: Resource object

### Start Session
- **POST** `/api/resources/:resourceId/start`
- Body: `{userId}`
- Returns: Session object (billAmount = null)
- Errors: Capacity full, user already using, resource not found

### Stop Session
- **POST** `/api/resources/:resourceId/stop`
- Body: `{userId}`
- Returns: Session object with calculated bill
- Errors: No active session found, resource not found

### Get Resource Summary
- **GET** `/api/resources/:resourceId/summary`
- Returns: Active user count + all sessions history

### List All Sessions
- **GET** `/api/sessions`
- Returns: All sessions (active + completed)

### Get Single Session
- **GET** `/api/sessions/:sessionId`
- Returns: Session object

## Billing Calculation Example

Resource: Meeting Room (₹500/hour)
User: Starts at 10:30, stops at 10:35 (5 minutes)

Calculation:
- Rate per minute = 500 / 60 = 8.33 per minute
- Duration = 5 minutes
- Bill = 8.33 × 5 = 41.67

Result: `billAmount = 41.67`

## Technical Assumptions

1. **No Authentication** - All users are trusted
2. **No Persistence** - Data stored in-memory, lost on restart
3. **Single Server** - No load balancing or clustering
4. **No Race Conditions** - JavaScript's single-threaded nature prevents concurrent access issues
5. **HTTP Only** - No HTTPS, suitable for development/internal use
6. **Synchronous Billing** - Bill calculated immediately
7. **No Rollback** - Sessions cannot be paused or resumed, only stopped
8. **Linear Pricing** - No tiered pricing or discounts
9. **UTC Timestamps** - All times in ISO format (UTC)
10. **Sequential IDs** - Resource and session IDs are sequential integers as strings

## Project Files

```
src/
├── index.js                    # HTTP server, request routing
├── config/env.js              # Environment configuration loader
├── models/store.js            # In-memory data storage
├── services/
│   └── resourceService.js      # Business logic (usage flow, billing)
├── controllers/
│   └── resourceController.js   # Request handlers, response formatting
├── routes/
│   └── resourceRoutes.js       # Route definitions, parameter extraction
└── utils/helpers.js           # Utilities (JSON parsing, HTTP responses)

.env                            # Environment variables (PORT, NODE_ENV)
package.json                    # Project metadata (no dependencies)
README.md                       # This file
```
