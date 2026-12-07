"use client";

import { useState } from "react";

import { OtpField } from "@/registry/bases/radix/components/otp-field";

export default function OtpFieldDemo() {
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);

  return (
    <OtpField
      className="w-fit"
      label="Verification code"
      description="Enter the 6-digit code. This demo accepts 123456."
      value={code}
      error={code.length === 6 && !verified ? "That code is not valid." : null}
      onChange={(next) => {
        setCode(next);
        setVerified(false);
      }}
      onComplete={(done) => setVerified(done === "123456")}
    />
  );
}
