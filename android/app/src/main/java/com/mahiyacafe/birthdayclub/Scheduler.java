package com.mahiyacafe.birthdayclub;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

import java.util.Calendar;

/** Arms one alarm for the next reminder time (default 9:00 IST); the receiver re-arms it every day. */
public final class Scheduler {
    static final String ACTION_DAILY = "com.mahiyacafe.birthdayclub.DAILY";
    static final String PREFS = "mcc";

    private Scheduler() {}

    public static int hour(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getInt("hour", 9);
    }

    public static void setHour(Context ctx, int h) {
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putInt("hour", Math.max(0, Math.min(23, h))).apply();
        scheduleDaily(ctx);
    }

    public static void scheduleDaily(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Intent i = new Intent(ctx, BirthdayReceiver.class).setAction(ACTION_DAILY);
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Calendar c = Calendar.getInstance(CalendarReader.IST);
        c.set(Calendar.HOUR_OF_DAY, hour(ctx));
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= System.currentTimeMillis()) c.add(Calendar.DAY_OF_MONTH, 1);
        am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, c.getTimeInMillis(), pi);
    }
}
