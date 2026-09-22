"use client";

import { useVault } from "../../context/VaultContext";

import React, { useState } from "react";
import { useFiles } from "../../context/FileContext";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { UploadCloud, AlertCircle, CheckCircle2, Lock } from "lucide-react";
import toast from "react-hot-toast";
// import {
//   generateAESKey,
//   encryptFile,
//   exportKeyToBase64,
//   bufferToBase64,
//   computeDigest,
// } from '../../services/crypto_service';

import {
  generateAESKey,
  encryptFile,
  bufferToBase64,
  computeDigest,
  generateArgon2Salt,
  deriveKEK,
  wrapFileKey,
  uint8ArrayToBase64,
} from "../../services/crypto_service";

export const Upload = () => {
  const { addFile } = useFiles();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [encryptedResults, setEncryptedResults] = useState([]);
  // const [encryptionPassword, setEncryptionPassword] = useState("");
  const { requestVaultUnlock } = useVault();
  const steps = [
    {
      title: "Reading File Bytes",
      desc: "Loading raw plaintext into browser memory",
    },
    {
      title: "Generating AES-256 Key",
      desc: "Generating a fresh random 256-bit file encryption key",
    },
    {
      title: "AES-256-GCM Encryption",
      desc: "Encrypting the file with a random 96-bit IV and GCM authentication tag",
    },
    {
      title: "Computing Digest",
      desc: "Computing SHA-256 fingerprint of the encrypted data",
    },
    {
      title: "Secure Key Storage",
      desc: "Deriving a KEK with Argon2id and storing the protected file key in PostgreSQL",
    },
  ];

  // const steps = [
  //   {
  //     title: "Reading File Bytes",
  //     desc: "Loading raw plaintext into memory buffer",
  //   },
  //   {
  //     title: "Generating AES-256 Key",
  //     desc: "Web Crypto API generates a fresh 256-bit GCM key",
  //   },
  //   {
  //     title: "AES-256-GCM Encryption",
  //     desc: "Encrypting payload with random 96-bit IV — auth tag embedded",
  //   },
  //   {
  //     title: "Computing Digest",
  //     desc: "SHA-256 fingerprint of ciphertext for integrity reference",
  //   },
  //   {
  //     title: "Vault Write Complete",
  //     desc: "Encrypted blob and key stored in session vault",
  //   },
  // ];

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0])
      setSelectedFiles(Array.from(e.dataTransfer.files));
  };

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) setSelectedFiles(Array.from(e.target.files));
  };

  const executeUpload = async () => {
    if (!selectedFiles.length) return;

    let unlockedVaultKey;
    try {
      unlockedVaultKey = await requestVaultUnlock();
    } catch (err) {
      if (err.message !== "Vault unlock cancelled") {
        toast.error(err.message || "Unable to unlock your vault.");
      }
      return;
    }
    // if (!encryptionPassword) {
    //   toast.error("Enter your encryption password first.");
    //   return;
    // }

    setUploading(true);
    setEncryptedResults([]);
    const results = [];

    for (const file of selectedFiles) {
      try {
        // Step 0 — Read
        setCurrentStep(0);
        await new Promise((r) => setTimeout(r, 400));

        // Step 1 — Generate fresh AES-256 DEK
        setCurrentStep(1);
        const key = await generateAESKey();
        await new Promise((r) => setTimeout(r, 300));

        // Step 2 — Encrypt file using AES-256-GCM
        setCurrentStep(2);
        const { iv, ciphertext, originalName, originalType, originalSize } =
          await encryptFile(file, key);

        await new Promise((r) => setTimeout(r, 400));

        // Step 3 — Compute SHA-256 fingerprint
        setCurrentStep(3);
        const digest = await computeDigest(ciphertext);

        await new Promise((r) => setTimeout(r, 300));

        // Step 4 — Upload encrypted file
        setCurrentStep(4);

        const encryptedBlob = new Blob([ciphertext], {
          type: "application/octet-stream",
        });

        const formData = new FormData();

        formData.append("file", encryptedBlob, originalName);

        // File encryption IV
        const ivB64 = bufferToBase64(iv.buffer);

        formData.append("encryption_iv", ivB64);

        // Send ciphertext to FastAPI
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/files/upload`,
          {
            method: "POST",
            body: formData,
          },
        );

        if (!response.ok) {
          throw new Error("Backend vault rejection");
        }

        const backendData = await response.json();

        // ─────────────────────────────────────────────
        // KEY MANAGEMENT
        // Password → Argon2id → KEK → Wrapped DEK
        // ─────────────────────────────────────────────

        // const salt = generateArgon2Salt();

        // // Derive 256-bit KEK from user's password
        // const kek = await deriveKEK(encryptionPassword, salt);

        // Encrypt/wrap the file's AES DEK
        const { encryptedDEK, keyWrapIV } = await wrapFileKey(
          key,
          unlockedVaultKey,
        );

        // Convert protected key material to Base64
        const encryptedDEKB64 = uint8ArrayToBase64(
          new Uint8Array(encryptedDEK),
        );

        const keyWrapIVB64 = uint8ArrayToBase64(keyWrapIV);

        // const saltB64 = uint8ArrayToBase64(salt);

        // Store ONLY the protected DEK in PostgreSQL
        const keyResponse = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/files/${backendData.id}/key`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              encrypted_dek: encryptedDEKB64,
              key_wrap_iv: keyWrapIVB64,

      // TEMPORARY — we'll remove per-file salt
      // properly in the next DB/schema step
              salt: "",
              key_version: 1,
            }),
          },
        );

        if (!keyResponse.ok) {
          throw new Error("Failed to store protected file key");
        }

        // ─────────────────────────────────────────────
        // IMPORTANT:
        // No raw DEK is stored in localStorage/sessionStorage.
        // ─────────────────────────────────────────────

        results.push({
          name: originalName,
          digest,
          size: originalSize,
        });

        // Update Global Context
        addFile({
          id: backendData.id,
          name: originalName,
          size: originalSize,
          type: originalType.split("/")[1] || "bin",
          encryption_iv: ivB64,
          uploadTimestamp: new Date().toISOString(),
          uploadDate: new Date().toISOString().split("T")[0],
          algorithm: "AES-256-GCM",
          hash: digest,
          cloudProvider: "AWS-S3 (Encrypted)",
          sharedWith: [],
          status: "Encrypted",
        });

        await new Promise((r) => setTimeout(r, 300));
      } catch (err) {
        console.error(err);

        toast.error(`Vault Error on ${file.name}: ${err.message}`);
      }
    }

    setEncryptedResults(results);
    setUploading(false);
    setSelectedFiles([]);
    setCurrentStep(-1);
    // setEncryptionPassword("");

    toast.success(`${results.length} resources moved to secure vault!`);
  };

  //   const executeUpload = async () => {
  //     if (!selectedFiles.length) return;

  //     if (!encryptionPassword) {
  //       toast.error("Enter your encryption password first.");
  //       return;
  //     }

  //     setUploading(true);
  //     setEncryptedResults([]);
  //     const results = [];

  //     for (const file of selectedFiles) {
  //       try {
  //         // Step 0 — Read
  //         setCurrentStep(0);
  //         await new Promise((r) => setTimeout(r, 400));

  //         // Step 1 — Generate key
  //         setCurrentStep(1);
  //         const key = await generateAESKey();
  //         await new Promise((r) => setTimeout(r, 300));

  //         // Step 2 — Encrypt
  //         setCurrentStep(2);
  //         const { iv, ciphertext, originalName, originalType, originalSize } =
  //           await encryptFile(file, key);
  //         await new Promise((r) => setTimeout(r, 400));

  //         // Step 3 — Compute Digest (Hash)
  //         setCurrentStep(3);
  //         const digest = await computeDigest(ciphertext);
  //         await new Promise((r) => setTimeout(r, 300));

  //         // --- NEW STEP: PREPARE DATA FOR BACKEND ---
  //         setCurrentStep(4);

  //         // 1. Convert Ciphertext ArrayBuffer to a Blob
  //         const encryptedBlob = new Blob([ciphertext], {
  //           type: "application/octet-stream",
  //         });

  //         // 2. Create FormData (This is what FastAPI expects)
  //         const formData = new FormData();
  //         // We send the encrypted blob but keep the original filename for the DB record
  //         formData.append("file", encryptedBlob, originalName);

  //         // 4. Store the Encryption Key LOCALLY (Crucial for Zero-Knowledge)
  //         // The server has the file, but ONLY the user has this key in sessionStorage
  //         // const exportedKey = await exportKeyToBase64(key);
  //         const ivB64 = bufferToBase64(iv.buffer);

  //         formData.append("encryption_iv", ivB64);

  //         // 3. Send to FastAPI Backend
  //         const response = await fetch(
  //           `${process.env.NEXT_PUBLIC_API_URL}/files/upload`,
  //           {
  //             method: "POST",
  //             body: formData,
  //             // Note: Browser automatically sets multipart/form-data header
  //           },
  //         );

  //         if (!response.ok) throw new Error("Backend vault rejection");

  //         const backendData = await response.json();
  //         const salt = generateArgon2Salt();

  //         const kek = await deriveKEK(encryptionPassword, salt);
  // const { encryptedDEK, keyWrapIV } = await wrapFileKey(
  //   key,
  //   kek
  // );
  // const encryptedDEKB64 = uint8ArrayToBase64(
  //   new Uint8Array(encryptedDEK)
  // );

  // const keyWrapIVB64 = uint8ArrayToBase64(
  //   keyWrapIV
  // );

  // const saltB64 = uint8ArrayToBase64(
  //   salt
  // );
  // const keyResponse = await fetch(
  //   `${process.env.NEXT_PUBLIC_API_URL}/files/${backendData.id}/key`,
  //   {
  //     method: 'POST',
  //     headers: {
  //       'Content-Type': 'application/json',
  //     },
  //     body: JSON.stringify({
  //       encrypted_dek: encryptedDEKB64,
  //       key_wrap_iv: keyWrapIVB64,
  //       salt: saltB64,
  //       key_version: 1,
  //     }),
  //   }
  // );
  // if (!keyResponse.ok) {
  //   throw new Error('Failed to store protected file key');
  // }
  //         const vaultEntry = {
  //           ivB64,
  //           keyB64: exportedKey,
  //           fileId: backendData.id, // ID from Postgres
  //           digest,
  //         };
  //         sessionStorage.setItem(
  //           `key_${backendData.id}`,
  //           JSON.stringify(vaultEntry),
  //         );

  //         results.push({ name: originalName, digest, size: originalSize });

  //         // Update Global Context
  //         addFile({
  //           id: backendData.id,
  //           name: originalName,
  //           size: originalSize,
  //           type: originalType.split("/")[1] || "bin",
  //           uploadDate: new Date().toISOString().split("T")[0],
  //           algorithm: "AES-256-GCM",
  //           hash: digest,
  //           cloudProvider: "AWS-S3 (Encrypted)",
  //           sharedWith: [], // <--- ADD THIS LINE
  //           status: "Encrypted",
  //         });

  //         await new Promise((r) => setTimeout(r, 300));
  //       } catch (err) {
  //         console.error(err);
  //         toast.error(`Vault Error on ${file.name}: ${err.message}`);
  //       }
  //     }

  //     setEncryptedResults(results);
  //     setUploading(false);
  //     setSelectedFiles([]);
  //     setCurrentStep(-1);
  //     toast.success(`${results.length} resources moved to secure vault!`);
  //   };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Zero-Knowledge Upload
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Files are encrypted in your browser with AES-256-GCM before leaving
            your device. The server never sees plaintext.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Drop Zone */}
          <div className="lg:col-span-2 space-y-4">
            <Card
              glass
              className={`border-2 border-dashed h-64 flex flex-col items-center justify-center text-center p-6 transition-all ${
                dragActive
                  ? "border-blue-500 bg-blue-50/5 dark:bg-blue-500/5"
                  : "border-slate-200 dark:border-slate-800/80"
              }`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <input
                type="file"
                multiple
                id="file-upload-input"
                className="hidden"
                onChange={handleFileChange}
                disabled={uploading}
              />
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center">
                  <UploadCloud className="w-6 h-6 animate-pulse" />
                </div>
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    Drag and drop files here
                  </p>
                  <p className="text-slate-400">
                    or{" "}
                    <label
                      htmlFor="file-upload-input"
                      className="text-blue-500 font-bold hover:underline cursor-pointer"
                    >
                      browse local filesystem
                    </label>
                  </p>
                </div>
              </div>
            </Card>

            {/* Staged files */}
            {selectedFiles.length > 0 && !uploading && (
              <Card className="p-4 space-y-3">
                <div className="flex justify-between items-center text-xs font-bold border-b border-slate-100 dark:border-slate-800/60 pb-2">
                  <span>Staged for Encryption</span>
                  <span className="text-slate-400">
                    {selectedFiles.length} file(s)
                  </span>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedFiles.map((file, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center text-xs p-2 rounded bg-slate-50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[280px]">
                        {file.name}
                      </span>
                      <span className="text-slate-400 text-[10px] shrink-0 ml-2">
                        {(file.size / 1024).toFixed(1)} KB
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 justify-end pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedFiles([])}
                  >
                    Clear
                  </Button>
                  {/* <input
                    type="password"
                    // value={encryptionPassword}
                    onChange={(e) => setEncryptionPassword(e.target.value)}
                    placeholder="Enter encryption password"
                  /> */}
                  <Button size="sm" onClick={executeUpload} icon={Lock}>
                    Encrypt & Upload
                  </Button>
                </div>
              </Card>
            )}

            {/* Encrypted results summary */}
            {encryptedResults.length > 0 && (
              <Card className="p-4 space-y-3 border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 border-b border-emerald-500/20 pb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Encryption Complete</span>
                </div>
                <div className="space-y-2">
                  {encryptedResults.map((r, i) => (
                    <div key={i} className="text-xs space-y-0.5">
                      <p className="font-semibold text-slate-800 dark:text-slate-200">
                        {r.name}
                      </p>
                      <p className="font-mono text-[10px] text-slate-400 break-all">
                        SHA-256: {r.digest}
                      </p>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Step Tracker */}
          <Card className="h-fit p-5 space-y-4">
            <div className="space-y-1 border-b border-slate-100 dark:border-slate-800/60 pb-3">
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                AES-256-GCM Pipeline
              </h3>
              <p className="text-[10px] text-slate-400">
                Real-time encryption telemetry
              </p>
            </div>

            <div className="space-y-5 py-2">
              {steps.map((step, idx) => {
                const isActive = idx === currentStep && uploading;
                const isDone =
                  (currentStep > idx && uploading) ||
                  (!uploading && encryptedResults.length > 0);
                return (
                  <div key={idx} className="flex gap-3 items-start relative">
                    {idx < steps.length - 1 && (
                      <div
                        className={`absolute left-[9px] top-5 w-0.5 h-6 ${isDone ? "bg-blue-500" : "bg-slate-200 dark:bg-slate-800"} transition-colors duration-300`}
                      />
                    )}
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[10px] font-bold border-2 transition-all duration-300 ${
                        isDone
                          ? "bg-blue-500 border-blue-500 text-white"
                          : isActive
                            ? "bg-blue-600 border-blue-400 text-white animate-pulse"
                            : "bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-400"
                      }`}
                    >
                      {isDone ? "✓" : idx + 1}
                    </div>
                    <div className="space-y-0.5">
                      <h4
                        className={`text-[11px] font-bold transition-colors ${isActive ? "text-blue-500" : isDone ? "text-slate-800 dark:text-slate-200" : "text-slate-400"}`}
                      >
                        {step.title}
                      </h4>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {!uploading && encryptedResults.length === 0 && (
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 flex items-start gap-2 text-[10px] text-slate-500 leading-normal">
                <AlertCircle className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>
                  Encryption runs entirely in your browser. Plaintext bytes are
                  never transmitted.
                </span>
              </div>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};
