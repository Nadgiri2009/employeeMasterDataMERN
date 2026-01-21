# Leave Management System - Quick Start Testing Guide

## 🚀 Quick Setup

### 1. Start Backend Server
```bash
cd employee-master-backend
npm run dev
```
Server runs on: http://localhost:8000

### 2. Start Frontend
```bash
cd employee-master
npm run dev
```
Frontend runs on: http://localhost:5173

---

## 👤 Test Accounts

### Employee Account
```
Email: employee@test.com
Password: password123
Role: employee
```

### Admin Account
```
Email: admin@test.com
Password: admin123
Role: admin
```

---

## ✅ Test Scenario 1: Employee Apply Leave

### Steps:
1. Login as employee
2. Navigate to Employee Dashboard → Leave Tab
3. Check current leave balance cards
4. Click "➕ Apply for Leave"
5. Fill form:
   - Leave Type: Casual Leave (CL)
   - Start Date: Tomorrow
   - End Date: 3 days later
   - Days: Auto-calculated (3)
   - Reason: "Family function"
6. Click "Submit Application"

### Expected Results:
✅ Success message appears
✅ Leave shows in history table with "PENDING" badge (⚠️ yellow)
✅ Balance cards update but remaining stays same (not deducted yet)
✅ Modal closes automatically

---

## ✅ Test Scenario 2: Admin Approve Leave

### Steps:
1. Login as admin
2. Go to Admin Dashboard → Leave Requests tab
3. Find the pending leave request
4. Click "✓ Approve" button
5. Review leave details in modal
6. Add comments (optional): "Approved as requested"
7. Click "✓ Confirm Approval"

### Expected Results:
✅ Success message: "Leave approved successfully"
✅ Leave status changes to "APPROVED" (✓ green badge)
✅ Modal closes
✅ "Approve" button disappears
✅ Shows approval date and admin name

### Backend Verification:
✅ Employee's balance is deducted (check balanceDetails)
✅ Leave document has:
   - status: "approved"
   - approvedBy: admin's user ID
   - approvedAt: timestamp
   - comments: "Approved as requested"

---

## ✅ Test Scenario 3: Insufficient Balance

### Steps:
1. Check employee's CL balance: Say 2 days remaining
2. Try to apply for 5 days CL
3. Fill dates for 5 days
4. Click "Submit Application"

### Expected Results:
❌ Error message appears in red alert:
   "Insufficient leave balance. Available: 2 days, Requested: 5 days. You only have 2 days available."
❌ Leave NOT created in database
❌ Modal stays open

---

## ✅ Test Scenario 4: Overlapping Dates

### Steps:
1. Apply for leave: Date range A (Feb 1-5)
2. Leave A status: PENDING
3. Try to apply for leave: Date range B (Feb 3-7) - overlaps with A

### Expected Results:
❌ Error message:
   "Leave dates overlap with existing leave request"
❌ Shows overlapping leave details (ID, dates, status)
❌ Leave NOT created

---

## ✅ Test Scenario 5: Admin Reject Leave

### Steps:
1. Login as admin
2. Find a pending leave
3. Click "✗ Reject" button
4. Modal opens
5. Enter comments (MANDATORY): "Insufficient staffing during this period"
6. Click "✗ Confirm Rejection"

### Expected Results:
✅ Success message: "Leave rejected. No balance deducted."
✅ Status changes to "REJECTED" (✗ red badge)
✅ Balance NOT deducted
✅ Comments visible to employee
✅ Action buttons disappear

---

## ✅ Test Scenario 6: Double Approval Prevention

### Steps:
1. Admin approves a leave (Status: APPROVED)
2. Same or different admin tries to click approve again

### Expected Results:
❌ Error message:
   "Leave already approved. Cannot modify."
❌ No changes to database
❌ Status remains APPROVED

---

## ✅ Test Scenario 7: View Balance Details

### Steps:
1. Login as employee
2. Go to Leave Tab
3. Look at leave balance cards

### Each Card Shows:
```
📊 Leave Type Icon and Name

5           ← Remaining (large, colored)
CL

Total: 8 • Used: 3    ← Breakdown
```

### Verification:
- Remaining = Total - Used
- Used = Count of APPROVED leaves only
- Pending leaves don't affect "Used" count

---

## 🔍 Database Verification Queries

### Check Leave Balance Calculation

**MongoDB Shell:**
```javascript
// Get employee's allotted balance
db.users.findOne(
  { email: "employee@test.com" },
  { "leaveBalance.casualLeave": 1 }
)
// Output: { leaveBalance: { casualLeave: 8 } }

// Count used (approved) leaves
db.leaves.aggregate([
  {
    $match: {
      employee: ObjectId("employee_id_here"),
      leaveType: "casualLeave",
      status: "approved"
    }
  },
  {
    $group: {
      _id: null,
      totalUsed: { $sum: "$days" }
    }
  }
])
// Output: { totalUsed: 3 }

// Remaining = 8 - 3 = 5 ✓
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Balance not updating after approval
**Solution:** Check if leave status is actually "approved" in database
```javascript
db.leaves.findOne({ _id: ObjectId("leave_id") })
// Check: status === "approved"
```

### Issue 2: Can apply for more days than available
**Solution:** Check if backend validation is working
```bash
# Test API directly
curl -X POST http://localhost:8000/api/leave/apply \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "leaveType": "casualLeave",
    "startDate": "2026-02-01",
    "endDate": "2026-02-10",
    "days": 10,
    "reason": "Test"
  }'

# Should return 400 if insufficient balance
```

### Issue 3: Overlapping not detected
**Solution:** Ensure both pending AND approved leaves are checked
```javascript
db.leaves.find({
  employee: ObjectId("employee_id"),
  status: { $in: ["pending", "approved"] },
  startDate: { $lte: ISODate("2026-02-05") },
  endDate: { $gte: ISODate("2026-02-01") }
})
```

---

## 📊 API Testing with Postman

### 1. Employee Apply Leave

**POST** `http://localhost:8000/api/leave/apply`

**Headers:**
```
Authorization: Bearer eyJhbGc...
Content-Type: application/json
```

**Body:**
```json
{
  "leaveType": "casualLeave",
  "startDate": "2026-02-01",
  "endDate": "2026-02-03",
  "days": 3,
  "reason": "Family function"
}
```

**Expected Response (201):**
```json
{
  "message": "Leave application submitted successfully",
  "leave": {
    "_id": "...",
    "employee": "...",
    "leaveType": "casualLeave",
    "startDate": "2026-02-01T00:00:00.000Z",
    "endDate": "2026-02-03T00:00:00.000Z",
    "days": 3,
    "reason": "Family function",
    "status": "pending",
    "createdAt": "..."
  },
  "remainingBalance": 5
}
```

### 2. Admin Approve Leave

**PUT** `http://localhost:8000/api/leave/:leaveId/status`

**Headers:**
```
Authorization: Bearer admin_token_here
Content-Type: application/json
```

**Body:**
```json
{
  "status": "approved",
  "comments": "Approved as requested"
}
```

**Expected Response (200):**
```json
{
  "message": "Leave approved successfully",
  "leave": {
    "_id": "...",
    "status": "approved",
    "approvedBy": "...",
    "approvedAt": "2026-01-21T...",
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

### 3. Get Employee Leave History

**GET** `http://localhost:8000/api/leave/my-leaves`

**Headers:**
```
Authorization: Bearer employee_token
```

**Expected Response (200):**
```json
{
  "leaves": [
    {
      "_id": "...",
      "leaveType": "casualLeave",
      "startDate": "2026-02-01T00:00:00.000Z",
      "endDate": "2026-02-03T00:00:00.000Z",
      "days": 3,
      "reason": "Family function",
      "status": "approved",
      "createdAt": "...",
      "approvedAt": "...",
      "comments": "Approved as requested"
    }
  ],
  "balanceDetails": {
    "casualLeave": {
      "allotted": 8,
      "used": 3,
      "remaining": 5
    },
    "earnedLeave": {
      "allotted": 15,
      "used": 0,
      "remaining": 15
    }
    // ... other leave types
  }
}
```

---

## ✅ Success Criteria Checklist

- [ ] Employee can apply for leave
- [ ] Leave starts with "PENDING" status
- [ ] Balance NOT deducted until approved
- [ ] Admin can view all leave requests
- [ ] Admin can approve with optional comments
- [ ] Admin can reject with mandatory comments
- [ ] On approval: balance is deducted
- [ ] On rejection: balance remains unchanged
- [ ] Cannot apply for more days than available
- [ ] Cannot apply for overlapping dates
- [ ] Cannot approve/reject already processed leave
- [ ] Employee sees Total/Used/Remaining on each card
- [ ] Leave history shows all statuses correctly
- [ ] Dates auto-calculate days correctly

---

## 🎯 Performance Test

### Load Test Scenario:
1. Create 10 employees
2. Each applies for 5 different leaves
3. Admin approves/rejects all (50 actions)
4. Verify all balances are accurate

### Expected Performance:
- Application time: < 500ms
- Approval time: < 300ms
- Balance calculation: < 100ms
- UI refresh: < 1s

---

## 📝 Notes

- **JWT tokens expire** - If you get 401 errors, login again
- **Date format** - Use ISO format: YYYY-MM-DD
- **Status values** - Only: "pending", "approved", "rejected"
- **Leave types** - Must match enum in Leave model
- **Days calculation** - Inclusive of both start and end dates

---

**Testing Last Updated:** January 21, 2026
**System Version:** 1.0.0
