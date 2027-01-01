export const PRIVACY_CONSENT_VERSION = "2027-01-02";

export function createPrivacyConsentReceipt() {
  return {
    accepted: true,
    version: PRIVACY_CONSENT_VERSION,
    acceptedAt: new Date().toISOString(),
  };
}

export function isValidPrivacyConsentReceipt(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const receipt = value as Record<string, unknown>;
  return receipt.accepted === true
    && receipt.version === PRIVACY_CONSENT_VERSION
    && typeof receipt.acceptedAt === "string"
    && !Number.isNaN(Date.parse(receipt.acceptedAt));
}
