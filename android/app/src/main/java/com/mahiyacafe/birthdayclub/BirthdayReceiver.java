package com.mahiyacafe.birthdayclub;

import android.Manifest;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

/** Fires every morning: posts "Aaj ke birthdays" notification, then re-arms tomorrow's alarm. */
public class BirthdayReceiver extends BroadcastReceiver {
    static final String CHANNEL = "birthdays";

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String action = intent == null ? null : intent.getAction();
        if (Scheduler.ACTION_DAILY.equals(action)) notifyToday(ctx, false);
        Scheduler.scheduleDaily(ctx);
    }

    static void notifyToday(Context ctx, boolean test) {
        if (Build.VERSION.SDK_INT >= 33
                && ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        JSONObject r = CalendarReader.read(ctx, 1);
        JSONArray items = r.optJSONArray("items");
        int n = items == null ? 0 : items.length();
        StringBuilder names = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) names.append(", ");
            names.append(items.optJSONObject(i).optString("name"));
        }
        String title, text;
        if (n > 0) {
            title = "🎂 Aaj " + n + " birthday" + (n > 1 ? "s" : "") + " — MCC";
            text = names + " · Wish bhejne ke liye tap karein";
        } else if (test) {
            title = "🎂 MCC Birthday Club";
            text = r.optBoolean("found") ? "Test: aaj koi birthday nahi hai. Notification theek kaam kar raha hai ✓" : "Test notification ✓ (calendar abhi nahi mila)";
        } else return;

        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Birthday reminders", NotificationManager.IMPORTANCE_HIGH));
            b = new Notification.Builder(ctx, CHANNEL);
        } else {
            b = new Notification.Builder(ctx).setPriority(Notification.PRIORITY_HIGH);
        }
        Intent open = new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pi = PendingIntent.getActivity(ctx, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        b.setSmallIcon(android.R.drawable.ic_menu_my_calendar)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setColor(0xFF123B25)
                .setAutoCancel(true)
                .setContentIntent(pi);
        nm.notify(1001, b.build());
    }
}
