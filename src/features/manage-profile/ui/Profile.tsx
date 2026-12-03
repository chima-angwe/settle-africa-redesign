import type React from 'react';
import { useEffect, useState } from 'react';
import { Icon, PageHeading, toast } from '@/shared/ui';
import { getErrorMessage, isApiError } from '@/shared/api';
import { isValidEmail, isValidPhone } from '@/shared/lib';
import { CountryBadge } from '@/entities/country';
import type { Transfer } from '@/entities/transfer';
import type { AccountType } from '@/shared/types';
import { mapUpdateBusinessInputToRequest } from '../api/profile.mapper';
import { useUpdateBusinessProfile } from '../hooks/useUpdateBusinessProfile';
import {
  VERIFICATION_UPDATED_EVENT,
  loadVerificationRecord,
  saveVerificationRecord,
  type VerificationStatus,
} from '../model/verification';
import { VerificationFlow } from './VerificationFlow';
import { SecuritySettings } from './SecuritySettings';
import { NotificationSettings } from './NotificationSettings';
import { HelpSupport } from './HelpSupport';

export type ProfileTab = "Profile" | "Security" | "Notifications" | "Help & support";

export interface ProfileProps {
  name: string;
  setName: (name: string) => void;
  onLogout: () => void;
  accountType: AccountType;
  activeTab?: ProfileTab;
  onTabChange?: (tab: ProfileTab) => void;
  supportTransferRef?: string;
  onClearSupportTransferRef?: () => void;
  transfers?: Transfer[];
  openVerification?: boolean;
  onStartTransfer?: () => void;
}

export function Profile({
  name,
  setName,
  onLogout,
  accountType,
  activeTab,
  onTabChange,
  supportTransferRef,
  onClearSupportTransferRef,
  transfers = [],
  openVerification = false,
  onStartTransfer,
}: ProfileProps) {
  const isBusiness = accountType === "business";
  const updateBusinessMutation = useUpdateBusinessProfile();
  const [draft, setDraft] = useState(name);
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>(
    () => loadVerificationRecord(accountType).status,
  );

  const [email, setEmail] = useState(
    () =>
      localStorage.getItem(`settle-demo-${accountType}-email`) ||
      (!isBusiness ? localStorage.getItem("settle-demo-email") : null) ||
      (isBusiness
        ? "accounts@chimaventures.example"
        : "chima.angwe@example.com"),
  );
  const [phone, setPhone] = useState(
    () =>
      localStorage.getItem(`settle-demo-${accountType}-phone`) ||
      (!isBusiness ? localStorage.getItem("settle-demo-phone") : null) ||
      "801 234 5678",
  );
  const [address, setAddress] = useState(
    () =>
      localStorage.getItem(`settle-demo-${accountType}-address`) ||
      loadVerificationRecord(accountType).personal.address ||
      "",
  );
  const [dateOfIncorporation, setDateOfIncorporation] = useState(
    () =>
      localStorage.getItem(`settle-demo-${accountType}-dob`) ||
      loadVerificationRecord(accountType).personal.dateOfBirth ||
      "",
  );
  const [biotoken, setBiotoken] = useState("");
  const [showBiotoken, setShowBiotoken] = useState(false);

  useEffect(() => {
    const sync = () => {
      const next = loadVerificationRecord(accountType);
      setVerificationStatus(next.status);
      if (next.personal.address) setAddress(next.personal.address);
      if (next.personal.dateOfBirth) setDateOfIncorporation(next.personal.dateOfBirth);
      if (next.personal.phone) setPhone(next.personal.phone);
      if (next.personal.email) setEmail(next.personal.email);
    };
    sync();
    window.addEventListener(VERIFICATION_UPDATED_EVENT, sync);
    return () => window.removeEventListener(VERIFICATION_UPDATED_EVENT, sync);
  }, [accountType]);

  const [internalTab, setInternalTab] = useState<ProfileTab>("Profile");
  const tab = activeTab ?? internalTab;
  const setTab = (next: ProfileTab) => {
    setInternalTab(next);
    onTabChange?.(next);
  };
  const profileCountry =
    localStorage.getItem(`settle-demo-${accountType}-country`) || "Nigeria";
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanName = draft.trim();
    if (!cleanName) {
      toast.error(
        isBusiness
          ? "Enter your business name."
          : "Enter your full name.",
      );
      return;
    }

    if (isBusiness) {
      if (!isValidEmail(email)) {
        toast.error("Enter a valid business email address.");
        return;
      }
      if (!isValidPhone(phone)) {
        toast.error("Enter a valid business phone number (7 to 15 digits).");
        return;
      }
      if (address.trim().length < 5) {
        toast.error("Enter your full business address.");
        return;
      }
      if (!dateOfIncorporation) {
        toast.error("Enter your date of incorporation / birth.");
        return;
      }
      const parsedDate = new Date(dateOfIncorporation);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate > new Date()) {
        toast.error("Enter a valid date of incorporation / birth.");
        return;
      }

      try {
        const result = await updateBusinessMutation.mutateAsync(
          mapUpdateBusinessInputToRequest({
            phone,
            address,
            dateOfIncorporation,
            biotoken,
          }),
        );

        const cleanEmail = email.trim();
        const cleanPhone = phone.trim();
        const cleanAddress = address.trim();
        const cleanDate = dateOfIncorporation.trim();

        setDraft(cleanName);
        setName(cleanName);
        localStorage.setItem("settle-demo-business-name", cleanName);
        localStorage.setItem(`settle-demo-${accountType}-email`, cleanEmail);
        localStorage.setItem(`settle-demo-${accountType}-phone`, cleanPhone);
        localStorage.setItem(`settle-demo-${accountType}-address`, cleanAddress);
        localStorage.setItem(`settle-demo-${accountType}-dob`, cleanDate);
        localStorage.setItem("settle-demo-business-email", cleanEmail);
        localStorage.setItem("settle-demo-business-phone", cleanPhone);

        const currentVerification = loadVerificationRecord(accountType);
        saveVerificationRecord(accountType, {
          ...currentVerification,
          personal: {
            ...currentVerification.personal,
            businessName: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            address: cleanAddress,
            dateOfBirth: cleanDate,
          },
        });

        setBiotoken("");
        toast.success(result.message || "Business details updated.");
      } catch (err) {
        const baseMessage = getErrorMessage(
          err,
          "Unable to update business details. Please try again.",
        );
        const firstFieldError =
          isApiError(err) && err.fieldErrors
            ? Object.values(err.fieldErrors).flat()[0]
            : undefined;
        toast.error(firstFieldError || baseMessage);
      }
      return;
    }

    setDraft(cleanName);
    setName(cleanName);
    localStorage.setItem("settle-demo-name", cleanName);
    localStorage.setItem(`settle-demo-${accountType}-email`, email.trim());
    localStorage.setItem(`settle-demo-${accountType}-phone`, phone.trim());
    localStorage.setItem("settle-demo-email", email.trim());
    localStorage.setItem("settle-demo-phone", phone.trim());
    const currentVerification = loadVerificationRecord(accountType);
    saveVerificationRecord(accountType, {
      ...currentVerification,
      personal: {
        ...currentVerification.personal,
        fullName: cleanName,
        email: email.trim(),
        phone: phone.trim(),
      },
    });
    toast.success("Profile updated.");
  };
  const tabs = ["Profile", "Security", "Notifications", "Help & support"];
  return (
    <>
      <PageHeading title="Profile & settings" />
      <div className="profile-v2">
        {tab === "Profile" ? (
          <div className="profile-overview">
            <section className="profile-hero">
              <span className="avatar avatar-light profile-hero-avatar">
                {isBusiness ? (
                  <Icon name="building" size={28} />
                ) : (
                  name
                    .split(" ")
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase()
                )}
              </span>
              <div className="profile-hero-copy">
                <h2>{name}</h2>
                <span className="profile-tier">
                  <Icon name="shield" size={14} />{" "}
                  {isBusiness ? "Business account" : "Individual account"}
                </span>
              </div>
              <span className="profile-hero-mark">SETTLE AFRICA</span>
            </section>
            <section className="profile-summary-card">
              <h2>
                {isBusiness ? "Business account summary" : "Account summary"}
              </h2>
              <div className="profile-summary-grid">
                <div>
                  <span>Account reference</span>
                  <strong>{isBusiness ? "BIZ-0001" : "SET-0001"}</strong>
                </div>
                <div>
                  <span>Account type</span>
                  <strong>{isBusiness ? "Business" : "Individual"}</strong>
                </div>
                {isBusiness && (
                  <div>
                    <span>Business category</span>
                    <strong>Small business</strong>
                  </div>
                )}
                {isBusiness && (
                  <div>
                    <span>Registration status</span>
                    <strong>
                      {verificationStatus === "approved"
                        ? "Verified"
                        : verificationStatus === "pending"
                          ? "Pending review"
                          : verificationStatus === "unsuccessful"
                            ? "Resubmission needed"
                            : "Details needed"}
                    </strong>
                  </div>
                )}
              </div>
            </section>
            <VerificationFlow
              key={accountType}
              accountType={accountType}
              forceExpanded={openVerification}
              onNotice={(message) => {
                toast.success(message);
              }}
              onProfileSynced={(syncedName) => {
                if (syncedName.trim()) {
                  setDraft(syncedName.trim());
                  setName(syncedName.trim());
                }
              }}
              onStartTransfer={onStartTransfer}
            />
            <section className="profile-personal-card">
              <div className="profile-section-heading">
                <div>
                  <h2>
                    {isBusiness ? "Business details" : "Personal details"}
                  </h2>
                </div>
              </div>
              <form
                noValidate={isBusiness}
                className="profile-details-form"
                onSubmit={(event) => {
                  void save(event);
                }}
              >
                <label className="profile-detail-row">
                  <span>{isBusiness ? "Business name" : "Full name"}</span>
                  <input
                    required
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                </label>
                <label className="profile-detail-row">
                  <span>{isBusiness ? "Business email" : "Email address"}</span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label className="profile-detail-row">
                  <span>{isBusiness ? "Business phone" : "Phone number"}</span>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={isBusiness ? "+234 801 234 5678" : undefined}
                  />
                </label>
                {isBusiness && (
                  <>
                    <label className="profile-detail-row">
                      <span>Business address</span>
                      <input
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street address and city"
                        autoComplete="street-address"
                      />
                    </label>
                    <label className="profile-detail-row">
                      <span>Date of incorporation / birth</span>
                      <input
                        required
                        type="date"
                        value={dateOfIncorporation}
                        onChange={(e) => setDateOfIncorporation(e.target.value)}
                      />
                    </label>
                    <label className="profile-detail-row">
                      <span>Biometric token</span>
                      <div className="flex items-center gap-2 min-w-0">
                        <input
                          type={showBiotoken ? "text" : "password"}
                          value={biotoken}
                          onChange={(e) => setBiotoken(e.target.value)}
                          placeholder="Enter biometric token"
                          autoComplete="off"
                        />
                        <button
                          type="button"
                          onClick={() => setShowBiotoken((v) => !v)}
                          aria-label={
                            showBiotoken
                              ? "Hide biometric token"
                              : "Show biometric token"
                          }
                          className="text-muted hover:text-ink p-1 shrink-0 cursor-pointer"
                        >
                          <Icon
                            name={showBiotoken ? "eyeOff" : "eye"}
                            size={16}
                          />
                        </button>
                      </div>
                    </label>
                  </>
                )}
                <div className="profile-detail-row">
                  <span>Country</span>
                  <strong>
                    <CountryBadge country={profileCountry} />
                  </strong>
                </div>
                <button
                  className="button button-primary cursor-pointer"
                  type="submit"
                  disabled={updateBusinessMutation.isPending}
                >
                  {updateBusinessMutation.isPending
                    ? "Saving changes..."
                    : "Save changes"}{" "}
                  <span>→</span>
                </button>
              </form>
            </section>
          </div>
        ) : (
          <section className="profile-secondary-panel">
            {tab === "Security" ? (
              <SecuritySettings onSaved={(msg) => toast.success(msg)} />
            ) : tab === "Notifications" ? (
              <NotificationSettings onSaved={(msg) => toast.success(msg)} />
            ) : (
              <HelpSupport
                onNotice={(msg) => toast.success(msg)}
                initialTransferRef={supportTransferRef}
                onClearTransferRef={onClearSupportTransferRef}
                transfers={transfers}
              />
            )}
          </section>
        )}
        <nav className="profile-tabs" aria-label="Profile settings">
          {tabs.map((item) => (
            <button
              type="button"
              key={item}
              className={tab === item ? "selected" : ""}
              onClick={() => setTab(item as ProfileTab)}
            >
              <Icon
                name={
                  item === "Profile"
                    ? "user"
                    : item === "Security"
                      ? "shield"
                      : item === "Notifications"
                        ? "bell"
                        : "search"
                }
                size={17}
              />
              {item}
            </button>
          ))}
          <button type="button" className="profile-tab-signout" onClick={onLogout}>
            <Icon name="logout" size={17} />
            Sign out
          </button>
        </nav>
      </div>
    </>
  );
}
