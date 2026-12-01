package com.mahiyacafe.birthdayclub;

import android.Manifest;
import android.content.ContentResolver;
import android.content.ContentUris;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.provider.CalendarContract;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import java.util.TimeZone;

/** Reads birthdays from the "MCC Customer Birthdays" calendar synced to this phone. */
public final class CalendarReader {
    public static final String CALENDAR_NAME = "MCC Customer Birthdays";
    static final TimeZone IST = TimeZone.getTimeZone("Asia/Kolkata");
    private static final long DAY = 86_400_000L;

    private CalendarReader() {}

    public static long startOfTodayIst() {
        Calendar c = Calendar.getInstance(IST);
        c.set(Calendar.HOUR_OF_DAY, 0);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return c.getTimeInMillis();
    }

    /** {permission:bool, found:bool, items:[{name, phone, lang, wa, group, date, days}]} */
    public static JSONObject read(Context ctx, int days) {
        JSONObject out = new JSONObject();
        JSONArray items = new JSONArray();
        try {
            boolean perm = ctx.checkSelfPermission(Manifest.permission.READ_CALENDAR) == PackageManager.PERMISSION_GRANTED;
            out.put("permission", perm);
            out.put("found", false);
            out.put("items", items);
            if (!perm) return out;

            ContentResolver cr = ctx.getContentResolver();
            List<Long> ids = new ArrayList<>();
            Cursor cals = cr.query(CalendarContract.Calendars.CONTENT_URI,
                    new String[]{CalendarContract.Calendars._ID, CalendarContract.Calendars.CALENDAR_DISPLAY_NAME},
                    null, null, null);
            if (cals != null) {
                try {
                    while (cals.moveToNext()) {
                        if (CALENDAR_NAME.equals(cals.getString(1))) ids.add(cals.getLong(0));
                    }
                } finally { cals.close(); }
            }
            if (ids.isEmpty()) return out;
            out.put("found", true);

            StringBuilder in = new StringBuilder();
            for (Long id : ids) { if (in.length() > 0) in.append(','); in.append(id); }

            long begin = startOfTodayIst();
            long end = begin + Math.max(1, days) * DAY;
            Uri.Builder b = CalendarContract.Instances.CONTENT_URI.buildUpon();
            ContentUris.appendId(b, begin);
            ContentUris.appendId(b, end);
            Cursor c = cr.query(b.build(),
                    new String[]{CalendarContract.Instances.TITLE, CalendarContract.Instances.DESCRIPTION, CalendarContract.Instances.BEGIN},
                    CalendarContract.Instances.CALENDAR_ID + " IN (" + in + ")", null,
                    CalendarContract.Instances.BEGIN + " ASC");
            if (c == null) return out;
            SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd", Locale.US);
            fmt.setTimeZone(IST);
            try {
                while (c.moveToNext()) {
                    String title = c.getString(0);
                    String desc = c.getString(1);
                    long when = c.getLong(2);
                    JSONObject o = new JSONObject();
                    o.put("name", cleanTitle(title));
                    o.put("phone", field(desc, "WhatsApp"));
                    o.put("lang", "Hindi".equalsIgnoreCase(field(desc, "Language")) ? "hi" : "en");
                    o.put("wa", "Yes".equalsIgnoreCase(field(desc, "Wish")));
                    o.put("group", "Yes".equalsIgnoreCase(field(desc, "Group")));
                    o.put("date", fmt.format(when));
                    o.put("days", (int) Math.floor((when - begin) / (double) DAY));
                    items.put(o);
                }
            } finally { c.close(); }
        } catch (JSONException | SecurityException e) {
            try { out.put("error", e.getMessage()); } catch (JSONException ignored) { }
        }
        return out;
    }

    static String cleanTitle(String t) {
        if (t == null) return "";
        String s = t.replace("🎂", "").trim();
        int i = s.indexOf(" — MCC Birthday");
        if (i >= 0) s = s.substring(0, i);
        return s.trim();
    }

    static String field(String desc, String key) {
        if (desc == null) return "";
        for (String line : desc.split("\n")) {
            String l = line.trim();
            if (l.startsWith(key + ":")) return l.substring(key.length() + 1).trim();
        }
        return "";
    }
}
