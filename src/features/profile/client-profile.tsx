"use client";
import type { ReactNode } from "react";
import { ClientLogo } from "@/components/client-logo";
import { ErrorState, LoadingState } from "@/components/data-state";
import { useClientProfile } from "@/features/profile/profile-context";

export function ClientProfile() {
  const { profile, error, reload } = useClientProfile();
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!profile) return <LoadingState label="Loading business profile" />;
  return <div className="max-w-3xl">
    <header className="flex flex-wrap items-center gap-6">
      <ClientLogo name={profile.businessName} url={profile.logoUrl} size="large" />
      <div><h1 className="text-4xl leading-tight sm:text-[2.75rem]">{profile.businessName}</h1>{profile.businessType ? <p className="mt-1 text-[var(--ink-soft)]">{profile.businessType}</p> : null}</div>
    </header>
    <dl className="sheet mt-10 divide-y divide-[var(--line)] px-5 sm:px-7">
      <ProfileField label="Contact name">{profile.contactName}</ProfileField>
      <ProfileField label="Email">{profile.email}</ProfileField>
      <ProfileField label="Phone">{profile.phone}</ProfileField>
      <ProfileField label="Business address">{profile.businessAddress}</ProfileField>
      <ProfileField label="Delivery address">{profile.deliveryAddress}</ProfileField>
    </dl>
    <p className="mt-5 text-[var(--ink-soft)]">To change your logo or any of these details, contact Ikore.</p>
  </div>;
}

function ProfileField({ label, children }: { label: string; children?: ReactNode }) {
  return <div className="grid gap-1 py-4 sm:grid-cols-[12rem_minmax(0,1fr)]"><dt className="text-[var(--ink-soft)]">{label}</dt><dd className="min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] font-medium">{children || <span className="font-normal text-[var(--ink-soft)]">Not provided</span>}</dd></div>;
}
