"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";

// DermaMNIST test images, one per class. See public/samples/ATTRIBUTION.md.
const SAMPLES = [
  { file: "actinic-keratoses.png", label: "Actinic keratoses" },
  { file: "basal-cell-carcinoma.png", label: "Basal cell carcinoma" },
  { file: "benign-keratosis.png", label: "Benign keratosis" },
  { file: "dermatofibroma.png", label: "Dermatofibroma" },
  { file: "melanoma.png", label: "Melanoma" },
  { file: "melanocytic-nevi.png", label: "Melanocytic nevi" },
  { file: "vascular-lesion.png", label: "Vascular lesion" },
];

interface DropzoneProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

export const Dropzone: React.FC<DropzoneProps> = ({ onFileSelected, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [sampleError, setSampleError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectFile = (file: File) => {
    setSampleError(false);
    setPreview(URL.createObjectURL(file));
    onFileSelected(file);
  };

  const handleFiles = (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (!file.type.startsWith("image/")) {
        alert("Please upload a valid image file.");
        return;
      }
      selectFile(file);
    }
  };

  const loadSample = async (name: string) => {
    try {
      const res = await fetch(`/samples/${name}`);
      if (!res.ok) throw new Error();
      selectFile(new File([await res.blob()], name, { type: "image/png" }));
    } catch {
      setSampleError(true);
    }
  };

  return (
    <div className="space-y-5">
    <div id="upload-notice" role="note" className="rounded-xl border border-orange-500/30 bg-orange-500/5 p-4 text-sm leading-relaxed text-orange-100/90">
      <p className="font-semibold text-orange-300">Before you upload</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        <li>This is an educational benchmark demo, not a medical tool.</li>
        <li>Use only public benchmark or synthetic images, such as the samples below.</li>
        <li>Do not upload identifiable, confidential or private patient images, or photos of yourself.</li>
        <li>Your image is sent over the internet to a separate inference server. This app&apos;s code does not save it, but the hosting providers&apos; own logging and retention have not been verified.</li>
      </ul>
    </div>

    <div className="w-full relative group">
      {/* Animated glow background on hover */}
      <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-cyan to-brand-blue rounded-2xl blur opacity-0 group-hover:opacity-20 transition duration-1000 group-hover:duration-200" />
      
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center rounded-2xl p-8 cursor-pointer transition-all duration-300 focus-within:ring-2 focus-within:ring-brand-cyan ${
          dragActive
            ? "bg-brand-blue/10 border-2 border-brand-cyan shadow-[0_0_30px_rgba(6,182,212,0.3)]"
            : "glass-panel border-white/10 hover:border-white/20"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          aria-label="Choose an image to classify"
          aria-describedby="upload-notice"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => handleFiles(e.target.files)}
          disabled={isLoading}
        />

        {preview ? (
          <div className="flex flex-col items-center gap-5 w-full">
            <div className="relative w-48 h-48 rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10">
              <Image src={preview} alt="Selected lesion" fill className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end justify-center pb-3 opacity-0 hover:opacity-100 transition-opacity">
                <span className="text-xs font-medium text-white/90">Click to replace</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center space-y-4 py-6">
            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-all duration-500 ${dragActive ? 'bg-brand-cyan/20 scale-110' : 'bg-white/5'}`}>
              <svg className={`w-8 h-8 transition-colors ${dragActive ? 'text-brand-cyan' : 'text-slate-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">
                <span className="text-brand-cyan">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-slate-500 mt-2 font-mono">PNG, JPG, WEBP (Max 10MB)</p>
            </div>
          </div>
        )}
      </div>
    </div>

    <div>
      <p className="text-sm font-medium text-slate-200">Or try a sample</p>
      <p className="mt-1 text-xs text-slate-400">One DermaMNIST test image per class, labelled with its true class. The model gets many of them wrong.</p>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SAMPLES.map((s) => (
          <li key={s.file}>
            <button
              type="button"
              disabled={isLoading}
              onClick={() => loadSample(s.file)}
              className="flex w-full flex-col items-center gap-2 rounded-lg border border-white/10 p-2 text-center text-xs text-slate-300 hover:border-brand-cyan focus-visible:outline-2 focus-visible:outline-brand-cyan disabled:opacity-50"
            >
              <Image src={`/samples/${s.file}`} alt="" width={56} height={56} unoptimized className="rounded [image-rendering:pixelated]" />
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      {sampleError && <p role="alert" className="mt-2 text-xs text-rose-300">The sample could not be loaded. Please try again.</p>}
      <p className="mt-3 text-xs text-slate-400">
        Samples: <a className="underline underline-offset-2" href="https://medmnist.com" target="_blank" rel="noopener noreferrer">DermaMNIST</a> (Yang et al., 2023), from HAM10000 (Tschandl et al., 2018),{" "}
        <a className="underline underline-offset-2" href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC 4.0</a>.
      </p>
    </div>
    </div>
  );
};
