# Employee Leave Management System - Complete Documentation

## 🎯 System Overview

A comprehensive MERN stack Leave Management System with automatic balance tracking, admin approval workflow, and edge case handling.

---

## 📋 Table of Contents

1. [Features](#features)
2. [MongoDB Schemas](#mongodb-schemas)
3. [API Endpoints](#api-endpoints)
4. [Workflow](#workflow)
5. [Edge Case Handling](#edge-case-handling)
6. [Frontend Components](#frontend-components)
7. [Testing Guide](#testing-guide)

---

## ✨ Features

### Employee Features
- ✅ Apply for leave with date range selection
- ✅ View leave balance (Total Allotted, Used, Remaining)
- ✅ Track leave request status (Pending/Approved/Rejected)
- ✅ View complete leave history
- ✅ Real-time balance validation before submission
- ✅ Automatic days calculation

### Admin Features
- ✅ View all leave requests with filters
- ✅ Approve/Reject leaves with comments
- ✅ Automatic balance deduction on approval
- ✅ Leave statistics dashboard
- ✅ Employee leave balance overview
- ✅ Prevent double approval/rejection

### System Features
- ✅ 13 different leave types supported
- ✅ Overlapping date detection
- ✅ Insufficient balance prevention
- ✅ Audit trail with timestamps
- ✅ Role-based access control

---

## 🗄️ MongoDB Schemas

### 1. User Schema (models/User.js)

```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (default: 'employee'),
  
  // Leave Balance - Starting allocation
  leaveBalance: {
    // Service-Based Leaves
    earnedLeave: Number (default: 15),
    halfPayLeave: Number (default: 20),
    commutedLeave: Number (default: 0),
    leaveNotDue: Number (default: 0),
    
    // Personal & Family Leaves
    casualLeave: Number (default: 8),
    maternityLeave: Number (default: 0),
    paternityLeave: Number (default: 0),
    childCareLeave: Number (default: 0),
    studyLeave: Number (default: 0),
    extraordinaryLeave: Number (default: 0),
    
    // Special & Injury-Related Leaves
    specialDisabilityLeave: Number (default: 0),
    hospitalLeave: Number (default: 0),
    quarantineLeave: Number (default: 0)
  },
  
  timestamps: true
}
```

**Key Points:**
- `leaveBalance` stores the **TOTAL ALLOTTED** leaves for each type
- Actual **USED** leaves are calculated from approved Leave documents
- **REMAINING** = ALLOTTED - USED (calculated dynamically)

### 2. Leave Schema (models/Leave.js)

```javascript
{
  employee: ObjectId (ref: 'User', required),
  leaveType: String (enum: [...], required),
  startDate: Date (required),
  endDate: Date (required),
  days: Number (required),
  reason: String (required),
  
  status: String (enum: ['pending', 'approved', 'rejected'], default: 'pending'),
  
  approvedBy: ObjectId (ref: 'User'),
  approvedAt: Date,
  rejectedAt: Date,
  comments: String,
  
  timestamps: true
}
```

**Key Points:**
- Status always starts as `pending`
- Balance is deducted ONLY when status becomes `approved`
- `approvedAt` and `rejectedAt` track action timestamps
- `comments` store admin's reason for approval/rejection

---

## 🔌 API Endpoints

### Employee Endpoints

#### 1. Apply for Leave
```http
POST /api/leave/apply
Authorization: Bearer <employee_token>

Request Body:
{
  "leaveType": "casualLeave",
  "startDate": "2026-02-01",
  "endDate": "2026-02-03",
  "days": 3,
  "reason": "Family function"
}

Success Response (201):
{
  "message": "Leave application submitted successfully",
  "leave": { ...leave object },
  "remainingBalance": 5
}

Error Responses:
- 400: Insufficient balance
- 400: Overlapping dates
- 400: Invalid date range
```

#### 2. Get My Leaves
```http
GET /api/leave/my-leaves
Authorization: Bearer <employee_token>

Response:
{
  "leaves": [...array of leave objects],
  "balanceDetails": {
    "casualLeave": {
      "allotted": 8,
      "used": 3,
      "remaining": 5
    },
    ...
  }
}
```

#### 3. Get Leave Balance
```http
GET /api/leave/balance
Authorization: Bearer <employee_token>

Response:
{
  "casualLeave": {
    "allotted": 8,
    "used": 3,
    "remaining": 5,
    "pending": 1
  },
  ...
}
```

### Admin Endpoints

#### 1. Get All Leaves
```http
GET /api/leave/all?status=pending&leaveType=casualLeave
Authorization: Bearer <admin_token>

Response: [
  {
    "_id": "...",
    "employee": {
      "name": "John Doe",
      "email": "john@example.com"
    },
    "leaveType": "casualLeave",
    "startDate": "2026-02-01",
    "endDate": "2026-02-03",
    "days": 3,
    "reason": "Family function",
    "status": "pending",
    "createdAt": "2026-01-20T10:00:00Z"
  }
]
```

#### 2. Approve/Reject Leave
```http
PUT /api/leave/:id/status
Authorization: Bearer <admin_token>

Request Body:
{
  "status": "approved",  // or "rejected"
  "comments": "Approved as requested"
}

Success Response (Approval):
{
  "message": "Leave approved successfully",
  "leave": { ...updated leave object },
  "balanceInfo": {
    "type": "casualLeave",
    "allotted": 8,
    "usedBefore": 0,
    "usedNow": 3,
    "remaining": 5
  }
}

Error Responses:
- 400: Already approved/rejected
- 400: Insufficient balance (at approval time)
- 400: Overlapping with approved leave
```

#### 3. Get Leave Statistics
```http
GET /api/leave/statistics
Authorization: Bearer <admin_token>

Response:
{
  "total": 150,
  "pending": 12,
  "approved": 120,
  "rejected": 18,
  "byType": {
    "casualLeave": 45,
    "earnedLeave": 60,
    ...
  }
}
```

---

## 🔄 Workflow

### Employee Apply Leave Workflow

```
1. Employee fills leave form
   ↓
2. Frontend validates dates and calculates days
   ↓
3. POST /api/leave/apply with leave details
   ↓
4. Backend Validations:
   ✓ Check all required fields
   ✓ Validate date range
   ✓ Calculate used leaves from approved leaves
   ✓ Check remaining balance (allotted - used)
   ✓ Check for overlapping pending/approved leaves
   ↓
5. If all valid:
   - Create Leave document with status='pending'
   - Return success with remaining balance
   ↓
6. Frontend refreshes leave list
   - Shows "PENDING" status
   - Balance NOT yet deducted
```

### Admin Approval Workflow

```
1. Admin views leave request
   ↓
2. Admin clicks "Approve" or "Reject"
   ↓
3. Admin enters comments (mandatory for rejection)
   ↓
4. PUT /api/leave/:id/status with status and comments
   ↓
5. Backend Checks:
   ✓ Leave is still pending (prevent double action)
   ✓ If approving:
     - Recalculate balance (ensure still sufficient)
     - Check no overlapping approved leaves
   ↓
6. Update Leave document:
   - Set status to 'approved' or 'rejected'
   - Set approvedBy to admin's ID
   - Set approvedAt or rejectedAt timestamp
   - Save comments
   ↓
7. If APPROVED:
   - Balance is now VIRTUALLY deducted
   - (Used leaves = sum of all approved leaves)
   ↓
8. If REJECTED:
   - No balance deduction
   - Employee can reapply
```

---

## ⚠️ Edge Case Handling

### 1. Insufficient Balance

**Scenario:** Employee applies for 5 days CL but only has 3 days remaining

**Prevention:**
```javascript
// At application time
const usedLeaves = await calculateUsedLeaves(employeeId, leaveType);
const remainingBalance = employee.leaveBalance[leaveType] - usedLeaves;

if (remainingBalance < requestedDays) {
  return 400: "Insufficient leave balance"
}
```

**Also checked at approval time** in case employee has multiple pending requests

### 2. Overlapping Dates

**Scenario:** Employee applies for leave on dates they already have pending/approved leave

**Prevention:**
```javascript
// Check for any pending or approved leaves that overlap
const overlapping = await Leave.findOne({
  employee: employeeId,
  status: { $in: ['pending', 'approved'] },
  $or: [
    { startDate: { $lte: endDate }, endDate: { $gte: startDate } }
  ]
});

if (overlapping) {
  return 400: "Leave dates overlap with existing leave request"
}
```

### 3. Double Approval/Rejection

**Scenario:** Admin tries to approve already approved leave

**Prevention:**
```javascript
// Before updating status
if (leave.status !== 'pending') {
  return 400: "Leave already approved/rejected. Cannot modify."
}
```

### 4. Race Condition (Multiple Pending Requests)

**Scenario:** 
- Employee has 5 days CL remaining
- Applies for Leave A (3 days) - PENDING
- Applies for Leave B (3 days) - PENDING
- Admin approves Leave A (now 2 days remaining)
- Admin tries to approve Leave B (needs 3 days)

**Prevention:**
```javascript
// At approval time, RECALCULATE balance
const usedLeaves = await calculateUsedLeaves(employeeId, leaveType);
const remainingBalance = employee.leaveBalance[leaveType] - usedLeaves;

if (remainingBalance < leave.days) {
  return 400: "Cannot approve. Insufficient balance at this time."
}
```

### 5. Invalid Date Range

**Scenario:** End date is before start date

**Prevention:**
```javascript
if (new Date(endDate) < new Date(startDate)) {
  return 400: "End date cannot be before start date"
}
```

### 6. Days Calculation Mismatch

**Scenario:** Frontend sends 5 days but date range is actually 3 days

**Prevention:**
```javascript
const calculatedDays = Math.ceil((endDate - startDate) / (1000*60*60*24)) + 1;

if (calculatedDays !== parseInt(days)) {
  return 400: "Days mismatch. Expected X days, got Y"
}
```

---

## 🎨 Frontend Components

### 1. LeaveTab.jsx (Employee View)

**Features:**
- 13 leave type cards showing:
  - Remaining balance (large number)
  - Total allotted
  - Total used
- "Apply for Leave" button
- Leave history table with status badges
- Real-time balance updates

**Balance Calculation:**
```javascript
// Received from backend
const balanceDetails = {
  casualLeave: {
    allotted: 8,    // From User.leaveBalance
    used: 3,        // Count of approved leaves
    remaining: 5    // allotted - used
  }
}
```

### 2. AdminPage.jsx (Admin View)

**Features:**
- Leave Requests tab with:
  - Status filters (Pending/Approved/Rejected)
  - Leave type filters
  - Statistics badges
- Enhanced leave table showing:
  - Employee details
  - Leave type badge
  - Date range
  - Days requested
  - Reason
  - Current status
  - Applied date
- Approval/Rejection modal with:
  - Leave details summary
  - Comments input (mandatory for rejection)
  - Confirmation warning
  - Balance deduction preview

---

## 🧪 Testing Guide

### Test Case 1: Successful Leave Application

```
1. Login as employee
2. Navigate to Leave Tab
3. Click "Apply for Leave"
4. Select leave type: "Casual Leave"
5. Select dates: 2026-02-01 to 2026-02-03 (3 days)
6. Enter reason: "Family function"
7. Click "Submit Application"

Expected:
- Success message displayed
- Leave appears in history with "PENDING" status
- Balance cards update (pending +3, but remaining unchanged)
```

### Test Case 2: Insufficient Balance

```
1. Check CL balance: 2 days remaining
2. Try to apply for 5 days CL
3. Click submit

Expected:
- Error: "Insufficient leave balance. Available: 2 days, Requested: 5 days"
- Leave NOT created
```

### Test Case 3: Admin Approval

```
1. Login as admin
2. Go to "Leave Requests" tab
3. Find pending leave
4. Click "Approve"
5. Enter comments (optional)
6. Confirm

Expected:
- Leave status changes to "APPROVED"
- Success message: "Leave approved successfully"
- Employee's balance is deducted
- Cannot approve again (button disappears)
```

### Test Case 4: Admin Rejection

```
1. Login as admin
2. Find pending leave
3. Click "Reject"
4. Enter comments: "Insufficient staffing" (mandatory)
5. Confirm

Expected:
- Leave status changes to "REJECTED"
- Balance NOT deducted
- Employee can see rejection with comments
```

### Test Case 5: Overlapping Dates

```
1. Apply for leave: 2026-02-01 to 2026-02-05 (PENDING)
2. Try to apply for: 2026-02-03 to 2026-02-07

Expected:
- Error: "Leave dates overlap with existing leave request"
- Shows details of overlapping leave
```

### Test Case 6: Double Approval Prevention

```
1. Admin approves leave A
2. Same admin tries to approve leave A again

Expected:
- Error: "Leave already approved. Cannot modify."
```

---

## 📊 Database Queries for Verification

### Check Employee's Leave Balance

```javascript
// Get allotted
db.users.findOne(
  { email: "employee@example.com" },
  { leaveBalance: 1 }
)

// Get used (count approved)
db.leaves.aggregate([
  { $match: { 
    employee: ObjectId("..."),
    leaveType: "casualLeave",
    status: "approved"
  }},
  { $group: { 
    _id: null, 
    totalDays: { $sum: "$days" }
  }}
])

// Calculate remaining
remaining = allotted - used
```

### Check All Pending Leaves

```javascript
db.leaves.find({
  status: "pending"
}).sort({ createdAt: -1 })
```

### Check Overlapping Leaves

```javascript
db.leaves.find({
  employee: ObjectId("..."),
  status: { $in: ["pending", "approved"] },
  startDate: { $lte: ISODate("2026-02-05") },
  endDate: { $gte: ISODate("2026-02-01") }
})
```

---

## 🔐 Security Considerations

1. **Authentication Required**
   - All routes protected with JWT middleware
   - Role-based access (employee vs admin)

2. **Authorization**
   - Employees can only view/apply their own leaves
   - Admins can view/manage all leaves

3. **Validation**
   - Backend validates all inputs
   - Dates, days, leave types sanitized
   - Prevent SQL injection (using Mongoose)

4. **Audit Trail**
   - All actions timestamped
   - Admin actions tracked (approvedBy field)
   - Comments stored for accountability

---

## 🚀 Deployment Checklist

- [ ] Set environment variables (MONGO_URI, JWT_SECRET)
- [ ] Initialize employee leave balances
- [ ] Test all API endpoints
- [ ] Verify email notifications (if implemented)
- [ ] Set up backup strategy for leave data
- [ ] Configure CORS for frontend domain
- [ ] Set up logging for leave actions
- [ ] Create admin account for testing

---

## 📝 API Response Examples

### Successful Leave Application
```json
{
  "message": "Leave application submitted successfully",
  "leave": {
    "_id": "65abc123...",
    "employee": "65xyz789...",
    "leaveType": "casualLeave",
    "startDate": "2026-02-01T00:00:00.000Z",
    "endDate": "2026-02-03T00:00:00.000Z",
    "days": 3,
    "reason": "Family function",
    "status": "pending",
    "createdAt": "2026-01-21T10:30:00.000Z"
  },
  "remainingBalance": 5
}
```

### Approval Response
```json
{
  "message": "Leave approved successfully",
  "leave": {
    "_id": "65abc123...",
    "status": "approved",
    "approvedBy": "65admin456...",
    "approvedAt": "2026-01-22T14:20:00.000Z",
    "comments": "Approved as requested"
  },
  "balanceInfo": {
    "type": "casualLeave",
    "allotted": 8,
    "usedBefore": 0,
    "usedNow": 3,
    "remaining": 5
  }
}
```

### Error Response (Insufficient Balance)
```json
{
  "message": "Insufficient leave balance. Available: 2 days, Requested: 5 days",
  "availableBalance": 2,
  "requested": 5
}
```

---

## 🎯 Key Takeaways

1. **Balance is NEVER directly modified** - It's calculated from approved leaves
2. **Status workflow:** pending → approved/rejected (one-way, no reversal)
3. **Validation happens TWICE** - at application AND at approval
4. **Edge cases are comprehensively handled** - See section above
5. **Audit trail is complete** - Who, when, why for every action

---

## 📞 Support & Maintenance

For issues or questions:
- Check MongoDB logs for data inconsistencies
- Verify JWT tokens are valid
- Ensure employee has sufficient balance
- Check for overlapping date ranges
- Review admin approval comments

---

**System Status:** ✅ Production Ready
**Last Updated:** January 21, 2026
**Version:** 1.0.0
