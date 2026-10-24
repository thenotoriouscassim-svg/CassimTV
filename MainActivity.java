package com.cassimtv.launcher;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.View;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class MainActivity extends AppCompatActivity {

    private TextView clockView;
    private Handler clockHandler;
    private Runnable clockRunnable;
    private AppAdapter appAdapter;
    private BroadcastReceiver packageReceiver;

    // Priority apps to show first (by package name)
    private static final List<String> PRIORITY_PACKAGES = Arrays.asList(
        "org.xbmc.kodi",
        "com.netflix.ninja",
        "com.google.android.youtube.tv",
        "com.google.android.youtube",
        "tv.twitch.android.app",
        "com.clipbox.app",
        "com.android.vending",
        "com.android.chrome",
        "com.google.android.apps.tv.launcherx"
    );

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        setupClock();
        setupAppsRow();
        setupContinueRow();
        setupPackageReceiver();
    }

    private void setupClock() {
        clockView = findViewById(R.id.clock);
        clockHandler = new Handler(Looper.getMainLooper());
        clockRunnable = new Runnable() {
            @Override
            public void run() {
                String time = new SimpleDateFormat("HH:mm", Locale.getDefault()).format(new Date());
                clockView.setText(time);
                clockHandler.postDelayed(this, 10000);
            }
        };
        clockHandler.post(clockRunnable);
    }

    private void setupAppsRow() {
        RecyclerView appsRow = findViewById(R.id.apps_row);
        appsRow.setLayoutManager(
            new LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false)
        );

        List<AppItem> apps = getInstalledApps();
        appAdapter = new AppAdapter(this, apps);
        appsRow.setAdapter(appAdapter);
        appsRow.setHasFixedSize(false);
    }

    private void setupContinueRow() {
        RecyclerView continueRow = findViewById(R.id.continue_row);
        continueRow.setLayoutManager(
            new LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false)
        );
        // Continue watching items — static for now, can be made dynamic
        List<ContinueItem> items = new ArrayList<>();
        items.add(new ContinueItem("Severance S2", "Ep 4 · 47 min left", 55));
        items.add(new ContinueItem("House of Dragon", "Ep 7 · 22 min left", 72));
        items.add(new ContinueItem("The Bear", "Ep 2 · 15 min left", 80));
        items.add(new ContinueItem("Dune Part 3", "1hr 12 min left", 30));
        items.add(new ContinueItem("Dark S3", "Ep 5 · 38 min left", 45));

        ContinueAdapter adapter = new ContinueAdapter(this, items);
        continueRow.setAdapter(adapter);
    }

    private List<AppItem> getInstalledApps() {
        PackageManager pm = getPackageManager();
        Intent intent = new Intent(Intent.ACTION_MAIN, null);
        intent.addCategory(Intent.CATEGORY_LAUNCHER);

        List<ResolveInfo> resolveInfos = pm.queryIntentActivities(intent, 0);
        List<AppItem> priorityApps = new ArrayList<>();
        List<AppItem> otherApps = new ArrayList<>();

        String myPackage = getPackageName();

        for (ResolveInfo info : resolveInfos) {
            String pkg = info.activityInfo.packageName;
            if (pkg.equals(myPackage)) continue; // don't show ourselves

            AppItem item = new AppItem(
                info.loadLabel(pm).toString(),
                pkg,
                info.loadIcon(pm),
                info.activityInfo.name
            );

            if (PRIORITY_PACKAGES.contains(pkg)) {
                priorityApps.add(item);
            } else {
                otherApps.add(item);
            }
        }

        // Sort priority apps in our preferred order
        priorityApps.sort((a, b) -> {
            int ia = PRIORITY_PACKAGES.indexOf(a.packageName);
            int ib = PRIORITY_PACKAGES.indexOf(b.packageName);
            return Integer.compare(ia, ib);
        });

        // Combine: priority first, then rest alphabetically
        otherApps.sort((a, b) -> a.label.compareToIgnoreCase(b.label));
        priorityApps.addAll(otherApps);
        return priorityApps;
    }

    private void setupPackageReceiver() {
        packageReceiver = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                // Refresh app list when apps are installed/uninstalled
                List<AppItem> apps = getInstalledApps();
                appAdapter.updateApps(apps);
            }
        };
        IntentFilter filter = new IntentFilter();
        filter.addAction(Intent.ACTION_PACKAGE_ADDED);
        filter.addAction(Intent.ACTION_PACKAGE_REMOVED);
        filter.addDataScheme("package");
        registerReceiver(packageReceiver, filter);
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        // Intercept back button — don't exit the launcher
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Refresh apps in case something changed
        if (appAdapter != null) {
            appAdapter.updateApps(getInstalledApps());
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (clockHandler != null) clockHandler.removeCallbacks(clockRunnable);
        if (packageReceiver != null) unregisterReceiver(packageReceiver);
    }
}
