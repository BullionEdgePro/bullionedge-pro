/**
 * Identity and seller verification settings (brief §8). One list the owner
 * can edit: which identity papers are accepted, what proof a seller gives,
 * and the thresholds the checks use. Safe on client and server.
 */

export const MIN_AGE = 18;

export type IdType = {
  value: string;
  label: string;
  /** Who issues it, shown under the label. */
  issuer: string;
  /** Whether the back carries information we ask to see. */
  hasBack: boolean;
  /** Whether the card shows an expiry date. */
  hasExpiry: boolean;
  /** Placeholder for the number field (format hint only, never validated against real registries). */
  numberHint: string;
};

/** Accepted identity papers. Order = how common they are among applicants in Dubai. */
export const ID_TYPES = [
  { value: "emirates_id", label: "Emirates ID", issuer: "Federal Authority for Identity, Citizenship, Customs and Port Security (ICP)", hasBack: true, hasExpiry: true, numberHint: "e.g. 784-1990-1234567-1" },
  { value: "passport", label: "Passport", issuer: "Any country, with your UAE residence visa", hasBack: false, hasExpiry: true, numberHint: "Passport number" },
  { value: "uae_driving_licence", label: "UAE driving licence", issuer: "RTA or another emirate's licensing authority", hasBack: true, hasExpiry: true, numberHint: "Licence number" },
  { value: "gcc_id", label: "GCC national ID", issuer: "A Gulf Cooperation Council country", hasBack: true, hasExpiry: true, numberHint: "ID number" },
] as const satisfies readonly IdType[];

export type IdTypeValue = (typeof ID_TYPES)[number]["value"];
export const ID_TYPE_VALUES = ID_TYPES.map((t) => t.value) as unknown as readonly [IdTypeValue, ...IdTypeValue[]];
export const idTypeOf = (value: string | null | undefined): IdType | undefined => ID_TYPES.find((t) => t.value === value);
export const idTypeLabel = (value: string | null | undefined) => idTypeOf(value)?.label ?? "ID";

// ------------------------------------------------------------ seller (Tier 4)

/** Proof of address, dated within the last three months. */
export const ADDRESS_PROOF_KINDS = [
  { value: "utility_bill", label: "Utility bill (DEWA or another emirate's, internet or phone)" },
  { value: "tenancy_contract", label: "Tenancy contract (Ejari)" },
  { value: "bank_statement", label: "UAE bank statement" },
] as const;
export type AddressProofKind = (typeof ADDRESS_PROOF_KINDS)[number]["value"];
export const ADDRESS_PROOF_MAX_AGE_DAYS = 92;

/** The licence a business seller trades under (a current copy is declared alongside). */
export const BUSINESS_REG_KINDS = [
  { value: "trade_licence", label: "Trade licence (Dubai Economy and Tourism or another emirate)" },
  { value: "free_zone_licence", label: "Free-zone licence (e.g. DMCC)" },
] as const;
export type BusinessRegKind = (typeof BUSINESS_REG_KINDS)[number]["value"];
export const LICENCE_COPY_LABEL = "current trade licence, not expired, in the business's name";

export const PAYOUT_KINDS = [
  { value: "bank", label: "UAE bank account (IBAN)" },
] as const;
export type PayoutKind = (typeof PAYOUT_KINDS)[number]["value"];

// ------------------------------------------------------------ review

export const KYC_STATUSES = {
  pending: { label: "Pending review", tone: "warning" },
  approved: { label: "Approved", tone: "success" },
  needs_resubmission: { label: "Needs resubmission", tone: "warning" },
  rejected: { label: "Rejected", tone: "danger" },
} as const;
export type KycStatus = keyof typeof KYC_STATUSES;

/** Flags raised by our own rules or the provider, in plain words for reviewers and applicants. */
export const KYC_FLAGS: Record<string, { label: string; severity: "high" | "medium" | "info" }> = {
  underage: { label: "Under 18 by the date of birth given", severity: "high" },
  expired_id: { label: "ID has expired", severity: "high" },
  name_mismatch: { label: "Name doesn't match the account name", severity: "medium" },
  duplicate_id: { label: "Same ID already used by another account", severity: "high" },
  duplicate_face: { label: "Face matches another account", severity: "high" },
  low_liveness: { label: "Liveness check below threshold", severity: "medium" },
  low_face_match: { label: "Face match below threshold", severity: "medium" },
  low_image_quality: { label: "ID photo blurry or glaring", severity: "medium" },
  face_match_unavailable: { label: "No face match performed (test mode)", severity: "info" },
  payout_name_mismatch: { label: "Payout account name differs from the ID name", severity: "high" },
  no_two_factor: { label: "Two-step sign-in is off", severity: "info" },
};
export const flagLabel = (flag: string) => KYC_FLAGS[flag]?.label ?? flag.replace(/_/g, " ");

/** Provider scores below these raise a flag for the reviewer. */
export const SCORE_THRESHOLDS = { liveness: 0.8, faceMatch: 0.85 } as const;

/** On-device photo checks (see components/verification/image-quality.ts). */
export const IMAGE_QUALITY = {
  /** Variance of the Laplacian on a 640px-wide greyscale copy; below this the photo is too soft to read. */
  minSharpness: 60,
  /** Share of blown-out pixels in the frame; above this a reflection is probably hiding text. */
  maxGlare: 0.035,
} as const;

/** Masked for display anywhere, staff screens included (brief §8). */
export function maskIdNumber(last4: string | null | undefined): string {
  return last4 ? `••••-${last4}` : "••••";
}
