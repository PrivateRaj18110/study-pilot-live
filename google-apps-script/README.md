# Swastik Daily 11:00 PM IST Automated Email (Google Apps Script)

100% free forever — sends a rich HTML daily study report straight from Gmail every single night at **11:00 PM IST** to:
- `rajydv141@gmail.com`
- `saritaydv1849@gmail.com`

Works automatically even when Swastik's phone, tablet, or laptop is turned off.

---

## 2-Minute One-Time Setup

1. Open **https://script.google.com** (signed in as `rajydv141@gmail.com`) and click **New project**.
2. Delete the starter code and paste the entire contents of `Code.gs`.
3. Click the **Project Settings (⚙️)** icon on the left → check **Show "appsscript.json"** or set **Time Zone** to **(GMT+05:30) India Standard Time**.
4. Return to the **Editor (`<>`)**:
   - In the top function dropdown, select **`setupDaily11PMTrigger`** → click **Run** → grant Gmail permission once.
   - *(Optional test)* Select **`sendSampleEmailTest`** → click **Run** → check both inboxes!
5. Click **Deploy → New deployment**:
   - Type: **Web app**
   - Execute as: **Me (`rajydv141@gmail.com`)**
   - Who has access: **Anyone**
   - Click **Deploy** and copy the **Web app URL** (looks like `https://script.google.com/macros/s/.../exec`).
6. Connect Study Pilot to that URL:
   - **In the app right now:** Open **Daily Report → 11 PM Auto-Email Setup** → paste the Web App URL → click **Save Settings** & **Check Connection**.
   - **Across all devices on GitHub Pages:** In GitHub (`PrivateRaj18110/study-pilot-live`) → **Settings → Secrets and variables → Actions → Variables** → add `VITE_EMAIL_SYNC_URL` = your Web App URL and re-deploy.
