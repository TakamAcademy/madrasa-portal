/**
 * মাদ্রাসাতুল হাদিস নাজির বাজার পোর্টাল — Google Sheets / Apps Script ব্যাকএন্ড
 * =====================================================================
 * স্থাপনের নিয়ম:
 * ১. নতুন একটি Google Sheet তৈরি করুন (https://sheets.new)
 * ২. মেনু থেকে: Extensions → Apps Script খুলুন
 * ৩. আগের কোড মুছে এই পুরো ফাইলটি পেস্ট করুন এবং SYNC_TOKEN পরিবর্তন করে নিজের গোপন কোড দিন
 * ৪. ডান উপরের "Deploy" → "New deployment" ক্লিক করুন
 * ৫. Select type: "Web app"
 *    - Execute as: "Me"
 *    - Who has access: "Anyone"
 * ৬. "Deploy" করে Authorization অনুমতি দিন এবং পাওয়া Web App URL (…/exec) কপি করুন
 * ৭. পোর্টালের এডমিন প্যানেল → "সেটিংস" → "অনলাইন সার্ভার (Google Sheets) সিঙ্ক" এ URL ও Token বসিয়ে সংরক্ষণ করুন।
 */

const SYNC_TOKEN = "MNB-2026-SECRET"; // পোর্টালেও একই টোকেন দিন (বাস্তব ব্যবহারের আগে পরিবর্তন করুন)
const STATE_SHEET_NAME = "PortalState";
const SUMMARY_SHEET_NAME = "StudentsSummary";
const LOG_SHEET_NAME = "SyncLog";
const CHUNK_SIZE = 40000; // Google Sheets-এর প্রতি সেলের ৫০,০০০ অক্ষরের সীমার নিচে

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    if (headers && headers.length) {
      sh.getRange(1, 1, 1, headers.length).setValues([headers]);
      sh.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    }
  }
  return sh;
}

function checkToken(token) {
  if (!SYNC_TOKEN) return true;
  return String(token || "").trim() === String(SYNC_TOKEN).trim();
}

function appendLog(ss, action, status, note) {
  try {
    const logSh = getOrCreateSheet(ss, LOG_SHEET_NAME, ["Timestamp", "Action", "Status", "Note"]);
    logSh.appendRow([new Date().toISOString(), action, status, note || ""]);
    const last = logSh.getLastRow();
    if (last > 201) {
      logSh.deleteRows(2, last - 201);
    }
  } catch (err) {}
}

function writeStudentsSummary(ss, stateObj) {
  try {
    const students = Array.isArray(stateObj && stateObj.students) ? stateObj.students : [];
    const sh = getOrCreateSheet(ss, SUMMARY_SHEET_NAME, ["ID", "নাম", "পিতা", "শ্রেণি", "রোল", "মোবাইল", "মাসিক ফি পরিশোধ"]);
    const last = sh.getLastRow();
    if (last > 1) sh.getRange(2, 1, last - 1, 7).clearContent();
    if (!students.length) return;
    const rows = students.map(s => [
      s.id || "",
      s.name || "",
      s.father || "",
      s.className || (stateObj.settings && stateObj.settings.className) || "",
      s.roll || "",
      s.phone || s.guardianPhone || "",
      s.feePaid ? "পরিশোধিত" : "বকেয়া"
    ]);
    sh.getRange(2, 1, rows.length, 7).setValues(rows);
  } catch (err) {}
}

function readStateJson(ss) {
  const sh = ss.getSheetByName(STATE_SHEET_NAME);
  if (!sh) return null;
  const last = sh.getLastRow();
  if (last < 2) return null;
  const updatedAt = sh.getRange(2, 3).getValue() || "";
  const chunks = sh.getRange(2, 2, last - 1, 1).getValues().map(r => String(r[0] || ""));
  const raw = chunks.join("");
  if (!raw) return null;
  return { raw, updatedAt };
}

function writeStateJson(ss, rawJson, updatedAt) {
  const sh = getOrCreateSheet(ss, STATE_SHEET_NAME, ["ChunkIndex", "JsonChunk", "UpdatedAt"]);
  const last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, 3).clearContent();

  const rows = [];
  for (let i = 0; i < rawJson.length; i += CHUNK_SIZE) {
    rows.push([rows.length + 1, rawJson.slice(i, i + CHUNK_SIZE), rows.length === 0 ? updatedAt : ""]);
  }
  if (!rows.length) rows.push([1, "{}", updatedAt]);
  sh.getRange(2, 1, rows.length, 3).setValues(rows);
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const action = String(params.action || "ping").toLowerCase();
    if (!checkToken(params.token)) {
      return jsonResponse({ ok: false, error: "INVALID_TOKEN", message: "সঠিক Sync Token দিন।" });
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (action === "ping") {
      return jsonResponse({ ok: true, message: "সংযোগ সফল হয়েছে ✓", serverTime: new Date().toISOString() });
    }
    if (action === "pull") {
      const saved = readStateJson(ss);
      if (!saved) {
        return jsonResponse({ ok: true, empty: true, state: null, updatedAt: "" });
      }
      const parsed = JSON.parse(saved.raw);
      appendLog(ss, "PULL", "OK", "Data fetched");
      return jsonResponse({ ok: true, empty: false, state: parsed, updatedAt: saved.updatedAt });
    }
    return jsonResponse({ ok: false, error: "UNKNOWN_ACTION" });
  } catch (err) {
    return jsonResponse({ ok: false, error: "SERVER_ERROR", message: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const bodyText = e && e.postData && e.postData.contents ? e.postData.contents : "";
    const payload = JSON.parse(bodyText || "{}");

    if (!checkToken(payload.token)) {
      return jsonResponse({ ok: false, error: "INVALID_TOKEN", message: "সঠিক Sync Token দিন।" });
    }
    if (String(payload.action || "push").toLowerCase() !== "push") {
      return jsonResponse({ ok: false, error: "UNKNOWN_ACTION" });
    }
    if (!payload.state || typeof payload.state !== "object") {
      return jsonResponse({ ok: false, error: "EMPTY_STATE", message: "পাঠানোর মতো কোনো ডেটা পাওয়া যায়নি।" });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const updatedAt = new Date().toISOString();
    const rawJson = JSON.stringify(payload.state);
    writeStateJson(ss, rawJson, updatedAt);
    writeStudentsSummary(ss, payload.state);
    appendLog(ss, "PUSH", "OK", "Bytes: " + rawJson.length);

    return jsonResponse({ ok: true, updatedAt, message: "সার্ভারে সফলভাবে সংরক্ষিত হয়েছে ✓" });
  } catch (err) {
    return jsonResponse({ ok: false, error: "SERVER_ERROR", message: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
