package com.cassimtv.launcher;

import android.graphics.drawable.Drawable;

public class AppItem {
    public String label;
    public String packageName;
    public Drawable icon;
    public String activityName;

    public AppItem(String label, String packageName, Drawable icon, String activityName) {
        this.label = label;
        this.packageName = packageName;
        this.icon = icon;
        this.activityName = activityName;
    }
}
