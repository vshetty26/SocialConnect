# Firebase Configuration Instructions

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter your project name (e.g., "social-media-app")
4. Configure Google Analytics (optional)
5. Click "Create project"

## Step 2: Enable Authentication

1. In your Firebase project, go to "Authentication" in the left sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

## Step 3: Setup Realtime Database

1. Go to "Realtime Database" in the left sidebar
2. Click "Create database"
3. Choose location (preferably close to your users)
4. Start in "Test mode" for development
5. Your database will be created

## Step 4: Setup Storage

1. Go to "Storage" in the left sidebar
2. Click "Get started"
3. Start in "Test mode" for development
4. Choose a location
5. Click "Done"

## Step 5: Get Firebase Configuration

1. Go to "Project settings" (gear icon in left sidebar)
2. Scroll down to "Your apps" section
3. Click the web icon `</>`
4. Register your app with a nickname
5. Copy the firebaseConfig object

## Step 6: Replace Configuration in app.js

Replace the firebaseConfig object in `app.js` with your actual configuration:

```javascript
const firebaseConfig = {
    apiKey: "your-actual-api-key",
    authDomain: "your-project.firebaseapp.com",
    databaseURL: "https://your-project-default-rtdb.firebaseio.com/",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "123456789",
    appId: "your-app-id"
};
```

## Step 7: Configure Security Rules (Important!)

### Realtime Database Rules:
```json
{
  "rules": {
    "posts": {
      ".read": "auth != null",
      ".write": "auth != null",
      "$postId": {
        ".validate": "newData.hasChildren(['userId', 'userEmail', 'content', 'timestamp', 'createdAt'])",
        "userId": {
          ".validate": "newData.val() === auth.uid"
        },
        "userEmail": {
          ".validate": "newData.val() === auth.token.email"
        }
      }
    }
  }
}
```

### Storage Rules:
```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /posts/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Step 8: Project Structure

Your project should have these files:

```
your-project/
├── index.html
├── style.css
├── app.js
└── README.md (optional)
```

## Step 9: Testing

1. Open `index.html` in a web browser
2. Test user registration
3. Test user login
4. Test creating posts with text
5. Test creating posts with images
6. Test viewing all posts

## Step 10: Deployment Options

### Option 1: Firebase Hosting
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

### Option 2: GitHub Pages
1. Create a GitHub repository
2. Upload all files
3. Go to Settings > Pages
4. Select source branch
5. Your site will be available at `https://yourusername.github.io/repository-name`

### Option 3: Netlify
1. Drag and drop your project folder to [Netlify](https://netlify.com)
2. Your site will be deployed instantly

## Troubleshooting

### Common Issues:

1. **Firebase not defined**: Make sure Firebase SDK scripts are loaded before app.js
2. **Authentication not working**: Check if Email/Password is enabled in Firebase Console
3. **Images not uploading**: Verify Storage is enabled and rules allow authenticated users
4. **Posts not showing**: Check Realtime Database rules and data structure

### Debug Steps:

1. Open browser Developer Tools (F12)
2. Check Console for error messages
3. Check Network tab for failed requests
4. Verify Firebase configuration is correct

## Features Implemented

✅ **User Authentication** (Login/Signup)
✅ **Real-time Post Creation** (Text + Images)
✅ **Social Media Feed** (All users' posts)
✅ **Image Upload & Preview**
✅ **Timestamp Validation** (Current time only)
✅ **Responsive Design** (Mobile + Desktop)
✅ **Real-time Updates** (Posts appear instantly)
✅ **Image Modal** (Full-screen image viewing)
✅ **User Profiles** (Avatar + Email display)
✅ **Security** (Authentication required)

Your enhanced social media app is now ready to use!