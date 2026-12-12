# HIRA TRADING INC — Wholesale Winter Apparel Portal

Pure **HTML, CSS, and JavaScript** wholesale catalog and inventory management website with live **Firebase Firestore** cloud sync across all phones and browsers — zero build tools required.

## Files Included for GitHub Pages
- `index.html` — Semantic page shell
- `styles.css` — Complete responsive stylesheet
- `app.js` — Native ES module application (Firebase CDN ESM + WhatsApp ordering + high-DPI Canvas PNG Order Sheet with garment photos)
- `firebase-applet-config.json` — Firebase project & Firestore database config
- `images/` — Studio garment photography

## Publishing on GitHub Pages (Zero Build Step)
1. Upload `index.html`, `styles.css`, `app.js`, `firebase-applet-config.json`, and the `images/` folder to your GitHub repository.
2. Open **Settings → Pages** and select **Deploy from a branch → `main` → `/ (root)`** (or use the included GitHub Actions workflow).
3. **One-Time Firebase Setup for SMS OTP & Admin Sign-In**:
   - In **Firebase Console → Authentication → Sign-in method**, enable **Phone** so customers and the authorized Admin (`8722260556`) receive SMS OTP codes on every login.
   - In **Firebase Console → Authentication → Settings → Authorized domains**, add your `<username>.github.io` domain so Phone OTP and Owner Admin sign-in work on your published GitHub Pages site.
