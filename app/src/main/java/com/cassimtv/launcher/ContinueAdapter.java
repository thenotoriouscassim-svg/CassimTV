package com.cassimtv.launcher;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ProgressBar;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

public class ContinueAdapter extends RecyclerView.Adapter<ContinueAdapter.ViewHolder> {

    private final Context context;
    private final List<ContinueItem> items;

    public ContinueAdapter(Context context, List<ContinueItem> items) {
        this.context = context;
        this.items = items;
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View v = LayoutInflater.from(context).inflate(R.layout.item_continue, parent, false);
        return new ViewHolder(v);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        ContinueItem item = items.get(position);
        holder.title.setText(item.title);
        holder.subtitle.setText(item.subtitle);
        holder.progress.setProgress(item.progressPercent);

        holder.itemView.setOnFocusChangeListener((v, hasFocus) -> {
            if (hasFocus) {
                v.animate().scaleX(1.08f).scaleY(1.08f).translationY(-4f).setDuration(150).start();
            } else {
                v.animate().scaleX(1f).scaleY(1f).translationY(0f).setDuration(150).start();
            }
        });
    }

    @Override
    public int getItemCount() { return items.size(); }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView title, subtitle;
        ProgressBar progress;

        ViewHolder(View v) {
            super(v);
            title = v.findViewById(R.id.continue_title);
            subtitle = v.findViewById(R.id.continue_sub);
            progress = v.findViewById(R.id.continue_progress);
        }
    }
}
