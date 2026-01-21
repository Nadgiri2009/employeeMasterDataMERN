# Employee Master - Quick User Guide

## 🚀 Getting Started

### Login
1. Navigate to http://localhost:5174/
2. Click **🔐 Employee Login** or **👨‍💼 Admin Login**
3. Enter your credentials

### Accessing Your Profile
After logging in as an employee:
- Click **📝 My Profile** in the navbar
- Your profile will display with all 5 tabs

---

## 📝 Personal Tab (👤 Personal Information)

### Features
- **Auto-save**: Data saves automatically when you leave a field
- **Age Calculation**: Enter DOB → Age auto-calculates
- **Salary Range**: Enter salary amount → Range auto-displays
- **File Uploads**: Upload photos (up to 10MB each)

### How to Use
1. Fill in your personal information
2. Fields save automatically as you type/leave field
3. Check MongoDB Compass to verify data persistence

---

## 🎓 Education Tab (🎓 Education)

### Features
- Add multiple education records
- Track education level, board/university, year, marks
- Edit or delete education entries

### How to Use
1. Click **Add Education Record** button
2. Fill in education details
3. Click **Save** in the modal
4. View/Edit/Delete from the table below

---

## 👨‍👩‍👧 Family Tab (👨‍👩‍👧 Family)

### Features
- Add family members
- **Auto-calculate age** from Date of Birth
- Track pension eligibility
- Store contact information

### How to Use
1. Click **Add Family Member** button
2. Enter family member details
3. Select **Date of Birth** → Age auto-calculates
4. Check **Pension** checkbox if applicable
5. Enter pension percentage if needed
6. Click **Save**

---

## 📄 Documents Tab (📄 Documents)

### Features
- **Single Upload Button**: Upload one document at a time
- **Mandatory Document Name**: Must specify what document it is
- **File Limits**:
  - Max 20MB per file
  - Allowed formats: PDF, JPG/JPEG
- **Mini Card Display**: View documents in organized cards
- **View/Download/Remove**: Full control over documents

### How to Use
1. Click **⬆️ Upload Document** button
2. Enter **Document Name/Type** (e.g., "Aadhar Card", "PAN Card")
3. Select a PDF or JPG file
4. Click **⬆️ Upload**
5. Document appears in mini card format
6. Click **👁️** to view, **⬇️** to download, **🗑️** to remove

---

## 📅 Leave Tab (📅 Leave)

### Features
- **Color-coded Cards**: Each leave type has a unique color
- **Remaining Balance**: Shows how many days left for each type
- **Leave History**: View all your leave applications
- **Apply for Leave**: Submit new leave requests

### Leave Types
- 💼 Earned Leave
- ⏰ Half Pay Leave
- 😎 Casual Leave
- 👶 Maternity Leave
- 👨‍👧 Paternity Leave
- 👪 Child Care Leave
- 📚 Study Leave
- ♿ Special Disability Leave
- 🏥 Hospital Leave
- 🦠 Quarantine Leave
- ✨ Extraordinary Leave

### How to Use
1. View your remaining leave balance in colored cards
2. Click **➕ Apply for Leave** button
3. Select leave type
4. Choose start and end dates
5. Enter reason
6. Click **Submit Leave Request**
7. Check status in the table (Pending/Approved/Rejected)

---

## 💾 Saving Your Data

### Auto-Save Features
- ✅ Personal tab: Saves as you fill fields
- ✅ All tabs: Save individually without page reload
- ✅ Data persists after logout and re-login
- ✅ No need for "Save All" button (auto-save is active)

### Manual Save (Optional)
- Click **💾 Save All Changes** at bottom of profile page
- Confirms all data is properly saved

---

## 📱 Mobile & Responsive Design

### Mobile Features
- Responsive navbar with collapse menu
- Touch-friendly buttons and form fields
- Optimized grid layouts for small screens
- Full functionality on tablets and phones

---

## 🎨 Design Features

### Color Scheme
- **Blue** (#0d6efd): Primary actions
- **Cyan** (#0dcaf0): Accent color
- **Green** (#198754): Success messages
- **Red** (#dc3545): Errors/Warnings
- **Yellow** (#ffc107): Warnings

### Icons
- 📊 Dashboard/Analytics
- 👤 User/Profile
- 🔐 Login/Security
- 📝 Edit/Documents
- 📅 Calendar/Dates
- 💾 Save
- ⬆️ Upload
- ⬇️ Download
- 🗑️ Delete
- 👁️ View

---

## ⚙️ Technical Details

### Browser Support
- Chrome/Chromium ✅
- Firefox ✅
- Safari ✅
- Edge ✅
- Mobile Browsers ✅

### Data Storage
- All data stored in MongoDB
- Personal information with 50+ fields
- Nested structures for education/family/documents
- Leave balance tracking
- Auto-calculated fields (age, retirement date, salary range)

### Performance
- GPU-accelerated animations
- Smooth transitions
- Lazy loading for large forms
- Optimized image storage (Base64, max 20MB)

---

## 🐛 Troubleshooting

### Data Not Saving?
1. Check browser console (F12) for errors
2. Verify you're logged in
3. Check backend is running (port 8000)
4. Try refreshing the page

### File Upload Issues?
1. Check file size (max 20MB)
2. Verify file format (PDF or JPG only)
3. Enter document name/type
4. Check browser file upload permissions

### Age Not Calculating?
1. Make sure to use date picker
2. Enter date in YYYY-MM-DD format
3. Click outside the field to trigger calculation

### Leave Balance Shows 0?
1. Check with admin to initialize leave balance
2. Leave applications may not have deducted yet
3. Ensure you're logged in as correct employee

---

## 👨‍💼 Admin Features

As an admin, you can:
- View all employee profiles
- Approve/Reject leave applications
- Manage employee data
- Track attendance and leaves
- Generate reports

---

## 📞 Support

For issues or questions:
1. Check this guide first
2. Check browser console for error messages
3. Contact your administrator
4. Check MongoDB Compass for data persistence

---

## 📝 Notes

- **Auto-save is enabled**: You don't need to manually save each field
- **No data loss**: All changes persist even after logout
- **Mobile-friendly**: Works perfectly on phones and tablets
- **Modern UI**: Clean, intuitive interface with visual feedback
- **Secure**: JWT-based authentication with role-based access

---

**Last Updated**: January 2024
**Version**: 2.0
**Status**: Production Ready ✅
