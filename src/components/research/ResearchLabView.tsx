"use client";

import { useState } from "react";
import { Eye, Layers } from "lucide-react";

const RESEARCH_QUESTIONS = [
  {
    id: "RQ-1",
    question:
      "How effectively does pairing CNN local texture inductive biases with Transformer global self-attention improve Diabetic Foot Ulcer boundary segmentation across varying lighting and skin tones?",
    status: "In Progress",
  },
  {
    id: "RQ-2",
    question:
      "Do post-hoc spatial attribution maps (Grad-CAM / attention rollout) localize consistently on true necrotic/granulation wound beds rather than spurious background artifacts like bandages or calibration rulers?",
    status: "In Progress",
  },
  {
    id: "RQ-3",
    question:
      "Can longitudinal registration of segmented ulcer masks yield reproducible wound-healing area trajectories across sequential clinical visits?",
    status: "Research Proposal",
  },
];

const ABLATION_PLAN = [
  {
    id: "baseline-a",
    variant: "Baseline A — Standard CNN Encoder-Decoder",
    hypothesis: "Establishes local feature baseline for wound detection & mask IoU.",
    status: "Baseline Pipeline",
    protocolNote:
      "Evaluates purely convolutional spatial downsampling/upsampling on standardized RGB wound crops with subject-isolated splits.",
  },
  {
    id: "baseline-b",
    variant: "Baseline B — Pure Vision Transformer Backbone",
    hypothesis: "Evaluates global contextual modeling without convolutional stem bias.",
    status: "Planned Experiment",
    protocolNote:
      "Measures sensitivity to small wound boundaries when patch-embedding tokenizers lack local inductive bias.",
  },
  {
    id: "proposed-c",
    variant: "Proposed C — Hybrid CNN + Transformer + XAI Audit",
    hypothesis: "Combines fine margin sensitivity with global tissue context and saliency checks.",
    status: "In Progress",
    protocolNote:
      "Fuses CNN boundary maps with Transformer self-attention and audits spatial attribution overlays against ground-truth wound regions.",
  },
  {
    id: "extension-d",
    variant: "Extension D — Longitudinal Multi-Visit Tracking Module",
    hypothesis: "Tracks relative wound area contraction/expansion across follow-ups.",
    status: "Research Proposal",
    protocolNote:
      "Future research proposal normalizing segmented mask surface area across sequential visit photographs.",
  },
];

const researchTopics = [
  "Artificial intelligence and deep learning", "Medical image analysis and healthcare AI",
  "Diabetic foot ulcer detection and segmentation", "Explainable AI and model uncertainty",
  "CNN and Transformer architectures", "Self-supervised learning", "Domain adaptation and generalization",
  "Generative adversarial networks", "Computer vision", "Longitudinal medical image analysis",
];

export function ResearchLabView() {
  const [showMaskLayer, setShowMaskLayer] = useState(true);
  const [showXaiOverlay, setShowXaiOverlay] = useState(true);
  const [xaiOpacity, setXaiOpacity] = useState(72);

  return (
    <div className="space-y-8">
      <div className="max-w-3xl space-y-3">
        <h2 className="text-xl font-semibold text-ivory">Research Motivation</h2>
        <p className="leading-7 text-muted">
          Automated vision can support wound measurement and review. DFU-XAI investigates accurate boundary
          segmentation and visual explanations that help reviewers check whether a model is attending to the
          wound itself or to background features such as bandages and calibration rulers.
        </p>
      </div>
      <section aria-labelledby="research-questions">
        <h2 id="research-questions" className="mb-4 text-xl font-semibold text-ivory">Research Questions</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {RESEARCH_QUESTIONS.map(({ id, question, status }) => (
            <article key={id} className="rounded-lg border border-border bg-graphite p-5">
              <div className="flex flex-wrap justify-between gap-2 font-mono-label text-xs text-gold">
                <span>{id}</span><span>{status}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">{question}</p>
            </article>
          ))}
        </div>
      </section>
      <section
        id="lab-explainability"
        className="scroll-mt-24 border border-border bg-graphite/90 p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 lg:flex-row lg:items-center">
          <div>
            <h2 className="mt-1 font-heading text-xl font-semibold text-ivory">
              Explore the layers
            </h2>
            <p className="mt-1 text-xs text-muted">
              This diagram shows a detection box, a segmentation mask, and an attribution map.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setShowMaskLayer((prev) => !prev)}
              aria-pressed={showMaskLayer}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-label text-xs uppercase tracking-wider transition-colors ${
                showMaskLayer
                  ? "border-gold bg-gold/15 text-gold"
                  : "border-border bg-obsidian text-muted"
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Segmentation Mask
            </button>
            <button
              type="button"
              onClick={() => setShowXaiOverlay((prev) => !prev)}
              aria-pressed={showXaiOverlay}
              className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono-label text-xs uppercase tracking-wider transition-colors ${
                showXaiOverlay
                  ? "border-crimson bg-crimson/15 text-crimson"
                  : "border-border bg-obsidian text-muted"
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Attribution map
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden border border-border bg-obsidian lg:col-span-7">
            <svg viewBox="0 0 640 360" className="h-full w-full" aria-label="DFU-XAI layer diagram">
              <defs>
                <radialGradient id="xaiHeat" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f079a4" stopOpacity={xaiOpacity / 100} />
                  <stop offset="55%" stopColor="#73e6f4" stopOpacity={(xaiOpacity / 100) * 0.55} />
                  <stop offset="100%" stopColor="#b8a8ff" stopOpacity="0" />
                </radialGradient>
              </defs>

              <g stroke="#293a56" strokeWidth="1">
                <line x1="0" y1="90" x2="640" y2="90" />
                <line x1="0" y1="180" x2="640" y2="180" />
                <line x1="0" y1="270" x2="640" y2="270" />
                <line x1="160" y1="0" x2="160" y2="360" />
                <line x1="320" y1="0" x2="320" y2="360" />
                <line x1="480" y1="0" x2="480" y2="360" />
              </g>

              <path
                d="M170 295 C165 215, 195 110, 295 82 C390 58, 458 118, 452 205 C446 270, 405 315, 315 322 C235 328, 175 318, 170 295 Z"
                fill="#111b30"
                stroke="#b8a8ff"
                strokeOpacity="0.4"
                strokeWidth="1.5"
              />

              <rect
                x="248"
                y="142"
                width="144"
                height="118"
                stroke="#b8a8ff"
                strokeDasharray="6 4"
                strokeWidth="1.5"
                fill="none"
              />

              {showMaskLayer ? (
                <path
                  d="M276 196 C278 172, 304 162, 336 168 C362 174, 372 198, 360 220 C346 244, 305 246, 286 226 C276 216, 275 206, 276 196 Z"
                  fill="#73e6f4"
                  fillOpacity="0.22"
                  stroke="#73e6f4"
                  strokeWidth="2"
                />
              ) : null}

              {showXaiOverlay ? (
                <circle cx="322" cy="200" r="78" fill="url(#xaiHeat)" />
              ) : null}
            </svg>
          </div>

          <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="xai-opacity-slider"
                  className="flex items-center justify-between font-mono-label text-xs uppercase tracking-wider text-ivory"
                >
                  <span>Heatmap opacity</span>
                  <span className="text-gold">{xaiOpacity}%</span>
                </label>
                <input
                  id="xai-opacity-slider"
                  type="range"
                  min={15}
                  max={100}
                  value={xaiOpacity}
                  onChange={(e) => setXaiOpacity(Number(e.target.value))}
                  disabled={!showXaiOverlay}
                  className="mt-2 w-full accent-[#73e6f4] disabled:opacity-40"
                />
              </div>

              <dl className="space-y-3 text-sm text-muted">
                <div><dt className="font-medium text-ivory">Detection box</dt><dd>Marks the region where the model found a wound.</dd></div>
                <div><dt className="font-medium text-ivory">Segmentation mask</dt><dd>Traces the outline of the wound within that region.</dd></div>
                <div><dt className="font-medium text-ivory">Attribution map</dt><dd>Shows which parts of the image contributed to the prediction.</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-lg border border-border bg-graphite p-5">
          <h2 className="text-xl font-semibold text-ivory">Bridging Local Inductive Bias &amp; Global Context</h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            Convolutional encoders capture fine tissue-margin texture, while Vision Transformer self-attention
            captures long-range spatial context around the wound. DFU-XAI investigates combining those features
            with subject-isolated dataset splits.
          </p>
        </section>
        <section className="rounded-lg border border-border bg-graphite p-5">
          <h2 className="text-xl font-semibold text-ivory">Spatial Attribution as a Clinical Audit Mechanism</h2>
          <p className="mt-3 text-sm leading-7 text-muted">
            DFU-XAI uses spatial attribution to inspect whether predictions align with ulcer tissue and whether
            a model instead relies on dressings, rulers, or skin markers. The current prototype supports Grad-CAM
            and patch occlusion for supervised review.
          </p>
        </section>
      </div>
      <section aria-labelledby="lab-progress" className="space-y-4">
        <h2 id="lab-progress" className="text-xl font-semibold text-ivory">Experimental Plan &amp; Ablation Studies</h2>
        {ABLATION_PLAN.map(({ id, variant, hypothesis, status, protocolNote }) => (
          <details key={id} className="rounded-lg border border-border bg-graphite p-4 open:border-gold/50">
            <summary className="cursor-pointer font-medium text-ivory">
              {variant} <span className="ml-2 font-mono-label text-xs text-gold">{status}</span>
            </summary>
            <p className="mt-3 text-sm leading-6 text-muted">{hypothesis}</p>
            <p className="mt-1 text-sm leading-6 text-muted">{protocolNote}</p>
          </details>
        ))}
      </section>
      <section aria-labelledby="research-interests" className="space-y-3 border-t border-border pt-6">
        <h2 id="research-interests" className="text-xl font-semibold text-ivory">Research focus</h2>
        <p className="max-w-2xl text-sm leading-7 text-muted sm:text-base">
          I evaluate models for reliability, interpretability, reproducibility, and how well they generalize.
          I’m interested in where errors occur and what those errors reveal about the model and the data.
        </p>
        <ul className="flex flex-wrap gap-2">
          {researchTopics.map((topic) => <li key={topic} className="rounded-md border border-border bg-graphite px-3 py-2 text-sm text-muted">{topic}</li>)}
        </ul>
      </section>
    </div>
  );
}
