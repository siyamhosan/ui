export function otpDigits(text: string, length: number): string {
  return text.replace(/\D/g, "").slice(0, length);
}

export type OtpSlot = { char: string; active: boolean };

export function otpSlots(
  value: string,
  length: number,
  focused: boolean,
): OtpSlot[] {
  const active = focused ? Math.min(value.length, length - 1) : -1;
  return Array.from({ length }, (_, i) => ({
    char: value[i] ?? "",
    active: i === active,
  }));
}
