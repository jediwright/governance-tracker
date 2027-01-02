// GENERATED FILE. Do not edit by hand.
// Built by method/build-prompt.mjs from method/card-2027Q1-JanMar-v2_2_1.md (sha256 prefix
// ffeab577) and method/baseline.json.
// To change it, change those files and run: node method/build-prompt.mjs

export const CARD = {
  "id": "card-2027Q1-JanMar-v2.2.1",
  "file": "card-2027Q1-JanMar-v2_2_1.md",
  "sha256_prefix": "ffeab577",
  "window": {
    "start": "2027-01-01",
    "end": "2027-03-31",
    "label": "Jan 1 – Mar 31, 2027",
    "quarter": "Q1"
  },
  "lines_used": [
    [
      17,
      18
    ],
    [
      22,
      24
    ],
    [
      50,
      590
    ],
    [
      596,
      598
    ],
    [
      634,
      642
    ]
  ]
} as const;

export const BASELINE = {
  "record": "Q4 record",
  "status": "Holding",
  "headline": "Holding",
  "confidence": "medium that the status is not Narrowing; low to medium on Holding rather than Opening, which rests on judgment",
  "period": "Oct 1 – Dec 31, 2026",
  "recall": "complete, with stated gaps",
  "as_stated": "Status: HOLDING. Window: October 1 to December 31, 2026. Recall designation: complete, with stated gaps. Confidence. Medium that the status is not Narrowing. Low to medium on Holding rather than Opening, which rests on judgment. The move to Holding is one step, and not a clean comparison.",
  "caveat": "Search complete, with stated gaps. Not yet read by anyone who did not work on it",
  "sources": [
    "governance_tracker_Q4_2026_verdict_2027-01-01.md"
  ],
  "clocks": {
    "embedding": {
      "position": "mid",
      "rate": "accelerating"
    },
    "erosion": {
      "position": "mid",
      "rate": "steady"
    },
    "interaction": "partially offsetting"
  },
  "domains": {
    "regulatory": {
      "status": "Advancing",
      "trend": "Improving"
    },
    "technical": {
      "status": "Opening on the card's tests; dependency not measured",
      "trend": "Improving on controls"
    },
    "capability": {
      "status": "Widening",
      "trend": "Declining"
    },
    "democratic": {
      "status": "Holding",
      "trend": "Stable"
    },
    "industry": {
      "status": "Away from accountability, on thin evidence",
      "trend": "Declining"
    }
  }
} as const;
