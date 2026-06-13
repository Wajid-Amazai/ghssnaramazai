# 🔥 FIREBASE SETUP CHECKLIST

Complete this checklist to set up Firebase for your GHSS website.

---

## ✅ STEP 1: CREATE FIREBASE PROJECT

- [ ] Go to [Firebase Console](https://console.firebase.google.com/)
- [ ] Click "Create Project" or "Add Project"
- [ ] Enter Project Name: `GHSS-Nara-Amazai`
- [ ] Accept terms and conditions
- [ ] Choose to disable/enable Google Analytics (optional)
- [ ] Click "Create Project"
- [ ] Wait for project creation (2-3 minutes)

---

## ✅ STEP 2: GET FIREBASE CONFIG

- [ ] In Firebase Console, click Settings icon (gear) → Project Settings
- [ ] Go to "General" tab
- [ ] Scroll down to "Your apps"
- [ ] Click "</>" (Web icon) to create web app
- [ ] Enter App Nickname: `GHSS Website`
- [ ] Check "Also set up Firebase Hosting"
- [ ] Click "Register app"
- [ ] Copy the Firebase config object (looks like code)
- [ ] Click "Continue to console"

**Your config should look like:**
```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "ghss-...firebaseapp.com",
  projectId: "ghss-...",
  storageBucket: "ghss-....appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc...",
};
```

---

## ✅ STEP 3: UPDATE PROJECT CONFIG FILE

- [ ] Open `js/firebase-config.js` in text editor
- [ ] Find the `firebaseConfig` variable
- [ ] Replace `YOUR_API_KEY` with your apiKey
- [ ] Replace `YOUR_PROJECT_ID` with your projectId
- [ ] Replace other placeholders with your values
- [ ] Save the file

---

## ✅ STEP 4: ENABLE AUTHENTICATION

- [ ] In Firebase Console, click "Authentication" (left sidebar)
- [ ] Click "Get Started"
- [ ] Go to "Sign-in method" tab
- [ ] Click "Email/Password"
- [ ] Enable "Email/Password" toggle
- [ ] Click "Save"
- [ ] Go to "Users" tab
- [ ] Click "Add user"
- [ ] Enter:
  - Email: `admin@ghss.edu.pk`
  - Password: `YourStrongPassword123!`
- [ ] Click "Add user"
- [ ] Note down the User ID (you'll need it)

---

## ✅ STEP 5: CREATE FIRESTORE DATABASE

- [ ] In Firebase Console, click "Firestore Database" (left sidebar)
- [ ] Click "Create database"
- [ ] Select location: Choose `asia-southeast1 (Singapore)` or closest to Pakistan
- [ ] Select "Start in production mode"
- [ ] Click "Create"
- [ ] Wait for database creation (1-2 minutes)

---

## ✅ STEP 6: CREATE FIRESTORE COLLECTIONS

In Firestore, create these collections with sample data:

### Collection 1: administrators
- [ ] Click "Start collection"
- [ ] Collection ID: `administrators`
- [ ] Document ID: [use auto ID]
- [ ] Add field (for each):
  - `uid` (string): [your User ID from Step 4]
  - `email` (string): `admin@ghss.edu.pk`
  - `role` (string): `admin`
  - `createdAt` (timestamp): today's date
- [ ] Click "Save"

### Collection 2: schoolInfo
- [ ] Create collection: `schoolInfo`
- [ ] Document ID: `settings`
- [ ] Add fields:
  - `schoolName` (string): "GHSS Nara Amazai Haripur"
  - `tagline` (string): "Excellence in Education"
  - `urdu` (string): "حکومتی اعلیٰ ثانوی سکول نارا امزائی"
  - `phone` (string): "(051) XXXX-XXXX"
  - `email` (string): "info@ghss.edu.pk"
  - `address` (string): "Nara Amazai, Haripur, KPK"
  - `about` (string): "Government Higher Secondary School..."
  - `updatedAt` (timestamp): today

### Collection 3: websiteAppearance
- [ ] Create collection: `websiteAppearance`
- [ ] Document ID: `branding`
- [ ] Add fields:
  - `heroTitle` (string): "Welcome to GHSS Nara Amazai"
  - `heroSubtitle` (string): "Excellence in Education"
  - `footerInfo` (string): "Footer text here..."
  - `heroImageUrl` (string): "" (leave empty)
  - `schoolLogoUrl` (string): "" (leave empty)
  - `eduLogoUrl` (string): "" (leave empty)
  - `updatedAt` (timestamp): today

### Collection 4: principal
- [ ] Create collection: `principal`
- [ ] Document ID: `current`
- [ ] Add fields:
  - `name` (string): "Dr. Muhammad Ali"
  - `qualification` (string): "M.A., B.Ed"
  - `message` (string): "Education is the foundation..."
  - `photoUrl` (string): "" (leave empty)
  - `updatedAt` (timestamp): today

### Collection 5: vicePrincipal
- [ ] Create collection: `vicePrincipal`
- [ ] Document ID: `current`
- [ ] Add fields:
  - `name` (string): "Mrs. Ayesha Khan"
  - `qualification` (string): "M.A., B.Ed"
  - `message` (string): "Every student has potential..."
  - `photoUrl` (string): "" (leave empty)
  - `updatedAt` (timestamp): today

### Collection 6: formerPrincipals
- [ ] Create collection: `formerPrincipals`
- [ ] Auto-create document with fields:
  - `name` (string): "Former Principal Name"
  - `tenure` (string): "1998-2005"
  - `description` (string): "Brief biography..."
  - `photoUrl` (string): ""

### Collection 7: staff
- [ ] Create collection: `staff`
- [ ] Auto-create document with fields:
  - `name` (string): "Teacher Name"
  - `qualification` (string): "M.A., B.Ed"
  - `designation` (string): "SS Urdu"
  - `subject` (string): "Urdu"
  - `photoUrl` (string): ""

### Collection 8: notices
- [ ] Create collection: `notices`
- [ ] Auto-create document with fields:
  - `title` (string): "Notice Title"
  - `description` (string): "Notice content..."
  - `date` (timestamp): today
  - `updatedAt` (timestamp): today

### Collection 9: achievements
- [ ] Create collection: `achievements`
- [ ] Auto-create document with fields:
  - `title` (string): "Achievement"
  - `description` (string): "Details..."
  - `date` (timestamp): today
  - `imageUrl` (string): ""

### Collection 10: booksNotes
- [ ] Create collection: `booksNotes`
- [ ] Auto-create document with fields:
  - `title` (string): "Book Title"
  - `class` (string): "9th"
  - `subject` (string): "Physics"
  - `type` (string): "notes" (or "book", "assignment", "pastpaper")
  - `fileUrl` (string): ""
  - `fileName` (string): "file.pdf"

### Collection 11: results
- [ ] Create collection: `results`
- [ ] Auto-create document with fields:
  - `title` (string): "Results Title"
  - `class` (string): "12th"
  - `fileUrl` (string): ""
  - `fileName` (string): "results.pdf"

### Collection 12: gallery
- [ ] Create collection: `gallery`
- [ ] Auto-create document with fields:
  - `category` (string): "Sports" (or other)
  - `title` (string): "Photo Title"
  - `imageUrl` (string): ""

---

## ✅ STEP 7: SETUP STORAGE

- [ ] In Firebase Console, click "Storage" (left sidebar)
- [ ] Click "Get Started"
- [ ] Select "Start in production mode"
- [ ] Select location: `asia-southeast1 (Singapore)` or closest
- [ ] Click "Create"
- [ ] Create folders (by uploading file then organizing):
  - [ ] principal/
  - [ ] vicePrincipal/
  - [ ] formerPrincipals/
  - [ ] staff/
  - [ ] hero/
  - [ ] logos/
  - [ ] books/
  - [ ] notes/
  - [ ] assignments/
  - [ ] pastpapers/
  - [ ] achievements/
  - [ ] gallery/
  - [ ] results/

---

## ✅ STEP 8: CONFIGURE SECURITY RULES

### Firestore Rules

- [ ] In Firestore Database, go to "Rules" tab
- [ ] Replace all content with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Anyone can read
    match /{document=**} {
      allow read: if true;
    }
    
    // Only authenticated admin can write
    match /{document=**} {
      allow write: if request.auth != null && 
                      get(/databases/$(database)/documents/administrators/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

- [ ] Click "Publish"

### Storage Rules

- [ ] In Storage, go to "Rules" tab
- [ ] Replace all content with:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Anyone can read
    match /{allPaths=**} {
      allow read: if true;
    }
    
    // Authenticated users can upload
    match /{allPaths=**} {
      allow write: if request.auth != null;
    }
  }
}
```

- [ ] Click "Publish"

---

## ✅ STEP 9: TEST CONFIGURATION

- [ ] Open `index.html` in browser
- [ ] Check console for Firebase initialization message
- [ ] Go to `admin/login.html`
- [ ] Try logging in with:
  - Email: `admin@ghss.edu.pk`
  - Password: (the password you set)
- [ ] Verify you can access admin dashboard

---

## ✅ STEP 10: DEPLOY (Optional)

### Deploy to Firebase Hosting

- [ ] Install Firebase CLI:
```bash
npm install -g firebase-tools
```

- [ ] Initialize Firebase:
```bash
firebase init hosting
```

- [ ] Select project: GHSS-Nara-Amazai
- [ ] Deploy:
```bash
firebase deploy
```

- [ ] Visit the provided URL

---

## ⚠️ IMPORTANT NOTES

1. **Never commit your Firebase config to public repositories**
2. **Keep your admin password secure**
3. **Regularly backup your data**
4. **Monitor your Firebase usage and costs**
5. **Test everything before going live**

---

## 🐛 TROUBLESHOOTING

### Problem: "Firebase is not defined"
**Solution:** 
- Check internet connection
- Verify Firebase CDN links in HTML
- Clear browser cache

### Problem: "Permission denied" error
**Solution:**
- Check Security Rules
- Verify admin user exists
- Check Firestore collections created

### Problem: Can't upload files
**Solution:**
- Check Storage rules
- Check file size (max 5MB for testing)
- Verify storage initialized

### Problem: Authentication fails
**Solution:**
- Verify admin user created in Firebase
- Check firebase-config.js is correct
- Try resetting password in Firebase

---

## 📊 NEXT STEPS

Once Firebase is set up:

1. ✅ Upload school logo via admin dashboard
2. ✅ Upload hero image
3. ✅ Add principal and VP information
4. ✅ Add staff members
5. ✅ Post first notice
6. ✅ Upload sample materials
7. ✅ Test all pages
8. ✅ Deploy to hosting

---

## ✅ FINAL CHECKLIST

- [ ] Firebase project created
- [ ] Firebase config obtained and updated
- [ ] Authentication enabled
- [ ] Admin user created
- [ ] Firestore database created
- [ ] All collections created
- [ ] Storage created
- [ ] Security rules updated
- [ ] Everything tested
- [ ] Ready for admin to start managing content

---

**Firebase Setup Complete!** ✨

You're now ready to start using your GHSS website.

Next: Follow ADMIN_QUICK_GUIDE.md for common tasks.
