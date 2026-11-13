package com.cassimtv.launcher;

import android.content.Context;
import android.content.Intent;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class AppAdapter extends RecyclerView.Adapter<AppAdapter.AppViewHolder> {

    private final Context context;
    private List<AppItem> apps;

    public AppAdapter(Context context, List<AppItem> apps) {
        this.context = context;
        this.apps = apps;
    }

    public void updateApps(List<AppItem> newApps) {
        this.apps = newApps;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public AppViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(context).inflate(R.layout.item_app, parent, false);
        return new AppViewHolder(v);
    }

    @Override
    public void onBindViewHolder(@NonNull AppViewHolder holder, int position) {
        AppItem app = apps.get(position);
        holder.icon.setImageDrawable(app.icon);
        holder.name.setText(app.label);

        holder.itemView.setOnClickListener(v -> launchApp(app));
        holder.itemView.setOnFocusChangeListener((v, hasFocus) -> {
            if (hasFocus) {
                v.animate().scaleX(1.12f).scaleY(1.12f).translationY(-4f).setDuration(150).start();
                holder.name.setTextColor(0xFFF5C518); // gold
            } else {
                v.animate().scaleX(1f).scaleY(1f).translationY(0f).setDuration(150).start();
                holder.name.setTextColor(0xFF7070A0); // dim
            }
        });
    }

    private void launchApp(AppItem app) {
        Intent intent = context.getPackageManager().getLaunchIntentForPackage(app.packageName);
        if (intent != null) {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
        }
    }

    @Override
    public int getItemCount() { return apps.size(); }

    static class AppViewHolder extends RecyclerView.ViewHolder {
        ImageView icon;
        TextView name;

        AppViewHolder(View v) {
            super(v);
            icon = v.findViewById(R.id.app_icon);
            name = v.findViewById(R.id.app_name);
        }
    }
}
