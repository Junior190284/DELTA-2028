"use client";

import React from "react";

export type DeltaExperience = "club" | "match" | "training" | "collection" | "inferno" | "parent" | "coach";

export interface DeltaExperienceSurfaceProps extends React.HTMLAttributes<HTMLDivElement> {
  experience?: DeltaExperience;
  as?: "div" | "section" | "article";
}

export function DeltaExperienceSurface({
  experience = "club",
  as: Element = "section",
  className = "",
  children,
  ...props
}: DeltaExperienceSurfaceProps) {
  return (
    <Element
      className={`delta-elite-panel delta-experience-${experience} ${className}`.trim()}
      data-experience={experience}
      {...props}
    >
      {children}
    </Element>
  );
}

export interface DeltaStatTileProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  trend?: React.ReactNode;
  icon?: React.ReactNode;
  experience?: DeltaExperience;
}

export function DeltaStatTile({ label, value, trend, icon, experience = "club", className = "", ...props }: DeltaStatTileProps) {
  return (
    <DeltaExperienceSurface experience={experience} className={`delta-stat-tile ${className}`.trim()} {...props}>
      <div className="flex items-center justify-between gap-3">
        <span className="delta-stat-label">{label}</span>
        {icon ? <span aria-hidden="true">{icon}</span> : null}
      </div>
      <div className="delta-stat-value mt-2">{value}</div>
      {trend ? <div className="delta-stat-trend mt-2">{trend}</div> : null}
    </DeltaExperienceSurface>
  );
}

export interface DeltaProgressRingProps {
  value: number;
  label: string;
  size?: number;
  children?: React.ReactNode;
  className?: string;
}

export function DeltaProgressRing({ value, label, size = 72, children, className = "" }: DeltaProgressRingProps) {
  const progress = Math.min(100, Math.max(0, value));
  return (
    <div
      className={`delta-progress-ring ${className}`.trim()}
      style={{ "--delta-progress": progress, "--delta-ring-size": `${size}px` } as React.CSSProperties}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      {children ?? <strong>{Math.round(progress)}%</strong>}
    </div>
  );
}

export interface DeltaSegmentedTab<T extends string> {
  id: T;
  label: string;
  disabled?: boolean;
}

export interface DeltaSegmentedTabsProps<T extends string> {
  label: string;
  tabs: readonly DeltaSegmentedTab<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function DeltaSegmentedTabs<T extends string>({ label, tabs, value, onChange, className = "" }: DeltaSegmentedTabsProps<T>) {
  return (
    <div className={`delta-segmented-tabs ${className}`.trim()} role="tablist" aria-label={label}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          className="delta-segmented-tab"
          aria-selected={tab.id === value}
          disabled={tab.disabled}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export interface DeltaStatusPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  status?: "empty" | "loading" | "error" | "restricted";
}

export function DeltaStatusPanel({ title, description, icon, action, status = "empty", className = "", ...props }: DeltaStatusPanelProps) {
  return (
    <div className={`delta-elite-panel delta-status-panel delta-status-${status} ${className}`.trim()} role={status === "error" ? "alert" : "status"} {...props}>
      {icon ? <div aria-hidden="true">{icon}</div> : null}
      <strong className="text-xl">{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}
