# 🎂 MCC Birthday Club — MAHIYA CAFE & CANTEEN
*घर से दूर, घर का खाना*

**APK download (always the latest):**
https://github.com/nishantnion/youtube/releases/download/latest/MCC-Birthday-Club.apk

## How it works
1. **Google setup (once)**: in the app, open Setup → *Code copy karo* → *Google Script kholo* → paste → choose `setup` → ▶ Run → Allow.
   This creates the customer **Google Form**, the **Customers** sheet and the **MCC Customer Birthdays** calendar in mcc.mahiya@gmail.com.
2. Paste the form link from the email into the app, then tap **WhatsApp group mein form bhejo**.
3. Every form entry → saved to the sheet + yearly 🎂 event in the calendar (automatic).
4. Every morning (default 9 AM) the app notifies you; tap **Wish bhejo** / **Group mein** to send on WhatsApp.

## Folders
- `android/`: Android app (Java + WebView UI in `app/src/main/assets/www`). Reads birthdays from the phone's synced Google Calendar.
- `apps-script/Code.gs`: Google Apps Script (form, sheet, calendar, daily email backup).
- `.github/workflows/build-apk.yml`: builds and publishes the APK on every push.

> Note: WhatsApp does not allow any app to post into a group by itself. The app prepares the message and opens WhatsApp; you press Send.
