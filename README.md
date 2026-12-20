# মাদ্রাসাতুল হাদিস নাজির বাজার, ঢাকা — অনলাইন ম্যানেজমেন্ট পোর্টাল

এই রিপোজিটরিটি সরাসরি **GitHub Pages**-এ ওয়েবসাইট হিসেবে চালানোর এবং **Google Sheets / Apps Script**-এ ডেটা সিঙ্ক করার জন্য সম্পূর্ণ প্রস্তুত।

## ফাইল তালিকা
- `index.html` — মূল ৬-প্যানেল ওয়েব পোর্টাল (অটো-লগইন ও দ্রুত টেস্ট বাটন সম্পূর্ণ বন্ধ)
- `config.js` — Google Apps Script Web App URL ও Sync Token বসানোর ফাইল
- `google_apps_script_Code.gs` — Google Sheet-এ পেস্ট করার ব্যাকএন্ড কোড
- `.nojekyll` — GitHub Pages-এ কোনো বাধা ছাড়াই সরাসরি ফাইল সার্ভ করার জন্য
- `saiful_islam_madrasa_class5.xlsx` — ৫ শিট বিশিষ্ট এক্সেল রেকর্ড ফাইল

## ধাপ ১: Google Sheets / Apps Script সেটআপ
1. নতুন একটি Google Sheet খুলুন: `https://sheets.new`
2. মেনু থেকে **Extensions → Apps Script** খুলুন।
3. আগের কোড মুছে `google_apps_script_Code.gs` ফাইলের পুরো কোড পেস্ট করুন।
4. উপরের `SYNC_TOKEN = "MNB-2026-SECRET"` পরিবর্তন করে নিজের একটি গোপন কোড দিয়ে সেভ করুন।
5. ডান উপরের **Deploy → New deployment** ক্লিক করুন:
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. **Deploy** করে Authorization অনুমতি দিন এবং পাওয়া **Web App URL** (`https://script.google.com/macros/s/…/exec`) কপি করুন।

## ধাপ ২: `config.js` আপডেট করুন
`config.js` ফাইলটি খুলে নিচের দুই লাইনে আপনার URL ও Token বসিয়ে সেভ করুন:
```js
window.MADRASA_CLOUD_CONFIG = {
  url: "https://script.google.com/macros/s/আপনার-URL/exec",
  token: "আপনার-SYNC-TOKEN",
  autoSync: true
};
```
*(সতর্কতা: পাবলিক GitHub রিপোজিটরিতে `config.js` সবার জন্য দৃশ্যমান থাকে।)*

## ধাপ ৩: GitHub-এ ওয়েবসাইট চালু করুন (GitHub Pages)
1. GitHub-এ নতুন একটি রিপোজিটরি তৈরি করুন (যেমন: `madrasa-portal`)।
2. এই জিপ ফাইলের ভেতরের **সবগুলো ফাইল** (`index.html`, `config.js`, `google_apps_script_Code.gs`, `.nojekyll`, `README.md`, `saiful_islam_madrasa_class5.xlsx`) রিপোজিটরির মূল (root) ফোল্ডারে আপলোড করে **Commit changes** করুন।
3. রিপোজিটরির **Settings → Pages** মেনুতে যান।
4. **Build and deployment** অংশে:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` এবং ফোল্ডার `/ (root)` সিলেক্ট করে **Save** করুন।
5. ১–২ মিনিট পর আপনার ওয়েবসাইট চালু হবে:
   `https://<আপনার-username>.github.io/madrasa-portal/`
6. প্রথমবার ওয়েবসাইটে এডমিন প্যানেলে লগইন করে **সেটিংস → সার্ভারে পাঠান (Push)** ক্লিক করলে Google Sheet-এ `PortalState`, `StudentsSummary` ও `SyncLog` শিট তৈরি হয়ে যাবে।

## লগইনের নিয়ম (অটো-লগইন বন্ধ)
প্রতিটি প্যানেলে নিজ হাতে আইডি/মোবাইল এবং পিন (অভিভাবকের ক্ষেত্রে ছাত্র আইডি ও রোল নম্বর) লিখে লগইন করতে হবে। বাস্তব ব্যবহারের আগে এডমিন সেটিংস থেকে সব ডিফল্ট পিন (`1234`) পরিবর্তন করে নিন।

| প্যানেল | প্রাথমিক আইডি / মোবাইল | প্রাথমিক পিন / রোল |
| :--- | :--- | :--- |
| এডমিন / প্রিন্সিপাল | `ADM-001` বা `01700000001` | `1234` |
| হিসাবরক্ষক | `ACC-501` বা `01700000501` | `1234` |
| শ্রেণি শিক্ষক | `T-201` বা `01707599111` | `1234` |
| অভিভাবক | `101`–`110` (বা `G-101`–`G-110`) | রোল `1`–`10` |
| মুশরেফ | `MS-401` বা `01700000401` | `1234` |
| গেটম্যান | `GM-301` বা `01700000301` | `1234` |
