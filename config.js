// মাদ্রাসাতুল হাদিস নাজির বাজার পোর্টাল — গুগল শিটস / অ্যাপস স্ক্রিপ্ট কানেকশন কনফিগ
// ---------------------------------------------------------------------------
// Google Apps Script Web App URL ইতিমধ্যে সংযুক্ত করা হয়েছে।
// GitHub-এ আপলোড করলেই সব শিক্ষক ও অভিভাবকের ফোনে একই ডেটাবেস স্বয়ংক্রিয়ভাবে যুক্ত হবে।
// (সতর্কতা: পাবলিক GitHub রিপোজিটরিতে এই ফাইলটি সবার জন্য দৃশ্যমান থাকে।)

window.MADRASA_CLOUD_CONFIG = {
  url: "https://script.google.com/macros/s/AKfycbyWj7V6z3AzACM2FdfZDLgq_RvkTU79Oz30DIZHduvgklnT6FGO-98muH_QvcDbh4Zp/exec",
  token: "MNB-2026-SECRET", // Code.gs ফাইলে SYNC_TOKEN পরিবর্তন করলে এখানেও একই কোড দেবেন
  autoSync: true            // true = পরিবর্তন হলে অটো-সিঙ্ক চালু থাকবে
};
