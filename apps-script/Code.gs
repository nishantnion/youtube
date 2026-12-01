/**
 * ═══════════════════════════════════════════════════════════════════
 *  MCC Birthday Club — Google Form + Calendar + WhatsApp-wish helper
 *  MAHIYA CAFE & CANTEEN · घर से दूर, घर का खाना
 * ═══════════════════════════════════════════════════════════════════
 *  Runs entirely inside the Google account mcc.mahiya@gmail.com.
 *  No laptop, no server, no cost.
 *
 *  ONE-TIME SETUP: paste this whole file into script.google.com,
 *  choose the function  setup  and press Run. Allow the permissions.
 *  You will receive an email with your form link.
 *
 *  What it does automatically, every day:
 *   • Every form entry  → saved in the "Customers" sheet + yearly 🎂 event
 *                          in the "MCC Customer Birthdays" calendar.
 *   • ~9 AM IST          → email to you with today's birthdays and
 *                          one-tap "Send on WhatsApp" buttons (private + group).
 *   • ~2 AM IST          → keeps the calendar in step with the sheet
 *                          (edit a name/date or delete a row → calendar follows).
 * ═══════════════════════════════════════════════════════════════════
 */

var CONFIG = {
  OWNER_EMAIL: 'mcc.mahiya@gmail.com',
  CAFE: 'MAHIYA CAFE & CANTEEN',
  TAGLINE: 'घर से दूर, घर का खाना',
  PHONE: '+91 70421 75382',
  CALENDAR_NAME: 'MCC Customer Birthdays',
  WISH_HOUR: 9,                 // daily email + calendar event time (IST)
  TZ: 'Asia/Kolkata',
  FEB29: 'feb28',               // 29 Feb birthdays in normal years: 'feb28' or 'mar1'
  COMMUNITY_LINK: ''            // optional: https://chat.whatsapp.com/… shown after the form is submitted
};

var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
var MONTHS_HI = ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];

var COLS = ['Registered at', 'Name', 'WhatsApp', 'Day', 'Month', 'Year', 'Language', 'Email', 'Anniversary',
  'Under 18', 'Guardian', 'WhatsApp wish', 'Group mention', 'Offers', 'Calendar event ID', 'Sync key', 'Wish email sent (year)', 'Notes'];
var C = {}; COLS.forEach(function (n, i) { C[n] = i; });

/* ───────────────────────── Wish wording (rotates every year) ───────────────────────── */

var WISHES = {
  private: {
    en: [
      'Dear {first},\n\nHappy Birthday from all of us at MCC! 🎂 May your year ahead be full of joy, good health and great food.\n\nWarm wishes,\nTeam MCC — MAHIYA CAFE & CANTEEN\nघर से दूर, घर का खाना ☕',
      'Happy Birthday, {first}! 🎉\n\nThank you for being part of the MCC family. We hope today is as special as you are. ❤️\n\n— Team MCC, MAHIYA CAFE & CANTEEN\nघर से दूर, घर का खाना ☕',
      'Many happy returns of the day, {first}! 🥳\n\nWishing you a year full of smiles, success and your favourite food. Come celebrate with us at MCC!\n\nWith love,\nTeam MCC ☕'
    ],
    hi: [
      'प्रिय {first},\n\nMCC परिवार की ओर से जन्मदिन की ढेरों शुभकामनाएँ! 🎂 आने वाला साल आपके लिए खुशियाँ, अच्छी सेहत और स्वादिष्ट पल लेकर आए।\n\nटीम MCC — MAHIYA CAFE & CANTEEN\nघर से दूर, घर का खाना ☕',
      'जन्मदिन मुबारक हो, {first}! 🎉\n\nMCC परिवार का हिस्सा बनने के लिए धन्यवाद। आपका दिन आपकी तरह ही खास हो। ❤️\n\n— टीम MCC ☕',
      'जन्मदिन की हार्दिक बधाई, {first}! 🥳\n\nभगवान करे आपका हर दिन मीठा और हर पल खुशियों से भरा हो। 🍰\n\nप्यार सहित,\nटीम MCC — घर से दूर, घर का खाना ☕'
    ]
  },
  group: {
    en: [
      '🎉🎂 Happy Birthday, @{name}!\n\nThe entire MCC family wishes you a wonderful birthday filled with happiness, love, success and delicious food!\n\nMay your special day be as amazing as you are. ❤️\n\nWarm wishes,\nTeam MCC\nMAHIYA CAFE & CANTEEN\nघर से दूर, घर का खाना ☕',
      '🥳 Let\'s all wish @{name} a very Happy Birthday today!\n\nMay this year bring you good health, big smiles and many more plates of your favourite food. 🍰\n\nWith love,\nTeam MCC — MAHIYA CAFE & CANTEEN\nघर से दूर, घर का खाना ☕',
      '🎂 Happy Birthday, @{name}! 🎈\n\nThank you for being part of the MCC family. Your table is always warm, and today it\'s a little more special.\n\nHave a beautiful day!\nTeam MCC\nघर से दूर, घर का खाना ☕'
    ],
    hi: [
      '🎉🎂 जन्मदिन की हार्दिक शुभकामनाएँ, @{name}!\n\nपूरा MCC परिवार आपको खुशियों, प्यार, सफलता और स्वादिष्ट खाने से भरे जन्मदिन की शुभकामनाएँ देता है! ❤️\n\nशुभकामनाओं सहित,\nटीम MCC\nMAHIYA CAFE & CANTEEN\nघर से दूर, घर का खाना ☕',
      '🥳 आज @{name} का जन्मदिन है!\n\nभगवान करे आपका हर दिन मीठा और हर पल खुशियों से भरा हो। 🍰\n\nप्यार सहित,\nटीम MCC — घर से दूर, घर का खाना ☕'
    ]
  }
};

/* ───────────────────────── Pure helpers (unit-tested) ───────────────────────── */

function normalizePhone(input) {
  var s = String(input || '').trim();
  var plus = s.charAt(0) === '+';
  var d = s.replace(/\D/g, '');
  var indian = function (ten) { return /^[6-9]\d{9}$/.test(ten) ? '+91' + ten : null; };
  if (!d) return null;
  if (plus) return d.indexOf('91') === 0 ? indian(d.slice(2)) : (d.length >= 8 && d.length <= 15 && d.charAt(0) !== '0' ? '+' + d : null);
  if (d.length === 10) return indian(d);
  if (d.length === 11 && d.charAt(0) === '0') return indian(d.slice(1));
  if (d.length === 12 && d.indexOf('91') === 0) return indian(d.slice(2));
  if (d.length === 14 && d.indexOf('0091') === 0) return indian(d.slice(4));
  return null;
}

function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

function isValidDayMonth(day, month, year) {
  var max = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (!(month >= 1 && month <= 12) || !(day >= 1 && day <= max[month - 1])) return false;
  if (year && month === 2 && day === 29 && !isLeap(year)) return false;
  return true;
}

/** The date a birthday is celebrated in a given year (handles 29 Feb). */
function celebrationDate(day, month, year, mode) {
  if (month === 2 && day === 29 && !isLeap(year)) return mode === 'mar1' ? { m: 3, d: 1 } : { m: 2, d: 28 };
  return { m: month, d: day };
}

function isBirthdayOn(day, month, y, m, d, mode) {
  var c = celebrationDate(day, month, y, mode);
  return c.m === m && c.d === d;
}

function hashStr(s) {
  var h = 2166136261;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/** Different wording each year for the same person; stable if re-run the same year. */
function pickWish(list, key, year) { return list[(hashStr(key) + year) % list.length]; }

function firstName(name) { return String(name).trim().split(/\s+/)[0]; }

function cleanName(name) {
  var n = String(name || '').replace(/[<>{}\[\]\\]/g, '').replace(/\s+/g, ' ').trim();
  return n.length >= 2 && n.length <= 80 ? n : null;
}

function buildWish(kind, lang, name, phone, year) {
  var list = WISHES[kind][lang === 'hi' ? 'hi' : 'en'];
  return pickWish(list, phone, year).replace(/\{first\}/g, firstName(name)).replace(/\{name\}/g, name);
}

function waLink(phoneE164, text) { return 'https://wa.me/' + phoneE164.replace(/^\+/, '') + '?text=' + encodeURIComponent(text); }
function waShareLink(text) { return 'https://wa.me/?text=' + encodeURIComponent(text); }

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/** Turn a form answer set into a customer record, or {error}. */
function parseSubmission(a, nowYear) {
  var name = cleanName(a.name);
  if (!name) return { error: 'Name missing or invalid' };
  var phone = normalizePhone(a.phone);
  if (!phone) return { error: 'Invalid WhatsApp number: ' + a.phone };
  var day = Number(a.day), month = MONTHS.indexOf(String(a.month).split(' /')[0]) + 1;
  var year = a.year ? Number(String(a.year).trim()) : '';
  if (year && (year < 1900 || year > nowYear)) return { error: 'Invalid birth year: ' + a.year };
  if (!isValidDayMonth(day, month, year || null)) return { error: 'Date does not exist: ' + a.day + ' ' + a.month + (year ? ' ' + year : '') };
  var minor = /under 18|18 से कम/i.test(String(a.age || ''));
  var guardian = cleanName(a.guardian) || '';
  if (minor && !guardian) return { error: 'Under 18 but no parent/guardian name given' };
  if (!a.consentStore) return { error: 'Storage permission not given' };
  return {
    name: name, phone: phone, day: day, month: month, year: year,
    lang: /हिंदी|hindi/i.test(String(a.lang || '')) ? 'hi' : 'en',
    email: String(a.email || '').trim().toLowerCase(), anniversary: String(a.anniversary || '').trim(),
    minor: minor, guardian: minor ? guardian : '',
    wa: !!a.consentWa, group: !!a.consentGroup, promo: !!a.consentPromo
  };
}

/* ───────────────────────── Form definition ───────────────────────── */

var Q = {
  name: 'Full name / पूरा नाम',
  phone: 'WhatsApp mobile number / WhatsApp नंबर',
  day: 'Birthday — Day / जन्मदिन — तारीख',
  month: 'Birthday — Month / जन्मदिन — महीना',
  year: 'Year of birth (optional) / जन्म वर्ष (वैकल्पिक)',
  age: 'Who is filling this form? / फ़ॉर्म कौन भर रहा है?',
  guardian: 'Parent / guardian name (only if under 18) / अभिभावक का नाम (केवल 18 से कम उम्र के लिए)',
  lang: 'Wishes in which language? / शुभकामनाएँ किस भाषा में?',
  email: 'Email (optional) / ईमेल (वैकल्पिक)',
  anniversary: 'Anniversary date (optional), e.g. 14/02 / सालगिरह (वैकल्पिक)',
  consentStore: 'Permission to save your details (required) / जानकारी सुरक्षित रखने की अनुमति (ज़रूरी)',
  consentWa: 'Birthday wish on WhatsApp / WhatsApp पर शुभकामना',
  consentGroup: 'Name in the MCC WhatsApp group / MCC WhatsApp ग्रुप में नाम',
  consentPromo: 'Offers & discounts (optional) / ऑफ़र और छूट (वैकल्पिक)'
};
var AGE_ADULT = 'I am 18 or older / मेरी उम्र 18 वर्ष या अधिक है';
var AGE_MINOR = 'I am a parent/guardian registering a child under 18 / मैं 18 से कम उम्र के बच्चे का अभिभावक हूँ';

function buildForm_(form) {
  form.setTitle('🎂 Join the MCC Family — MCC Birthday Club')
    .setDescription(CONFIG.CAFE + ' · ' + CONFIG.TAGLINE + '\n\nGreat food, warm memories and special celebrations. Let us make your birthday a little more special!\n' +
      'बढ़िया खाना, प्यारी यादें और खास जश्न — आइए आपके जन्मदिन को और भी खास बनाएँ!\n\n' +
      '🔒 We never share your number or show your birth year publicly. Reply STOP to any MCC message, or call ' + CONFIG.PHONE + ', to stop messages or delete your details.')
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setShowLinkToRespondAgain(false)
    .setConfirmationMessage('🎉 Welcome to the MCC Family!\n\nYour birthday is now on our celebration calendar. We look forward to making your special day even more memorable.\n\n' +
      'MCC परिवार में आपका स्वागत है! 🎂' + (CONFIG.COMMUNITY_LINK ? '\n\nJoin our official WhatsApp community: ' + CONFIG.COMMUNITY_LINK : ''));

  var ids = {};
  ids.name = form.addTextItem().setTitle(Q.name).setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextLengthLessThanOrEqualTo(80).build()).getId();
  ids.phone = form.addTextItem().setTitle(Q.phone).setHelpText('10-digit mobile number, e.g. 70421 75382 / 10 अंकों का मोबाइल नंबर').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^\\s*(\\+?\\s*91[\\s-]?|0)?[6-9][0-9]{4}[\\s-]?[0-9]{5}\\s*$')
      .setHelpText('Please enter a valid 10-digit mobile number / सही 10 अंकों का नंबर डालें').build()).getId();
  var days = []; for (var i = 1; i <= 31; i++) days.push(String(i));
  ids.day = form.addListItem().setTitle(Q.day).setChoiceValues(days).setRequired(true).getId();
  ids.month = form.addListItem().setTitle(Q.month).setChoiceValues(MONTHS.map(function (m, i) { return m + ' / ' + MONTHS_HI[i]; })).setRequired(true).getId();
  ids.year = form.addTextItem().setTitle(Q.year).setHelpText('e.g. 1995 — only if you want / केवल यदि आप चाहें')
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^\\s*(19|20)[0-9]{2}\\s*$').setHelpText('Enter a 4-digit year, e.g. 1995').build()).getId();
  ids.age = form.addMultipleChoiceItem().setTitle(Q.age).setChoiceValues([AGE_ADULT, AGE_MINOR]).setRequired(true).getId();
  ids.guardian = form.addTextItem().setTitle(Q.guardian).getId();
  ids.lang = form.addMultipleChoiceItem().setTitle(Q.lang).setChoiceValues(['English', 'हिंदी (Hindi)']).setRequired(true).getId();
  ids.email = form.addTextItem().setTitle(Q.email).setValidation(FormApp.createTextValidation().requireTextIsEmail().build()).getId();
  ids.anniversary = form.addTextItem().setTitle(Q.anniversary)
    .setValidation(FormApp.createTextValidation().requireTextMatchesPattern('^\\s*[0-3]?[0-9]\\s*[/.-]\\s*[01]?[0-9]\\s*$').setHelpText('Format: DD/MM, e.g. 14/02').build()).getId();
  form.addSectionHeaderItem().setTitle('Your permissions / आपकी अनुमतियाँ').setHelpText('Tick only what you agree to. / केवल वही चुनें जिसके लिए आप सहमत हैं।');
  ids.consentStore = form.addCheckboxItem().setTitle(Q.consentStore).setChoiceValues(['I agree that MCC may store my details to remember my birthday. / मैं सहमत हूँ कि MCC मेरा जन्मदिन याद रखने के लिए मेरी जानकारी सुरक्षित रखे।']).setRequired(true).getId();
  ids.consentWa = form.addCheckboxItem().setTitle(Q.consentWa).setChoiceValues(['Send me birthday wishes on WhatsApp. / मुझे WhatsApp पर जन्मदिन की शुभकामनाएँ भेजें।']).getId();
  ids.consentGroup = form.addCheckboxItem().setTitle(Q.consentGroup).setChoiceValues(['You may mention my name in the MCC WhatsApp group on my birthday. / मेरे जन्मदिन पर MCC ग्रुप में मेरा नाम लिया जा सकता है।']).getId();
  ids.consentPromo = form.addCheckboxItem().setTitle(Q.consentPromo).setChoiceValues(['Send me offers and discounts. / मुझे ऑफ़र और छूट की जानकारी भेजें।']).getId();
  return ids;
}

/* ───────────────────────── Setup (run once) ───────────────────────── */

function setup() {
  var me = Session.getEffectiveUser().getEmail();
  if (me.toLowerCase() !== CONFIG.OWNER_EMAIL) {
    throw new Error('Please open script.google.com while signed in as ' + CONFIG.OWNER_EMAIL + ' (you are signed in as ' + me + ').');
  }
  var props = PropertiesService.getScriptProperties();

  // Spreadsheet
  var ss = props.getProperty('SHEET_ID') ? SpreadsheetApp.openById(props.getProperty('SHEET_ID')) : null;
  if (!ss) { ss = SpreadsheetApp.create('MCC Birthday Club — Customers'); props.setProperty('SHEET_ID', ss.getId()); }
  ss.setSpreadsheetTimeZone(CONFIG.TZ);
  var sh = ss.getSheetByName('Customers') || ss.insertSheet('Customers', 0);
  if (sh.getLastRow() === 0) {
    sh.appendRow(COLS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, COLS.length).setFontWeight('bold').setBackground('#123B25').setFontColor('#F8F3DF');
    sh.getRange('C:C').setNumberFormat('@');           // keep +91… as text
    sh.hideColumns(C['Calendar event ID'] + 1, 2);     // internal columns
  }
  var rej = ss.getSheetByName('Needs attention') || ss.insertSheet('Needs attention');
  if (rej.getLastRow() === 0) { rej.appendRow(['Received at', 'Problem', 'Name', 'WhatsApp', 'Raw answers']); rej.setFrozenRows(1); }
  var blank = ss.getSheetByName('Sheet1'); if (blank && ss.getSheets().length > 1 && blank.getLastRow() === 0) ss.deleteSheet(blank);

  // Form
  var form = props.getProperty('FORM_ID') ? FormApp.openById(props.getProperty('FORM_ID')) : null;
  if (!form) {
    form = FormApp.create('MCC Birthday Club');
    props.setProperty('FORM_ID', form.getId());
    props.setProperty('ITEM_IDS', JSON.stringify(buildForm_(form)));
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());   // raw backup of every answer
  }

  getCalendar_();

  // Triggers (re-created cleanly every time setup runs)
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('onFormSubmit').forForm(form).onFormSubmit().create();
  ScriptApp.newTrigger('dailyWishes').timeBased().atHour(CONFIG.WISH_HOUR).nearMinute(0).everyDays(1).inTimezone(CONFIG.TZ).create();
  ScriptApp.newTrigger('nightlySync').timeBased().atHour(2).everyDays(1).inTimezone(CONFIG.TZ).create();

  var formUrl = form.shortenFormUrl(form.getPublishedUrl());
  var html = '<div style="font-family:Arial,sans-serif;max-width:560px">' +
    '<h2 style="color:#123B25">🎂 MCC Birthday Club is ready</h2>' +
    '<p><b>Customer form link (share this in your WhatsApp group):</b><br><a href="' + formUrl + '" style="font-size:18px;color:#9C7C36">' + formUrl + '</a></p>' +
    '<p><b>Your customer list:</b> <a href="' + ss.getUrl() + '">MCC Birthday Club — Customers</a></p>' +
    '<p><b>Edit the form (add the logo as header image):</b> <a href="' + form.getEditUrl() + '">Open form editor</a></p>' +
    '<p>Every day around ' + CONFIG.WISH_HOUR + ' AM you will get an email with that day\'s birthdays and one-tap WhatsApp buttons. Birthdays also appear in the <b>' + CONFIG.CALENDAR_NAME + '</b> calendar.</p></div>';
  MailApp.sendEmail({ to: CONFIG.OWNER_EMAIL, subject: '✅ MCC Birthday Club — your form link', htmlBody: html });
  Logger.log('FORM LINK: ' + formUrl);
  Logger.log('SHEET: ' + ss.getUrl());
}

/* ───────────────────────── Form submission ───────────────────────── */

function onFormSubmit(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var ids = JSON.parse(PropertiesService.getScriptProperties().getProperty('ITEM_IDS'));
    var byId = {};
    e.response.getItemResponses().forEach(function (r) { byId[r.getItem().getId()] = r.getResponse(); });
    var a = {}; Object.keys(ids).forEach(function (k) { a[k] = byId[ids[k]]; });
    ['consentStore', 'consentWa', 'consentGroup', 'consentPromo'].forEach(function (k) { a[k] = a[k] && a[k].length > 0; });
    var nowYear = Number(Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy'));
    var rec = parseSubmission(a, nowYear);
    var ss = sheet_();
    if (rec.error) return logProblem_(rec.error, a);

    var sh = ss.getSheetByName('Customers');
    var data = sh.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (String(data[i][C['WhatsApp']]) === rec.phone) return logProblem_('Already registered (not changed) — this number is already in the club', a);
    }
    var row = [];
    row[C['Registered at']] = new Date(); row[C['Name']] = rec.name; row[C['WhatsApp']] = rec.phone;
    row[C['Day']] = rec.day; row[C['Month']] = MONTHS[rec.month - 1]; row[C['Year']] = rec.year;
    row[C['Language']] = rec.lang === 'hi' ? 'Hindi' : 'English'; row[C['Email']] = rec.email; row[C['Anniversary']] = rec.anniversary;
    row[C['Under 18']] = rec.minor ? 'Yes' : 'No'; row[C['Guardian']] = rec.guardian;
    row[C['WhatsApp wish']] = rec.wa ? 'Yes' : 'No'; row[C['Group mention']] = rec.group ? 'Yes' : 'No'; row[C['Offers']] = rec.promo ? 'Yes' : 'No';
    row[C['Calendar event ID']] = ''; row[C['Sync key']] = ''; row[C['Wish email sent (year)']] = ''; row[C['Notes']] = '';
    sh.appendRow(row);
    var r = sh.getLastRow();
    sh.getRange(r, C['WhatsApp'] + 1).setNumberFormat('@').setValue(rec.phone);
    try { syncRowEvent_(sh, r, getCalendar_()); } catch (err) { sh.getRange(r, C['Notes'] + 1).setValue('Calendar will retry tonight: ' + err.message); }
  } finally { lock.releaseLock(); }
}

function logProblem_(problem, a) {
  sheet_().getSheetByName('Needs attention').appendRow([new Date(), problem, a.name || '', a.phone || '', JSON.stringify(a)]);
}

/* ───────────────────────── Calendar ───────────────────────── */

function getCalendar_() {
  var cals = CalendarApp.getCalendarsByName(CONFIG.CALENDAR_NAME);
  if (cals.length) return cals[0];
  var cal = CalendarApp.createCalendar(CONFIG.CALENDAR_NAME, { timeZone: CONFIG.TZ, summary: 'Customer birthdays — ' + CONFIG.CAFE });
  return cal;
}

function monthNum_(v) { var i = MONTHS.indexOf(String(v)); return i >= 0 ? i + 1 : Number(v); }

/** Create or recreate the yearly event for one sheet row when its name/date changed. */
function syncRowEvent_(sh, r, cal) {
  var v = sh.getRange(r, 1, 1, COLS.length).getValues()[0];
  var name = cleanName(v[C['Name']]), day = Number(v[C['Day']]), month = monthNum_(v[C['Month']]);
  if (!name || !isValidDayMonth(day, month, null)) { sh.getRange(r, C['Notes'] + 1).setValue('Check name / date — calendar not updated'); return; }
  var phone = String(v[C['WhatsApp']]), lang = String(v[C['Language']]), wa = String(v[C['WhatsApp wish']]), grp = String(v[C['Group mention']]);
  var key = [name, day, month, phone, lang, wa, grp, CONFIG.WISH_HOUR, CONFIG.FEB29].join('|');
  var oldId = String(v[C['Calendar event ID']] || '');
  if (oldId && v[C['Sync key']] === key) return;              // already up to date
  if (oldId) { try { cal.getEventSeriesById(oldId).deleteEventSeries(); } catch (e) { /* already gone */ } }

  var year = Number(Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy'));
  // 29 Feb: the yearly series is placed on the configured non-leap-year date; the daily email is exact in leap years.
  var c = (month === 2 && day === 29) ? (CONFIG.FEB29 === 'mar1' ? { m: 3, d: 1 } : { m: 2, d: 28 }) : { m: month, d: day };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var start = Utilities.parseDate(year + '-' + pad(c.m) + '-' + pad(c.d) + ' ' + pad(CONFIG.WISH_HOUR) + ':00', CONFIG.TZ, 'yyyy-MM-dd HH:mm');
  var end = new Date(start.getTime() + 30 * 60000);
  var series = cal.createEventSeries('🎂 ' + name + ' — MCC Birthday', start, end, CalendarApp.newRecurrence().addYearlyRule(), {
    // Read by the MCC Birthday Club Android app (private calendar of the owner).
    description: 'MCC Birthday Club customer.\nWhatsApp: ' + phone + '\nLanguage: ' + lang + '\nWish: ' + wa + '\nGroup: ' + grp +
      (month === 2 && day === 29 ? '\nBorn on 29 February.' : '')
  });
  series.removeAllReminders();
  series.addPopupReminder(1440);   // one day before
  series.addPopupReminder(10);     // on the day
  sh.getRange(r, C['Calendar event ID'] + 1, 1, 2).setValues([[series.getId(), key]]);
  sh.getRange(r, C['Notes'] + 1).setValue('');
}

/** 2 AM: add missing events, update edited rows, remove events of deleted rows. */
function nightlySync() {
  var sh = sheet_().getSheetByName('Customers'), cal = getCalendar_();
  var last = sh.getLastRow(), keep = {};
  for (var r = 2; r <= last; r++) {
    try { syncRowEvent_(sh, r, cal); } catch (e) { sh.getRange(r, C['Notes'] + 1).setValue('Calendar error: ' + e.message); }
    var id = sh.getRange(r, C['Calendar event ID'] + 1).getValue(); if (id) keep[id] = true;
  }
  var now = new Date(), yearAhead = new Date(now.getTime() + 370 * 86400000), seen = {};
  cal.getEvents(now, yearAhead).forEach(function (ev) {
    if (!ev.isRecurringEvent()) return;
    var s = ev.getEventSeries(), id = s.getId();
    if (seen[id] || keep[id]) return; seen[id] = true;
    s.deleteEventSeries();             // customer row was deleted → remove their birthday
  });
}

/* ───────────────────────── Daily wishes email ───────────────────────── */

function dailyWishes() {
  var lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    var t = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy-M-d').split('-').map(Number);
    var tm = Utilities.formatDate(new Date(Date.now() + 86400000), CONFIG.TZ, 'yyyy-M-d').split('-').map(Number);
    var ss = sheet_(), sh = ss.getSheetByName('Customers');
    var data = sh.getDataRange().getValues();
    var today = [], tomorrow = [];
    for (var i = 1; i < data.length; i++) {
      var v = data[i], day = Number(v[C['Day']]), month = monthNum_(v[C['Month']]), name = cleanName(v[C['Name']]);
      if (!name || !month) continue;
      if (isBirthdayOn(day, month, t[0], t[1], t[2], CONFIG.FEB29)) {
        if (Number(v[C['Wish email sent (year)']]) === t[0]) continue;   // already emailed this year
        today.push({ row: i + 1, name: name, phone: String(v[C['WhatsApp']]), lang: v[C['Language']] === 'Hindi' ? 'hi' : 'en',
          wa: v[C['WhatsApp wish']] === 'Yes', group: v[C['Group mention']] === 'Yes' });
      } else if (isBirthdayOn(day, month, tm[0], tm[1], tm[2], CONFIG.FEB29)) tomorrow.push(name);
    }
    var problems = ss.getSheetByName('Needs attention').getLastRow() - 1;
    if (!today.length && !tomorrow.length) return;

    var html = renderEmail_(today, tomorrow, t[0], problems, ss.getUrl());
    var subject = today.length ? '🎂 Today: ' + today.map(function (c) { return c.name; }).join(', ') + ' — MCC Birthdays' : '🎂 Tomorrow: ' + tomorrow.join(', ') + ' — MCC Birthdays';
    MailApp.sendEmail({ to: CONFIG.OWNER_EMAIL, subject: subject, htmlBody: html, name: 'MCC Birthday Club' });
    today.forEach(function (c) { sh.getRange(c.row, C['Wish email sent (year)'] + 1).setValue(t[0]); });
  } finally { lock.releaseLock(); }
}

function renderEmail_(today, tomorrow, year, problems, sheetUrl) {
  var btn = function (href, label, bg) {
    return '<a href="' + escapeHtml(href) + '" style="display:inline-block;margin:6px 6px 0 0;padding:12px 18px;border-radius:10px;background:' + bg +
      ';color:#fff;text-decoration:none;font-weight:bold;font-size:15px">' + label + '</a>';
  };
  var h = '<div style="font-family:Arial,sans-serif;max-width:600px;background:#F8F3DF;padding:18px;border-radius:16px;color:#123B25">' +
    '<div style="background:#123B25;color:#F8F3DF;padding:16px;border-radius:12px;text-align:center"><div style="font-size:22px;font-weight:bold;color:#E2C98A">MCC Birthday Club</div>' +
    '<div style="font-size:13px">' + CONFIG.CAFE + ' · ' + CONFIG.TAGLINE + '</div></div>';
  if (today.length) h += '<h2 style="margin:18px 0 6px">🎂 Today\'s birthdays (' + today.length + ')</h2>';
  today.forEach(function (c) {
    h += '<div style="background:#fff;border:1px solid #C5A052;border-radius:12px;padding:14px;margin:10px 0">' +
      '<div style="font-size:18px;font-weight:bold">' + escapeHtml(c.name) + '</div>';
    if (c.wa) {
      var p = buildWish('private', c.lang, c.name, c.phone, year);
      h += btn(waLink(c.phone, p), '💬 Send private wish', '#1f7a46');
    } else h += '<div style="font-size:12px;color:#777">No WhatsApp wish permission — wish in person 🙂</div>';
    if (c.group) {
      var g = buildWish('group', c.lang, c.name, c.phone, year);
      h += btn(waShareLink(g), '👥 Post in MCC group', '#123B25') +
        '<div style="font-size:12px;color:#555;margin-top:8px">In the group, delete “@' + escapeHtml(c.name) + '” and type <b>@</b> + pick their name, so WhatsApp tags them properly.</div>';
    }
    h += '</div>';
  });
  if (tomorrow.length) h += '<p style="margin-top:16px">📅 <b>Tomorrow:</b> ' + tomorrow.map(escapeHtml).join(', ') + '</p>';
  if (problems > 0) h += '<p style="background:#fff3cd;padding:10px;border-radius:8px">⚠️ ' + problems + ' form entr' + (problems > 1 ? 'ies' : 'y') + ' need a look in the “Needs attention” tab.</p>';
  h += '<p style="font-size:12px"><a href="' + sheetUrl + '" style="color:#9C7C36">Open customer list</a></p></div>';
  return h;
}

/* ───────────────────────── Utilities ───────────────────────── */

function sheet_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')); }

/** Optional: run to preview the daily email with a sample customer. */
function sendTestEmail() {
  var y = Number(Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy'));
  MailApp.sendEmail({ to: CONFIG.OWNER_EMAIL, subject: '🎂 TEST — MCC Birthdays',
    htmlBody: renderEmail_([{ name: 'Asha Verma', phone: '+917042175382', lang: 'en', wa: true, group: true }], ['Ravi Kumar'], y, 0, sheet_().getUrl()) });
}

if (typeof module !== 'undefined') module.exports = { normalizePhone: normalizePhone, isValidDayMonth: isValidDayMonth, celebrationDate: celebrationDate, isBirthdayOn: isBirthdayOn, pickWish: pickWish, buildWish: buildWish, parseSubmission: parseSubmission, waLink: waLink, waShareLink: waShareLink, escapeHtml: escapeHtml, renderEmail_: renderEmail_, WISHES: WISHES, MONTHS: MONTHS, AGE_MINOR: AGE_MINOR, CONFIG: CONFIG };
