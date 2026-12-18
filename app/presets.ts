/* ------------------------------------------------------------------ */
/*  presets.ts — CropMyID document photo dataset                       */
/* ------------------------------------------------------------------ */

export type PresetCategory =
  | "india-exams"
  | "india-docs"
  | "global-visa"
  | "utility";

export type Faq = { q: string; a: string };

export type PhotoPreset = {
  id: string;
  slug: string;
  category: PresetCategory;
  name: string;
  title: string;
  description: string;

  /** Output pixel dimensions at 300 DPI. Hard invariant — never scaled. */
  widthPx: number;
  heightPx: number;
  aspect: number;

  /** Exact printed size in millimetres, used for PDF page geometry. */
  physicalWidthMm: number;
  physicalHeightMm: number;

  defaultMaxKb?: number;
  minKb?: number;
  isSignature?: boolean;
  requiresNameDate?: boolean;

  note: string;
  rules: string[];
  rejectionReasons: string[];
  faqs: Faq[];
};

export const CATEGORY_ORDER: PresetCategory[] = [
  "india-exams",
  "india-docs",
  "global-visa",
  "utility",
];

export const CATEGORY_LABELS: Record<PresetCategory, string> = {
  "india-exams": "India Govt Exams",
  "india-docs": "India ID Documents",
  "global-visa": "Global Passports & Visas",
  utility: "Resize & Convert Tools",
};

export const PRESETS: PhotoPreset[] = [
  /* ================================================================ */
  /*  INDIA GOVT EXAMS                                                 */
  /* ================================================================ */
  {
    id: "ssc-exam-photo",
    slug: "ssc-photo-resize-20kb-50kb",
    category: "india-exams",
    name: "SSC Exam Photo — CGL, CHSL, MTS, GD",
    title: "Free SSC Exam Photo Resizer (3.5x4.5cm, 20KB to 50KB)",
    description:
      "Resize and compress your photograph to the SSC CGL, CHSL, MTS and GD specification: 3.5cm x 4.5cm, JPEG, between 20KB and 50KB, with a plain light background.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "SSC official size: 3.5 x 4.5 cm, JPEG, 20 KB to 50 KB. The same photo is printed on the admit card, so the face must be clearly visible at thumbnail size.",
    rules: [
      "Dimensions must be exactly 3.5 cm wide by 4.5 cm high.",
      "File size must fall between 20 KB and 50 KB in JPEG format.",
      "Plain light or white background, both ears visible, no cap and no spectacles.",
      "Photograph must not be older than three months from the application date.",
    ],
    rejectionReasons: [
      "File size lands at 51 KB or 19 KB — SSC rejects on the byte count far more often than on the photo itself, and the portal does not warn you until final submission.",
      "Ears are covered by hair or the crop cuts the chin, because the candidate cropped to the face instead of leaving headroom above the crown.",
      "A dark or patterned background, which makes the face unreadable on the small admit-card print.",
    ],
    faqs: [
      {
        q: "Does SSC require the photograph to be recent?",
        a: "Yes. SSC asks for a photograph taken within three months of the application date, and the same image is reproduced on the admit card, so a visibly older photo can be questioned at the exam centre.",
      },
      {
        q: "Can I reuse my SSC photo for RRB or TNPSC?",
        a: "The dimensions match at 3.5 x 4.5 cm, but the KB window does not always. SSC wants 20 to 50 KB while some RRB CENs cap at 40 KB, so re-export at the target size rather than uploading the same file.",
      },
      {
        q: "Is the signature uploaded on the same page?",
        a: "No. SSC takes a separate signature at 4.0 x 2.0 cm between 10 and 20 KB, which is why CropMyID ships a dedicated signature tool instead of forcing both into one upload.",
      },
    ],
  },

  {
    id: "rrb-exam-photo",
    slug: "rrb-railway-photo-resize",
    category: "india-exams",
    name: "RRB Railway Exam Photo — NTPC, Group D, ALP",
    title: "Free RRB Railway Exam Photo Resizer (NTPC, Group D, ALP)",
    description:
      "Crop and compress your photograph to the RRB NTPC, Group D, ALP and Technician specification at 35mm x 45mm, JPEG, inside the KB window printed in your CEN.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "RRB standard: 35 x 45 mm JPEG. Newer CENs specify 15 KB to 40 KB rather than 20 KB to 50 KB — open your CEN PDF and set the target size accordingly.",
    rules: [
      "Standard 35 mm x 45 mm colour photograph on plain white background.",
      "Face clearly visible, no dark glasses, no cap or head covering unless religious.",
      "JPEG only, inside the KB window named in your specific CEN notification.",
    ],
    rejectionReasons: [
      "Using the 50 KB guidance from an older CEN when the current notification caps at 40 KB, which the upload form rejects without explaining why.",
      "Photo taken against a coloured wall or a bedsheet, producing a cast that the RRB photo-matching step at document verification flags.",
      "Two different photographs used across the CBT and the document verification, which is treated as an identity discrepancy.",
    ],
    faqs: [
      {
        q: "Which KB limit applies to my RRB CEN?",
        a: "It changes between CENs. Recent railway notifications have moved to 15 to 40 KB, while older ones say 20 to 50 KB, so the only reliable source is the instruction page of the CEN you are applying under.",
      },
      {
        q: "Does RRB accept a photo taken on a phone?",
        a: "Yes, provided the background is plain, the lighting is even and the image is sharp at 35 x 45 mm. Phone photos fail when the depth-of-field blur leaves one eye slightly soft or the background has visible texture.",
      },
      {
        q: "What happens if my RRB photo is rejected?",
        a: "Most RRB application windows include a correction period, but the fee is not refunded and a missed correction means exclusion from the exam. Fix the file before the window closes rather than after.",
      },
    ],
  },

  {
    id: "tnpsc-exam-photo",
    slug: "tnpsc-photo-resize-20kb-50kb",
    category: "india-exams",
    name: "TNPSC Exam Photo — Group 1, 2, 2A, 4",
    title: "Free TNPSC Exam Photo Resizer (Group 1, 2, 4 — Under 50KB)",
    description:
      "Make a compliant 3.5cm x 4.5cm photograph between 20KB and 50KB for the TNPSC One Time Registration and Group 1, 2, 2A and 4 applications.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "TNPSC OTR standard: 3.5 x 4.5 cm, JPEG, 20 KB to 50 KB. The OTR photo is reused for every future TNPSC application, so treat it as a permanent record.",
    rules: [
      "Size 3.5 cm x 4.5 cm against a plain white or light background.",
      "File size between 20 KB and 50 KB in JPG or JPEG format.",
      "Recent, front-facing, no shadow across the face or behind the head.",
    ],
    rejectionReasons: [
      "Uploading a photo that does not match the candidate at the certificate verification stage, because the OTR record was created years earlier with a dated image.",
      "Signature uploaded in the photo field, which OTR accepts silently and only surfaces when the application is scrutinised.",
      "Background shadow behind the shoulder, which reads as a second person in the automated crop check.",
    ],
    faqs: [
      {
        q: "Is the TNPSC OTR photo permanent?",
        a: "Effectively yes. The One Time Registration record carries the same photograph into every subsequent TNPSC application, so upload an image you are willing to live with for several years.",
      },
      {
        q: "Can I edit my photo after creating the OTR profile?",
        a: "Limited corrections are allowed during the OTR edit window, after which the field locks. If you are mid-application, correcting before submission is far cheaper than a representation later.",
      },
      {
        q: "Does TNPSC need a separate signature file?",
        a: "Yes, uploaded separately at 10 to 20 KB. TNPSC is strict about the signature being on plain white paper in black or blue ink, with no ruled lines showing through.",
      },
    ],
  },

  {
    id: "upsc-exam-photo",
    slug: "upsc-photo-resize",
    category: "india-exams",
    name: "UPSC Exam Photo — CSE, NDA, CDS",
    title: "Free UPSC Exam Photo Resizer (500x500 px, Under 300KB)",
    description:
      "Resize your photograph to the UPSC OTR square format between 350x350 and 1000x1000 pixels, JPEG, with the face filling roughly three quarters of the frame.",
    widthPx: 500,
    heightPx: 500,
    aspect: 1,
    physicalWidthMm: 42.3,
    physicalHeightMm: 42.3,
    defaultMaxKb: 300,
    minKb: 20,
    note: "UPSC OTR accepts a square image from 350x350 to 1000x1000 px, 20 KB to 300 KB. This preset uses 500x500 px, which is comfortably inside the range and small enough to upload on mobile data.",
    rules: [
      "Square dimensions between 350x350 px and 1000x1000 px.",
      "File size between 20 KB and 300 KB in JPG format.",
      "Face should occupy roughly three quarters of the frame on a plain background.",
    ],
    rejectionReasons: [
      "A non-square image, because UPSC's OTR uploader crops to square and takes the centre of whatever you give it rather than the face.",
      "Face too small in frame — a full-length or half-body photo passes the file check and fails the human review at the interview stage.",
      "Heavy beauty filtering or a re-photographed print, which leaves moire patterns that survive the compression.",
    ],
    faqs: [
      {
        q: "Why is the UPSC photo square when other exams use 3.5 x 4.5 cm?",
        a: "UPSC's OTR system stores a square avatar for the e-Summon letter and the interview board sheet, so it specifies a pixel range rather than a physical print size.",
      },
      {
        q: "Can I upload a 1000x1000 pixel photo to UPSC?",
        a: "Yes, the upper bound is 1000x1000. Larger files simply make the page slower on mobile data, and anything above 300 KB is rejected before it reaches the preview.",
      },
      {
        q: "Does UPSC accept a photo with a coloured background?",
        a: "The instruction is a plain background. A light wall works, a busy room does not, and a strong colour cast is a common reason for a photo to be questioned at the personality test.",
      },
    ],
  },

  {
    id: "neet-ug-photo",
    slug: "neet-photo-resize",
    category: "india-exams",
    name: "NEET UG Photo — NTA Passport Size",
    title: "Free NEET UG Photo Resizer (10KB to 200KB, 3.5x4.5cm)",
    description:
      "Crop and compress your NEET UG application photograph to 3.5cm x 4.5cm with the candidate name and date printed at the bottom, plus the matching 4x6 inch postcard copy.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 10,
    requiresNameDate: true,
    note: "NTA NEET format: 3.5 x 4.5 cm JPEG, 10 KB to 200 KB, plain white background, 80% face coverage. NEET also requires a separate 4x6 inch postcard photograph for the exam centre.",
    rules: [
      "80% face coverage with both ears clearly visible against a white background.",
      "File size between 10 KB and 200 KB in JPG or JPEG format.",
      "Candidate name and the date the photo was taken printed below the image.",
      "No mask, cap or tinted glasses; the postcard copy must match the uploaded photo.",
    ],
    rejectionReasons: [
      "Missing name and date strip, which NEET requires but the upload form does not enforce at the point of upload.",
      "Ears hidden by hair or a dupatta, a rule NTA states explicitly and enforces at the centre rather than online.",
      "The postcard-size photo carried to the exam hall is a different image from the uploaded one, which is treated as impersonation risk.",
    ],
    faqs: [
      {
        q: "Does NEET really need my name printed on the photograph?",
        a: "Yes. NTA asks for the candidate name and the date of the photograph at the bottom of the image, which is why this preset turns the caption strip on by default.",
      },
      {
        q: "What is the postcard photograph for NEET?",
        a: "A separate 4x6 inch print that the candidate carries to the exam centre for the attendance sheet. It must be the same photograph as the uploaded file, just printed larger.",
      },
      {
        q: "Is 80% face coverage a hard rule?",
        a: "It is stated as a requirement rather than a measured check, but a photo where the head is small in the frame is routinely flagged at the centre. Fill the frame with the head and shoulders.",
      },
    ],
  },

  {
    id: "jee-main-photo",
    slug: "jee-main-photo-resize",
    category: "india-exams",
    name: "JEE Main Photo — NTA Session 1 & 2",
    title: "Free JEE Main Photo Resizer (10KB to 200KB with Name & Date)",
    description:
      "Prepare the NTA JEE Main photograph at 3.5cm x 4.5cm between 10KB and 200KB, with the candidate name and capture date printed at the bottom as the form requires.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 10,
    requiresNameDate: true,
    note: "NTA JEE Main format: 3.5 x 4.5 cm JPEG, 10 KB to 200 KB, white background. The name and date strip must be visible but must not cover the face or the shoulders.",
    rules: [
      "3.5 cm x 4.5 cm with the face occupying about 80% of the frame.",
      "File size between 10 KB and 200 KB in JPG format.",
      "Candidate name and photograph date printed below the image, not across it.",
      "Plain white background, ears visible, no spectacles with tinted lenses.",
    ],
    rejectionReasons: [
      "Caption strip placed over the chest or the chin instead of below the image, which eats into the required face coverage.",
      "Reusing a school ID photo with a visible uniform badge or lanyard, which the NTA instructions disallow.",
      "Photograph from a previous session reused for the second attempt, where the date strip now contradicts the application date.",
    ],
    faqs: [
      {
        q: "Can I reuse my JEE Main photo for the second session?",
        a: "NTA permits reuse, but the printed date on the photograph should still make sense. If the gap is long, re-shoot and re-export rather than carrying a date that no longer matches.",
      },
      {
        q: "Where exactly should the name and date go?",
        a: "Below the photograph, in the strip at the bottom of the image. Printing it across the chest reduces the visible face area and is the single most common reason a JEE photo is questioned.",
      },
      {
        q: "What size is the JEE Main signature?",
        a: "10 to 20 KB, uploaded separately. It should be a running-hand signature on white paper, not block capitals and not a digital signature font.",
      },
    ],
  },

  {
    id: "cuet-ug-photo",
    slug: "cuet-ug-photo-resize",
    category: "india-exams",
    name: "CUET UG Photo — NTA Common Entrance",
    title: "Free CUET UG Photo Resizer (10KB to 200KB Passport Size)",
    description:
      "Generate the NTA CUET UG photograph at passport dimensions, 3.5cm x 4.5cm, between 10KB and 200KB, ready for the multi-university common entrance application.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 10,
    requiresNameDate: true,
    note: "NTA CUET UG format: 3.5 x 4.5 cm JPEG, 10 KB to 200 KB. The same registration photo is forwarded to every university you select, so it appears on multiple admit cards.",
    rules: [
      "Passport-style 3.5 cm x 4.5 cm with white background and even lighting.",
      "File size between 10 KB and 200 KB in JPEG format.",
      "Name and date strip at the bottom if your specific university bulletin requires it.",
      "No group photos, no cropped screenshots, no watermarks.",
    ],
    rejectionReasons: [
      "A screenshot of an existing photo rather than the original file, which leaves compression artefacts that become obvious at admit-card print size.",
      "Photo taken in a dim room and brightened afterwards, producing a grey background that fails the plain-white requirement.",
      "The same registration photo used across universities that all print it, so a low-resolution image is replicated dozens of times before anyone notices.",
    ],
    faqs: [
      {
        q: "Does CUET UG use the same photo as NEET or JEE?",
        a: "The NTA format is identical, so a correctly exported file will work for all three. Keep the original high-resolution source so you can re-export at each portal's KB limit instead of re-using a compressed copy.",
      },
      {
        q: "How many universities see my CUET photo?",
        a: "Every university you select during counselling receives the registration record, including the photograph. Treat it as a public-facing image rather than a private upload.",
      },
      {
        q: "Can I change my CUET photograph after submission?",
        a: "Only inside the official correction window, if one is offered for that year. Outside it, the photograph on record is the one printed on the admit card.",
      },
    ],
  },

  {
    id: "ibps-po-photo",
    slug: "ibps-po-photo-resize",
    category: "india-exams",
    name: "IBPS PO & Clerk Photo — 200x230 px",
    title: "Free IBPS PO & Clerk Photo Resizer (200x230 px, 20KB to 50KB)",
    description:
      "Resize your photograph to the exact IBPS pixel specification of 200 x 230 pixels between 20KB and 50KB, the format used by PO, Clerk, SO and RRB officer applications.",
    widthPx: 200,
    heightPx: 230,
    aspect: 200 / 230,
    physicalWidthMm: 16.9,
    physicalHeightMm: 19.5,
    defaultMaxKb: 50,
    minKb: 20,
    note: "IBPS specifies pixels, not millimetres: 200 x 230 px, 20 KB to 50 KB, JPEG. The signature is 140 x 60 px at 10 KB to 20 KB and the left thumb impression is 240 x 240 px at 20 KB to 50 KB.",
    rules: [
      "Exactly 200 pixels wide by 230 pixels high.",
      "File size between 20 KB and 50 KB in JPG format.",
      "Signature and thumb impression uploaded as separate files, not combined.",
      "Photograph taken against a plain background with the full face visible.",
    ],
    rejectionReasons: [
      "Uploading a 3.5 x 4.5 cm photo because every other exam uses it — IBPS checks the pixel count, not the physical size, and rejects the file instantly.",
      "Signature and photograph swapped in the upload fields, which is accepted by the form and caught only at the preliminary screening.",
      "Thumb impression scanned in colour at high resolution, producing a file far above 50 KB after the portal re-encodes it.",
    ],
    faqs: [
      {
        q: "Why does IBPS use pixels instead of centimetres?",
        a: "The IBPS system is built to print a fixed layout on the call letter, so it locks the pixel grid rather than a physical size. A correctly sized IBPS photo is tiny on screen and should look slightly soft when printed larger.",
      },
      {
        q: "What are the signature and thumb impression sizes for IBPS?",
        a: "Signature is 140 x 60 pixels at 10 to 20 KB, and the left thumb impression is 240 x 240 pixels at 20 to 50 KB. All three are separate uploads, and each has its own rejection reason.",
      },
      {
        q: "Does IBPS accept a photo with glasses?",
        a: "Spectacles are allowed if there is no glare over the eyes, but tinted or dark lenses are not. The safest option remains a photo without spectacles, since glare is the most common individual cause of rejection.",
      },
    ],
  },

  {
    id: "sbi-po-photo",
    slug: "sbi-po-photo-resize",
    category: "india-exams",
    name: "SBI PO & Clerk Photo — 200x230 px",
    title: "Free SBI PO & Clerk Photo Resizer (200x230 px, 20KB to 50KB)",
    description:
      "Create the SBI PO, Clerk and SO application photograph at 200 x 230 pixels between 20KB and 50KB, alongside the handwritten declaration and left thumb impression SBI requires.",
    widthPx: 200,
    heightPx: 230,
    aspect: 200 / 230,
    physicalWidthMm: 16.9,
    physicalHeightMm: 19.5,
    defaultMaxKb: 50,
    minKb: 20,
    note: "SBI format: photograph 200 x 230 px at 20 KB to 50 KB, signature 140 x 60 px at 10 KB to 20 KB, left thumb impression 240 x 240 px at 20 KB to 50 KB, plus a handwritten declaration.",
    rules: [
      "Photograph exactly 200 x 230 pixels, 20 KB to 50 KB, JPEG.",
      "Left thumb impression captured clearly on white paper, not smudged.",
      "Handwritten declaration in the candidate's own handwriting, in English, on white paper.",
      "All four uploads must be legible at 100% zoom before submission.",
    ],
    rejectionReasons: [
      "Handwritten declaration written in block capitals or typed, which SBI rejects as not being in the candidate's own hand.",
      "Thumb impression too faint or too inked, so the ridges are unusable for the biometric check at the interview.",
      "Photograph with a shadow on one side of the face, which passes the file check and fails the identity match on the call letter.",
    ],
    faqs: [
      {
        q: "What is the SBI handwritten declaration?",
        a: "A short paragraph the candidate writes by hand on plain white paper, photographed and uploaded. It must be in English, in running handwriting, and must not be typed or printed.",
      },
      {
        q: "Does SBI need a left thumb impression?",
        a: "Yes, at 240 x 240 pixels between 20 and 50 KB. It is checked against the impression taken at the interview, so a smudged scan becomes a problem months later.",
      },
      {
        q: "Can I use the same photo for IBPS and SBI?",
        a: "The pixel dimensions are identical, so the same file usually works for both. Keep the uncompressed original so each portal gets a fresh export at its own KB limit.",
      },
    ],
  },

  {
    id: "ctet-photo",
    slug: "ctet-photo-resize",
    category: "india-exams",
    name: "CTET Photo — Paper 1 & Paper 2",
    title: "Free CTET Photo Resizer (10KB to 100KB Passport Size)",
    description:
      "Prepare the CTET Paper 1 and Paper 2 application photograph at passport size between 10KB and 100KB, with a plain background and unobstructed face.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 100,
    minKb: 10,
    note: "CTET format: passport-size photograph, JPEG, 10 KB to 100 KB. The upper limit is tighter than NEET and JEE despite the identical dimensions, so re-export rather than reusing a 200 KB file.",
    rules: [
      "Passport-size 3.5 x 4.5 cm against a plain light background.",
      "File size between 10 KB and 100 KB in JPG format.",
      "Signature uploaded separately at 10 KB to 20 KB.",
      "Photograph must match the candidate's appearance on the exam day.",
    ],
    rejectionReasons: [
      "Reusing the 200 KB NEET or JEE export, which exceeds the CTET ceiling and is rejected before the preview renders.",
      "Photo taken with a phone in portrait mode and cropped by the portal, cutting the top of the head.",
      "Signature in a stylised font rather than the candidate's own hand, which is queried at the verification desk.",
    ],
    faqs: [
      {
        q: "What is the CTET photo size limit?",
        a: "Between 10 KB and 100 KB. It is stricter than the other NTA exams despite using the same 3.5 x 4.5 cm dimensions, so a file prepared for NEET will need re-exporting.",
      },
      {
        q: "Does CTET need a signature upload?",
        a: "Yes, separately at 10 to 20 KB. CTET also compares the signature on the admit card with the one signed at the centre, so sign consistently.",
      },
      {
        q: "Can I apply for both papers with one photo?",
        a: "Yes, one photograph covers both Paper 1 and Paper 2. The upload is tied to the candidate record, not to the paper selection.",
      },
    ],
  },

  {
    id: "uppsc-photo",
    slug: "uppsc-photo-resize",
    category: "india-exams",
    name: "UPPSC PCS Photo — Uttar Pradesh PSC",
    title: "Free UPPSC PCS Photo Resizer (3.5x4.5cm, 20KB to 50KB)",
    description:
      "Create the UPPSC PCS preliminary and mains application photograph at 3.5cm x 4.5cm between 20KB and 50KB, with a running-hand signature uploaded separately.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "UPPSC format: 3.5 x 4.5 cm photograph and a signature in running hand, both between 20 KB and 50 KB. UPPSC explicitly asks for the signature in running handwriting, not block letters.",
    rules: [
      "Photograph 3.5 cm x 4.5 cm with plain background and full face.",
      "Both photograph and signature between 20 KB and 50 KB.",
      "Signature must be in running hand, signed in black or blue ink on white paper.",
    ],
    rejectionReasons: [
      "Signature in block capitals, which UPPSC names explicitly as unacceptable in its instructions.",
      "Photograph with a visible border or white frame left by the cropping tool, which changes the effective face size.",
      "Photo from a previous UPPSC attempt reused after a gap of several years, which no longer matches the candidate at the interview.",
    ],
    faqs: [
      {
        q: "Why does UPPSC insist on a running-hand signature?",
        a: "The signature is compared with the one written in the answer booklet and at verification, so a printed or block-letter signature breaks the chain of identity.",
      },
      {
        q: "Is the UPPSC photo size the same as UPSSSC?",
        a: "The dimensions are the same at 3.5 x 4.5 cm, but the KB limits differ between commissions. Always re-export to the limit printed in the specific advertisement.",
      },
      {
        q: "Can the UPPSC photo be in a coloured background?",
        a: "A plain light background is expected. Pale blue or grey usually passes, patterns and outdoor scenes do not.",
      },
    ],
  },

  {
    id: "bpsc-photo",
    slug: "bpsc-photo-resize",
    category: "india-exams",
    name: "BPSC Photo — Bihar Public Service Commission",
    title: "Free BPSC Photo Resizer (3.5x4.5cm, 20KB to 50KB)",
    description:
      "Resize and compress your BPSC 70th, 71st and combined competitive examination photograph to 3.5cm x 4.5cm between 20KB and 50KB.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "BPSC format: 3.5 x 4.5 cm JPEG, 20 KB to 50 KB. BPSC also asks for the photograph to be signed across the bottom margin on the printed copy taken to the exam centre.",
    rules: [
      "Photograph 3.5 cm x 4.5 cm, JPEG, 20 KB to 50 KB.",
      "Signature 3.5 cm x 1.5 cm, uploaded separately.",
      "Plain white background with the face centred and both ears visible.",
    ],
    rejectionReasons: [
      "Signature uploaded at the photograph dimensions, which BPSC accepts and later flags during scrutiny.",
      "Photo with the candidate wearing a cap or a scarf covering the forehead, both explicitly disallowed.",
      "Uploading a lower-resolution copy after re-editing, which pushes the file under 20 KB and fails the minimum size rule.",
    ],
    faqs: [
      {
        q: "Does BPSC have a minimum file size?",
        a: "Yes, 20 KB. Candidates who keep compressing to get under the maximum often cross the minimum and are rejected from the other direction, which is why the range matters as much as the cap.",
      },
      {
        q: "What signature size does BPSC want?",
        a: "Roughly 3.5 cm x 1.5 cm, uploaded separately from the photograph. The signature should be signed in running hand on plain paper without ruled lines.",
      },
      {
        q: "Do I need to sign the printed BPSC photo?",
        a: "Yes. BPSC asks candidates to sign across the printed photograph carried to the centre, so keep a spare print with a clear lower margin.",
      },
    ],
  },

  {
    id: "state-police-photo",
    slug: "state-police-constable-photo-resize",
    category: "india-exams",
    name: "State Police Constable Photo — Common Format",
    title: "Free State Police Constable Photo Resizer (3.5x4.5cm, 20KB to 50KB)",
    description:
      "Create a compliant photograph for state police constable and sub-inspector recruitment boards at 3.5cm x 4.5cm between 20KB and 50KB.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "Most state police boards follow the 3.5 x 4.5 cm, 20 KB to 50 KB convention, but physical standards boards often require an additional full-length photograph for the measurement round.",
    rules: [
      "Photograph 3.5 cm x 4.5 cm with plain background and neutral expression.",
      "JPEG between 20 KB and 50 KB unless your board states otherwise.",
      "No uniform, no badge, no cap — the photograph is taken before recruitment.",
      "Full-length photograph prepared separately for the physical measurement round.",
    ],
    rejectionReasons: [
      "Wearing a uniform or a resemblance to one in the photograph, which several boards disallow outright.",
      "A full-length photo uploaded in the passport field, leaving the face too small to match at the physical round.",
      "Beard or hairstyle changed drastically between the application photo and the physical test, treated as an identity question.",
    ],
    faqs: [
      {
        q: "Do police recruitment boards need a full-length photo?",
        a: "Many do, but as a separate upload used at the physical measurement and efficiency test. The passport photo in the application form stays at 3.5 x 4.5 cm.",
      },
      {
        q: "Can I wear a cap or turban in the photo?",
        a: "Religious head coverings are generally permitted where the face is fully visible, but uniform caps and fashion headwear are not. Check the specific board's instruction sheet.",
      },
      {
        q: "What happens if my appearance changes before the physical test?",
        a: "Boards expect the face to remain recognisable. A trimmed beard is fine; a major change in hair length or facial hair between application and measurement is the kind of thing that triggers a second identity check.",
      },
    ],
  },

  {
    id: "exam-signature",
    slug: "signature-resize-10kb-20kb",
    category: "india-exams",
    name: "Exam Signature Resizer — SSC, RRB, IBPS, PAN",
    title: "Free Exam Signature Resizer (10KB to 20KB — SSC, RRB, PAN, TNPSC)",
    description:
      "Crop and compress your scanned signature on plain white paper to 10KB to 20KB JPEG for SSC, RRB, IBPS, TNPSC, UPPSC and PAN card applications.",
    widthPx: 400,
    heightPx: 200,
    aspect: 2,
    physicalWidthMm: 40,
    physicalHeightMm: 20,
    defaultMaxKb: 20,
    minKb: 10,
    isSignature: true,
    note: "Standard 4 x 2 cm signature box at a 2:1 ratio, compressed to 10 KB to 20 KB. IBPS uses a different pixel grid of 140 x 60 px, so check the portal before exporting.",
    rules: [
      "Sign with a black or blue ink pen on plain white unruled paper.",
      "Crop tightly around the signature with even white margins on all four sides.",
      "Export as JPEG between 10 KB and 20 KB for most Indian recruitment portals.",
    ],
    rejectionReasons: [
      "Signature photographed under a warm indoor light, which leaves a yellow cast that survives into the final JPEG.",
      "Ruled lines or notebook margins visible inside the crop, which most portals treat as an invalid signature.",
      "Cropped so tightly that the first or last stroke is cut, which is the single most common signature rejection.",
    ],
    faqs: [
      {
        q: "Should the signature be in black or blue ink?",
        a: "Most Indian recruitment boards accept both. Black scans with more contrast on a phone camera and compresses slightly smaller, which helps when the cap is 10 or 20 KB.",
      },
      {
        q: "Why is my signature file always over 20 KB?",
        a: "A phone photo of paper is mostly grey noise, which JPEG cannot compress well. Pushing the paper to pure white before exporting removes that noise and typically drops the file by half without touching the ink.",
      },
      {
        q: "Can I type my name in a script font instead of signing?",
        a: "No. Every board that requests a signature compares it with what you write on the attendance sheet and the answer booklet. A font-based signature fails that comparison.",
      },
    ],
  },

  {
    id: "thumb-impression",
    slug: "thumb-impression-resize",
    category: "india-exams",
    name: "Left Thumb Impression — IBPS, SBI, Bank Exams",
    title: "Free Left Thumb Impression Resizer (240x240 px, 20KB to 50KB)",
    description:
      "Crop and compress a scanned left thumb impression to 240 x 240 pixels between 20KB and 50KB for IBPS, SBI and other bank recruitment portals.",
    widthPx: 240,
    heightPx: 240,
    aspect: 1,
    physicalWidthMm: 20.3,
    physicalHeightMm: 20.3,
    defaultMaxKb: 50,
    minKb: 20,
    note: "Bank recruitment standard: 240 x 240 px square, 20 KB to 50 KB. The impression is checked against the one taken at the interview, so ridge clarity matters more than the file size.",
    rules: [
      "Left thumb only, pressed firmly on plain white paper with even ink.",
      "240 x 240 px square, JPEG, between 20 KB and 50 KB.",
      "No smudging, no double impression, no visible paper texture.",
    ],
    rejectionReasons: [
      "Impression taken with too much ink, filling the ridges and destroying the pattern the interviewer compares against.",
      "Right thumb used by mistake, which only surfaces at the interview stage when the second impression is taken.",
      "Impression re-photographed with a shadow across half the print, leaving one side too dark to read.",
    ],
    faqs: [
      {
        q: "Why must it be the left thumb?",
        a: "The bank record is keyed to the left thumb so that the interview-stage impression matches. A right thumb impression is accepted by the upload form and rejected in person.",
      },
      {
        q: "How do I get a clear thumb impression at home?",
        a: "Use a stamp pad rather than a pen, press once without rolling, and photograph it flat rather than holding the paper at an angle. A single firm press beats a darker, smudged one.",
      },
      {
        q: "Can I scan the thumb impression after signing the form?",
        a: "Scan the impression on its own sheet. Impressions that overlap printed text or form fields are rejected because the surrounding area cannot be verified.",
      },
    ],
  },

  /* ================================================================ */
  /*  INDIA ID DOCUMENTS                                               */
  /* ================================================================ */
  {
    id: "indian-pan-card",
    slug: "pan-card-photo-size",
    category: "india-docs",
    name: "PAN Card Photo — NSDL & UTIITSL",
    title: "Free PAN Card Photo Maker (25x35mm, 20KB to 50KB)",
    description:
      "Resize and crop your photograph to the exact 2.5cm x 3.5cm PAN card dimension used by NSDL and UTIITSL, between 20KB and 50KB, with a signature file alongside it.",
    widthPx: 295,
    heightPx: 413,
    aspect: 295 / 413,
    physicalWidthMm: 25,
    physicalHeightMm: 35,
    defaultMaxKb: 50,
    minKb: 20,
    note: "PAN application format: 2.5 x 3.5 cm at 300 DPI, JPEG, 20 KB to 50 KB. The signature is uploaded separately at 4.5 x 2 cm and no more than 20 KB.",
    rules: [
      "Photograph exactly 2.5 cm x 3.5 cm against a plain white background.",
      "File size between 20 KB and 50 KB in JPEG format.",
      "Signature on white paper at 4.5 x 2 cm, under 20 KB, in black ink.",
      "No shadows on the face or background, no sunglasses, no hats.",
    ],
    rejectionReasons: [
      "Signature signed in a space wider than the 4.5 x 2 cm box, so it is cropped mid-stroke by the NSDL uploader.",
      "Photo with a slightly off-white background picked up from a cream wall, which the PAN card print renders as grey.",
      "Aadhaar name and PAN application name differing in spelling, which rejects the application regardless of photo quality.",
    ],
    faqs: [
      {
        q: "Is the PAN photo different from a passport photo?",
        a: "Yes, it is smaller at 2.5 x 3.5 cm and squarer in proportion, because it sits in a fixed box on the card rather than on a document page.",
      },
      {
        q: "Does NSDL and UTIITSL use the same photo size?",
        a: "Both use 2.5 x 3.5 cm and the same 20 to 50 KB window, so a single correctly exported file works for either portal.",
      },
      {
        q: "Why was my PAN application rejected for the signature?",
        a: "Almost always because the signature touched the edge of the crop box or was signed in a space larger than 4.5 x 2 cm. Sign small, on unruled white paper, and leave a clear margin.",
      },
    ],
  },

  {
    id: "india-passport",
    slug: "india-passport-photo",
    category: "india-docs",
    name: "Indian Passport & e-Visa Photo — 2x2 in",
    title: "Free Indian Passport & e-Visa Photo Maker (51x51mm Square)",
    description:
      "Create a compliant 2x2 inch (51x51mm) square photograph for the Indian passport application and e-Visa portal, with a plain white background and full face.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 200,
    minKb: 10,
    note: "Indian e-Visa and Passport Seva format: 51 x 51 mm (2 x 2 inch) square, JPEG, plain white background, no borders. The e-Visa portal also requires a separate signature image.",
    rules: [
      "Square 51 x 51 mm (600 x 600 px at 300 DPI).",
      "Plain white background without borders or frames.",
      "Full face, front view, eyes open, neutral expression, both ears visible.",
      "No spectacles, no uniform, no head covering except for religious reasons.",
    ],
    rejectionReasons: [
      "A 35 x 45 mm photo uploaded because it is the more familiar Indian size — the e-Visa portal requires square and will not accept the aspect ratio.",
      "Red-eye or flash reflection on the forehead from an on-camera flash, which the automated check flags as an obstruction.",
      "Background not pure white but a photographed white wall, which reads as light grey under the portal's threshold.",
    ],
    faqs: [
      {
        q: "Is the Indian passport photo square or rectangular?",
        a: "Square. Both Passport Seva and the e-Visa portal use 51 x 51 mm, unlike the 35 x 45 mm used by most Indian government exams.",
      },
      {
        q: "Can I use the same photo for the Indian passport and a US visa?",
        a: "The dimensions match at 2 x 2 inch, but the background and expression rules differ slightly. A clean white-background square photo usually satisfies both.",
      },
      {
        q: "Does the e-Visa need a signature image?",
        a: "Yes, a separate signature upload at 10 to 20 KB on plain white paper is required alongside the photograph for most e-Visa categories.",
      },
    ],
  },

  {
    id: "indian-oci",
    slug: "indian-oci-photo-maker",
    category: "india-docs",
    name: "OCI Card Photo & Signature — 51x51mm",
    title: "Free Indian OCI Card Photo Maker (51x51mm Square)",
    description:
      "Create the 51x51mm square photograph and matching signature image required for the Overseas Citizen of India card application, both at embassy-specified dimensions.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 200,
    minKb: 10,
    note: "OCI format: photograph 51 x 51 mm square and signature 51 x 51 mm, both JPEG. The signature box is square rather than the 2:1 strip used by Indian exams, so a separate export is required.",
    rules: [
      "Photograph 51 x 51 mm square with plain light or white background.",
      "Face must cover 70 to 80 percent of the image height.",
      "Signature in a 51 x 51 mm square box, in black ink, on plain white paper.",
      "No borders, no handwritten annotations, no staples or scan marks.",
    ],
    rejectionReasons: [
      "A 2:1 signature strip uploaded into the square OCI signature box, which stretches the signature and is rejected at the consulate.",
      "Photo where the head fills the entire frame with no shoulder visible, breaching the 70 to 80 percent guidance in the other direction.",
      "Scanning both photo and signature onto a single sheet and cropping from it, which leaves a grey tint the consulate reads as a non-white background.",
    ],
    faqs: [
      {
        q: "Why is the OCI signature square?",
        a: "The OCI form prints the signature in a square box beside the photograph, unlike Indian exam forms which use a wide strip. Re-sign on a square area rather than stretching an existing file.",
      },
      {
        q: "Can I submit the OCI application with a digital signature?",
        a: "No. The signature must be handwritten on white paper and scanned or photographed cleanly. A drawn-on-screen signature is rejected at the document verification stage.",
      },
      {
        q: "Does OCI require the photo to be recent?",
        a: "It should reflect your current appearance, and for minors it must be updated as they grow. The consulate compares the OCI photo with the foreign passport photo during processing.",
      },
    ],
  },

  {
    id: "driving-licence",
    slug: "driving-licence-photo-resize",
    category: "india-docs",
    name: "Driving Licence Photo — Parivahan Sarathi",
    title: "Free Driving Licence Photo Resizer (Parivahan Sarathi, Under 20KB)",
    description:
      "Prepare the photograph and signature for the Parivahan Sarathi learner licence and driving licence application, each capped at 20KB by the portal.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 20,
    minKb: 5,
    note: "Sarathi format: photograph and signature each under 20 KB, JPEG. The cap is unusually tight, so expect the compression to be visible on a large screen — that is normal and accepted.",
    rules: [
      "Photograph 3.5 cm x 4.5 cm, JPEG, no larger than 20 KB.",
      "Signature in a separate file, also no larger than 20 KB.",
      "Plain background, front-facing, no cap or dark glasses.",
    ],
    rejectionReasons: [
      "A file that looks fine on the phone but falls under 20 KB only after double compression, leaving visible blockiness at the face.",
      "Signature uploaded in the photograph field, which Sarathi accepts and later blocks at the RTO counter.",
      "Photo taken years earlier and presented at the RTO after a significant change in appearance.",
    ],
    faqs: [
      {
        q: "Why is the Sarathi limit only 20 KB?",
        a: "The portal was designed for low-bandwidth connections and still enforces the original cap. A 20 KB photo looks soft on a monitor but is perfectly legible on the printed card.",
      },
      {
        q: "Does Sarathi require a signature upload?",
        a: "Yes, as a separate file under 20 KB. The signature also appears on the printed licence, so sign in the same style you would use at the RTO.",
      },
      {
        q: "Can I use this photo for an address change or renewal?",
        a: "Yes, the same 3.5 x 4.5 cm photo under 20 KB applies to renewals, duplicate licences and address updates on Sarathi.",
      },
    ],
  },

  {
    id: "aadhaar-photo",
    slug: "aadhaar-photo-resize",
    category: "india-docs",
    name: "Aadhaar Update Photo — 3.5x4.5cm",
    title: "Free Aadhaar Photo Resizer (3.5x4.5cm, Under 50KB)",
    description:
      "Prepare a passport-size photograph for Aadhaar enrolment update forms and self-service portals at 3.5cm x 4.5cm, compressed under 50KB.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 10,
    note: "Aadhaar update format: 3.5 x 4.5 cm JPEG under 50 KB. The biometric photo at an enrolment centre is captured live, so this file is only for forms and online update submissions.",
    rules: [
      "Photograph 3.5 cm x 4.5 cm with plain white or light background.",
      "JPEG format, under 50 KB.",
      "No spectacles, no head covering except religious, ears visible.",
    ],
    rejectionReasons: [
      "Using a photo with spectacles, which the enrolment operator will ask you to remove and re-capture on site anyway.",
      "A photo with a heavy filter or smoothing applied, which does not match the live biometric capture at the centre.",
      "Uploading a scanned print rather than an original photograph, leaving visible paper texture at the face.",
    ],
    faqs: [
      {
        q: "Can I update my Aadhaar photo online?",
        a: "Photo updates generally require a visit to an enrolment centre, where a live capture is taken. The uploaded photograph is used for forms and supporting documentation rather than replacing the biometric record.",
      },
      {
        q: "What size photo does an Aadhaar update form need?",
        a: "3.5 x 4.5 cm in most state and central forms, under 50 KB. Where a form specifies otherwise, use the 35 x 45 mm preset and adjust the KB target.",
      },
      {
        q: "Are spectacles allowed in an Aadhaar update photo?",
        a: "Remove them. The enrolment biometric capture is taken without spectacles, and a submitted photo with glasses creates an avoidable mismatch at the operator's desk.",
      },
    ],
  },

  {
    id: "voter-id-photo",
    slug: "voter-id-photo-resize",
    category: "india-docs",
    name: "Voter ID Photo — EPIC Form 6",
    title: "Free Voter ID Photo Resizer (EPIC Form 6, 20KB to 50KB)",
    description:
      "Create the passport-size photograph required for the Election Commission Form 6 voter enrolment and EPIC correction forms at 3.5cm x 4.5cm, 20KB to 50KB.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 20,
    note: "ECI Form 6 format: 3.5 x 4.5 cm JPEG between 20 KB and 50 KB, plain background, full face. The same photo is printed on the EPIC card and appears in the electoral roll PDF.",
    rules: [
      "Photograph 3.5 cm x 4.5 cm with plain light background.",
      "JPEG between 20 KB and 50 KB.",
      "Full face, front view, both ears visible, no cap or dark glasses.",
      "Must match the applicant's current appearance, as the roll photo is used at polling stations.",
    ],
    rejectionReasons: [
      "A photo where the face is too small in the frame, because the electoral roll thumbnail crops to the centre and leaves an unreadable image.",
      "Group photo cropped down to one person, leaving a shoulder or arm from another person at the edge.",
      "Very old photo that no longer matches the voter's appearance at the polling booth, which can trigger a challenge.",
    ],
    faqs: [
      {
        q: "Does Form 6 need a photo at a specific size?",
        a: "The online Form 6 uploader expects a passport-size 3.5 x 4.5 cm JPEG between 20 and 50 KB. The BLO visit later captures a fresh photo for the roll.",
      },
      {
        q: "Can I change my Voter ID photo after enrolment?",
        a: "Yes, through Form 8 for correction with the new photograph attached. The replacement follows the same 3.5 x 4.5 cm and 20 to 50 KB limits.",
      },
      {
        q: "Why does the electoral roll photo look different from what I uploaded?",
        a: "The BLO captures a fresh photograph during the field verification visit, and that image becomes the roll photo. Your upload is used for the application record rather than the final card.",
      },
    ],
  },

  /* ================================================================ */
  /*  GLOBAL PASSPORTS & VISAS                                         */
  /* ================================================================ */
  {
    id: "us-passport",
    slug: "us-passport-photo",
    category: "global-visa",
    name: "US Passport & Visa Photo — 2x2 in",
    title: "Free US Passport & Visa Photo Maker (2x2 inch, 600x600 px)",
    description:
      "Create a compliant 2x2 inch US passport and DS-160 visa photograph with a pure white background, 600x600 pixels at 300 DPI, plus a print-ready 4x6 sheet.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 240,
    minKb: 0,
    note: "US Department of State format: 2 x 2 inch (51 x 51 mm), 600 x 600 px at 300 DPI, pure white background. The DS-160 upload accepts files up to 240 KB.",
    rules: [
      "Exact 2 x 2 inch (51 x 51 mm) square format.",
      "Plain white or off-white background with no shadows behind the head.",
      "No eyeglasses; neutral facial expression with both eyes open.",
      "Head height between 1 inch and 1 3/8 inch (25 to 35 mm) from chin to crown.",
    ],
    rejectionReasons: [
      "Eyeglasses present. The US ban has been in force since 2016 and is applied without exceptions, including for medical reasons.",
      "Head too large or too small in frame — the 25 to 35 mm chin-to-crown band is narrower than most people assume, and it is measured by the online checker.",
      "A smile showing teeth, which counts as a non-neutral expression under the Department of State rules.",
    ],
    faqs: [
      {
        q: "Can I wear glasses in a US passport photo?",
        a: "No. The US stopped allowing eyeglasses in passport and visa photos in November 2016. You must remove them even if you wear them every day.",
      },
      {
        q: "Does the US accept a photo taken on a phone?",
        a: "Yes, and most accepted photos now are phone photos, provided the background is a plain white wall, the lighting is even on both sides of the face, and there is no flash reflection.",
      },
      {
        q: "What is the maximum file size for the DS-160 photo upload?",
        a: "240 KB. Anything larger is rejected before the preview, and anything under 600 x 600 pixels fails the resolution check even if the file size is acceptable.",
      },
    ],
  },

  {
    id: "us-dv-lottery",
    slug: "us-dv-lottery-photo",
    category: "global-visa",
    name: "US DV Lottery Photo — 600x600 px",
    title: "Free US DV Lottery Photo Maker (600x600 px, Under 240KB)",
    description:
      "Create the exact 600x600 pixel Diversity Visa lottery photograph, with the strict white background, no-glasses and six-month rules that the DV entry system enforces at upload.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 240,
    minKb: 0,
    note: "DV entry format: minimum 600 x 600 px, maximum 1200 x 1200 px, JPEG only, no larger than 240 KB. The system rejects the entire entry, not just the photo, so export carefully.",
    rules: [
      "Exactly 600 x 600 pixels or larger, square, JPEG only.",
      "Plain white or off-white background with no objects or people behind the entrant.",
      "No eyeglasses, taken within the last six months.",
      "Head centred with visible space above the crown, neutral expression.",
    ],
    rejectionReasons: [
      "The photo was taken more than six months before entry. The DV instructions disqualify the entry, and the date is checked against the photo metadata.",
      "A family member appears in the background or the crop includes a second shoulder from a group shot.",
      "PNG or HEIC uploaded instead of JPEG, which the entry system rejects at the final confirmation step rather than on upload.",
    ],
    faqs: [
      {
        q: "What resolution does the DV lottery photo need?",
        a: "At least 600 x 600 pixels, up to 1200 x 1200. A larger photo is safer because the system downsamples; a smaller one is rejected outright.",
      },
      {
        q: "Can I use the same photo as my US visa application?",
        a: "Yes, if it is less than six months old and meets both sets of rules. The DV specification is slightly stricter on background purity and file format.",
      },
      {
        q: "Why does the DV system reject my photo only at the end?",
        a: "The entry form uploads the file early and validates it when you submit the whole entry. A photo failure therefore surfaces at the final step and can cost you the entry if the window closes.",
      },
    ],
  },

  {
    id: "us-green-card",
    slug: "us-green-card-photo",
    category: "global-visa",
    name: "US Green Card & USCIS Photo — 2x2 in",
    title: "Free US Green Card & USCIS Photo Maker (2x2 inch, 600x600 px)",
    description:
      "Generate the 2x2 inch photograph required for USCIS forms I-485, I-765 and N-400, at 600x600 pixels with the white background USCIS specifies.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 240,
    minKb: 0,
    note: "USCIS format: 2 x 2 inch, 600 x 600 px, white background, taken within 30 days of filing. Different from the State Department photo only in the recency rule and the number of prints required.",
    rules: [
      "2 x 2 inch square, 600 x 600 px at 300 DPI.",
      "Taken within 30 days of filing for most USCIS forms.",
      "Plain white background, no glasses, full face and neutral expression.",
      "Two identical prints required for paper filings such as I-485.",
    ],
    rejectionReasons: [
      "Using a photo older than 30 days, which USCIS applies strictly for adjustment-of-status filings even when the image is otherwise perfect.",
      "Printing the photo sheet on paper rather than photo stock, leaving visible texture that fails the physical photo requirement.",
      "A photo that does not match the applicant's current appearance after a significant change in weight, hair or facial hair.",
    ],
    faqs: [
      {
        q: "Does USCIS have a different photo rule from the State Department?",
        a: "The image specification is the same 2 x 2 inch format. The recency rule is stricter — 30 days for USCIS forms versus six months for passport applications.",
      },
      {
        q: "How many printed photos do I need for a green card application?",
        a: "Two identical prints for most paper filings. Print them from the PDF sheet on glossy photo paper and write your name and A-number lightly on the back in pencil.",
      },
      {
        q: "Can I use the same photo for my passport and green card?",
        a: "Only if it was taken within the last 30 days. A passport photo from several months ago will not satisfy the USCIS recency requirement.",
      },
    ],
  },

  {
    id: "us-baby-passport",
    slug: "us-baby-passport-photo",
    category: "global-visa",
    name: "US Baby & Infant Passport — 2x2 in",
    title: "Free US Baby & Infant Passport Photo Maker (2x2 inch at Home)",
    description:
      "Make a compliant 2x2 inch US passport photograph for a baby or newborn at home, including the relaxed expression rules that apply to children under five.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 240,
    minKb: 0,
    note: "US infant format: 2 x 2 inch, 600 x 600 px. Lay the baby on a plain white sheet and shoot from directly above — it is the only reliable way to get a shadow-free white background with a newborn.",
    rules: [
      "Exact 2 x 2 inch size with pure white background and no shadows.",
      "No other person's hands, arms or toys visible in the frame.",
      "For newborns, eyes do not need to be fully open and the expression need not be neutral.",
      "The child must be the only person in the photo, facing the camera.",
    ],
    rejectionReasons: [
      "A supporting hand or arm visible at the edge of the frame, which is the single most common infant photo rejection.",
      "The baby photographed in a car seat or bouncer, leaving a patterned or shadowed background behind the head.",
      "Flash used directly above the face, producing a hard shadow on the white sheet that reads as a non-white background.",
    ],
    faqs: [
      {
        q: "Can my baby's eyes be closed in a US passport photo?",
        a: "Under the infant exception, eyes do not need to be fully open for children under five. The face must still be visible and unobstructed.",
      },
      {
        q: "How do I photograph a newborn without shadows?",
        a: "Lay the baby on a plain white sheet near a window, shoot from directly above, and turn the flash off. Diffused daylight from one side is easier to control than any indoor lamp.",
      },
      {
        q: "Does a baby passport photo need to be renewed?",
        a: "A child's US passport is valid for five years, and the photo must reflect the child at the time of application, so a photo from the previous passport will not work for a renewal.",
      },
    ],
  },

  {
    id: "uk-passport",
    slug: "uk-passport-photo",
    category: "global-visa",
    name: "UK Passport & Visa Photo — 35x45mm",
    title: "Free UK Passport & Visa Photo Maker (35x45mm, Digital & Print)",
    description:
      "Create a compliant 35x45mm UK passport and visa photograph with a plain light background, correct head size and the neutral expression HM Passport Office requires.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "UK format: 35 x 45 mm, head height 29 to 34 mm from chin to crown, plain light grey or cream background. UK digital renewals upload a photo rather than a scan of a print.",
    rules: [
      "Exact 35 mm wide by 45 mm high.",
      "Plain light-coloured background, not pure white and not patterned.",
      "Head height between 29 mm and 34 mm from chin to crown.",
      "Mouth closed, neutral expression, looking straight at the camera.",
    ],
    rejectionReasons: [
      "Head size outside the 29 to 34 mm band. HM Passport Office measures this precisely and it is the most common digital renewal rejection.",
      "Hair covering the eyes or the eyebrow line, including a fringe that has slipped down in the chosen frame.",
      "A background that is too white. UK guidance asks for light grey or cream, and a pure white background can be rejected as over-processed.",
    ],
    faqs: [
      {
        q: "Does the UK allow glasses in passport photos?",
        a: "Only in exceptional circumstances with medical evidence. In practice, remove them — the digital renewal checker rejects visible frames or glare.",
      },
      {
        q: "Why is the UK background not pure white?",
        a: "HM Passport Office asks for plain light grey or cream so the face outline stays distinguishable. A pure white background is a US requirement, not a UK one.",
      },
      {
        q: "Can I use a phone photo for a UK passport renewal?",
        a: "Yes, and it is now the standard route. The online application checks head size and background automatically, so a rejected upload is usually a head-size or shadow problem rather than a file problem.",
      },
    ],
  },

  {
    id: "uk-baby-passport",
    slug: "uk-baby-passport-photo",
    category: "global-visa",
    name: "UK Baby & Child Passport — 35x45mm",
    title: "Free UK Baby & Child Passport Photo Maker (Under 6 Rules)",
    description:
      "Create a 35x45mm UK passport photograph for a baby or child under six, where the neutral expression and direct-gaze rules are relaxed but the background and head size are not.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "UK child format: 35 x 45 mm. Children under six do not need a neutral expression or to look directly at the camera, but the background, head size and no-other-person rules still apply.",
    rules: [
      "Exact 35 mm x 45 mm with a plain light background.",
      "No pacifiers, toys, or supporting hands visible in the frame.",
      "Under-sixes may look away and need not hold a neutral expression.",
      "The child's eyes must be visible and not covered by hair or a hat.",
    ],
    rejectionReasons: [
      "A parent's hand holding the child steady, visible at the shoulder or the edge of the frame.",
      "The child photographed in a car seat with a patterned fabric behind the head instead of a plain background.",
      "A dummy or a bottle in the frame, which the under-six relaxation does not cover.",
    ],
    faqs: [
      {
        q: "Does my baby need to look at the camera for a UK passport?",
        a: "No. Under the age of six the direct-gaze and neutral-expression rules are relaxed, though the face must be unobstructed and the eyes visible.",
      },
      {
        q: "Can I lay my baby down for the photo?",
        a: "Yes, and it is usually the easiest method. Place the baby on a plain light sheet and shoot from directly above, making sure no adult hand enters the frame.",
      },
      {
        q: "Are child passport photos valid for five years?",
        a: "The printed photo is tied to the application, not to the passport's validity. A renewal for a growing child will always need a fresh photograph.",
      },
    ],
  },

  {
    id: "canada-pr",
    slug: "canada-pr-photo",
    category: "global-visa",
    name: "Canada Passport & PR Photo — 50x70mm",
    title: "Free Canada Passport & PR Photo Maker (50x70mm with Studio Backing)",
    description:
      "Create the 50x70mm Canada passport, citizenship and Permanent Resident card photograph, including the head-height band and the photographer declaration Canada requires.",
    widthPx: 591,
    heightPx: 827,
    aspect: 591 / 827,
    physicalWidthMm: 50,
    physicalHeightMm: 70,
    defaultMaxKb: 240,
    minKb: 0,
    note: "Canada format: 50 x 70 mm (5 x 7 cm), head height 31 to 36 mm. IRCC requires the photographer's name, address and date on the back of one print for PR applications.",
    rules: [
      "Exact 50 mm wide by 70 mm high.",
      "Plain white or light-coloured background with no shadows.",
      "Head height between 31 mm and 36 mm from chin to crown.",
      "One print must carry the photographer's stamp or handwritten declaration on the back.",
    ],
    rejectionReasons: [
      "Missing the photographer's declaration on the back of the print, which invalidates an otherwise perfect photo for PR applications.",
      "Head height outside 31 to 36 mm — Canada's band is wider than the UK's, so a UK export is usually too small in frame.",
      "Using the 35 x 45 mm size because it is the common global standard. Canada is larger at 50 x 70 mm and rejects the smaller format outright.",
    ],
    faqs: [
      {
        q: "Why is the Canada photo larger than most countries?",
        a: "IRCC uses a 50 x 70 mm print so the facial image survives reproduction on the PR card and the citizenship certificate without resampling loss.",
      },
      {
        q: "Who can sign the back of my Canada PR photo?",
        a: "The photographer or the business that took it, with the date. For a home-made photo this is the sticking point — many applicants have a local studio print and stamp the file you generate here.",
      },
      {
        q: "Does Canada accept digital photos for PR?",
        a: "Some online PR streams accept digital uploads, but the photo must still meet the 50 x 70 mm proportions and head-height rule. Check the specific stream before relying on an upload alone.",
      },
    ],
  },

  {
    id: "schengen-visa",
    slug: "schengen-visa-photo",
    category: "global-visa",
    name: "Schengen Visa Photo — France, Germany, Italy, Spain",
    title: "Free Schengen Visa Photo Maker (35x45mm for All EU Countries)",
    description:
      "Generate a compliant 35x45mm biometric Schengen visa photograph for France, Germany, Italy, Spain, the Netherlands and Greece, with the 70 to 80 percent face coverage rule.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "Schengen format: 35 x 45 mm biometric, head 32 to 36 mm from chin to crown, face 70 to 80 percent of the frame. Consulates share one ICAO-based standard, but France and Germany photograph applicants at their own visa centres and compare the print against the applicant, so accuracy matters more than for most visas.",
    rules: [
      "Exact 35 mm x 45 mm biometric dimensions.",
      "Face must cover 70 to 80 percent of the photo height.",
      "Plain light grey or white background with even lighting.",
      "Photo taken within the last six months, glasses removed.",
    ],
    rejectionReasons: [
      "Face coverage outside the 70 to 80 percent band, usually because the photo was cropped for a US 2x2 square and re-uploaded without adjustment.",
      "A mouth-open smile. Schengen consulates apply the ICAO neutral-expression rule and France in particular is strict at the counter.",
      "Shadows across the background from a single side lamp, which the ICAO contrast check reads as an obstruction behind the head.",
    ],
    faqs: [
      {
        q: "Is one photo accepted by every Schengen country?",
        a: "Yes. All Schengen states use the same 35 x 45 mm biometric specification, so a single correctly made photo works for a France, Germany, Italy, Spain, Netherlands or Greece application.",
      },
      {
        q: "What is the difference between a Schengen photo and a UK passport photo?",
        a: "The dimensions are identical at 35 x 45 mm, but the head-height bands differ and the UK asks for a grey or cream background while Schengen accepts white. Export separately rather than reusing a file.",
      },
      {
        q: "Do I need a printed photo for a Schengen application?",
        a: "Most VFS and TLScontact centres ask for one printed photo glued to the application form, even when the photo was also uploaded digitally. Print from the PDF sheet at 100 percent scale.",
      },
    ],
  },

  {
    id: "australia-visa",
    slug: "australia-visa-photo",
    category: "global-visa",
    name: "Australia Passport & Visa Photo — 35x45mm",
    title: "Free Australia Passport & Visa Photo Maker (35x45mm, No Glasses)",
    description:
      "Crop your photo to the Australian 35x45mm passport and visa specification, with the 32 to 36 mm head-height rule and the plain light background the Australian Passport Office requires.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "Australia format: 35 x 45 mm, head 32 to 36 mm from chin to crown, plain white or light grey background. Australia banned glasses outright and requires a plain, evenly lit backdrop.",
    rules: [
      "Exact 35 mm wide by 45 mm high.",
      "Head height between 32 mm and 36 mm from chin to crown.",
      "No glasses allowed; neutral expression with the mouth closed.",
      "Plain white or light grey background, even lighting, no shadows.",
    ],
    rejectionReasons: [
      "Glasses in the photo. The Australian rule is absolute, with no medical exemption pathway for standard applications.",
      "A bright reflection or hotspot on the forehead from a ring light, which the passport office treats as uneven lighting.",
      "Head height measured to the hairline rather than the crown, leaving the top of the head cropped out of the 32 to 36 mm band.",
    ],
    faqs: [
      {
        q: "Does Australia allow glasses in passport photos?",
        a: "No. Australia removed the glasses allowance and now requires them to be removed for all passport and visa photographs, with no routine medical exemption.",
      },
      {
        q: "Is the Australian head-size rule the same as the UK's?",
        a: "Similar but not identical — Australia wants 32 to 36 mm while the UK wants 29 to 34 mm, so a photo that satisfies one can fail the other.",
      },
      {
        q: "Can I renew an Australian passport from overseas with a home photo?",
        a: "Yes. The overseas renewal accepts a photo that meets the same 35 x 45 mm specification, and the guarantor endorsement rules differ from renewals inside Australia.",
      },
    ],
  },

  {
    id: "uae-visa",
    slug: "uae-visa-photo",
    category: "global-visa",
    name: "Dubai & UAE Visa Photo — 43x55mm",
    title: "Free Dubai & UAE Visa Photo Maker (43x55mm, White Background)",
    description:
      "Make the official 43x55mm photograph for UAE tourist, residence and Golden Visa applications, with the pure white background and dark-clothing guidance used by Dubai and Abu Dhabi portals.",
    widthPx: 508,
    heightPx: 650,
    aspect: 508 / 650,
    physicalWidthMm: 43,
    physicalHeightMm: 55,
    defaultMaxKb: 200,
    minKb: 0,
    note: "UAE format: 43 x 55 mm, pure white background, no shadows. Most UAE application portals ask for the photo in JPEG under 200 KB and treat a grey background as grounds for re-upload.",
    rules: [
      "Exact 43 mm wide by 55 mm high.",
      "Pure white background with dark clothing recommended for contrast.",
      "No shadows, red-eye or head coverings except for religious reasons.",
      "Full face visible with both eyes open, neutral expression.",
    ],
    rejectionReasons: [
      "A 35 x 45 mm photo submitted for the 43 x 55 mm requirement, which the Amer centres and online portals reject outright.",
      "Light-coloured clothing against the white background, leaving the shoulders invisible in the final crop.",
      "Shadow along one side of the face from window lighting, which the visa centre's contrast check flags.",
    ],
    faqs: [
      {
        q: "Is the UAE visa photo the same as the Dubai passport photo?",
        a: "The 43 x 55 mm specification is used across UAE visa applications including tourist, employment and Golden Visa routes. Emirates ID photos follow a separate ICP process.",
      },
      {
        q: "Why dark clothing for a UAE visa photo?",
        a: "With a pure white background, light shirts disappear at the shoulders. Dark clothing keeps the outline readable, and the centres will re-shoot the photo if the torso is lost.",
      },
      {
        q: "Can I wear a hijab or head covering?",
        a: "Religious head coverings are permitted provided the full face from chin to forehead is clearly visible with no shadow across it.",
      },
    ],
  },

  {
    id: "singapore-visa",
    slug: "singapore-visa-photo",
    category: "global-visa",
    name: "Singapore Visa & Pass Photo — 35x45mm",
    title: "Free Singapore ICA Visa & Pass Photo Maker (35x45mm)",
    description:
      "Generate a compliant 35x45mm photograph for Singapore ICA visa, work pass and student pass applications, with the white background and recent-photo rules ICA enforces.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "Singapore ICA format: 35 x 45 mm, white background, dark shirt recommended. ICA requires the photo to be taken within the last three months for pass applications.",
    rules: [
      "Exact 35 mm x 45 mm dimensions with a white background.",
      "Photo taken within the last three months.",
      "Dark clothing against the white background for clear contrast.",
      "Eyes clearly visible, no glare, mouth closed with a neutral expression.",
    ],
    rejectionReasons: [
      "A photo older than three months, which ICA specifies for passes and which the processing officer checks against the application date.",
      "Light or white clothing on the white background, leaving no visible torso outline.",
      "Glasses with a visible frame edge or reflection over the pupil, which ICA's digital check flags before human review.",
    ],
    faqs: [
      {
        q: "Does ICA accept the same photo for visas and work passes?",
        a: "Yes. The 35 x 45 mm white-background specification covers visit passes, employment passes, S passes and student passes.",
      },
      {
        q: "How recent must a Singapore visa photo be?",
        a: "Within three months for pass applications. This is tighter than the six-month rule used by most other countries and is a common cause of re-upload requests.",
      },
      {
        q: "Can I use my Singapore photo for a Malaysian visa?",
        a: "The dimensions match at 35 x 45 mm, but Malaysia asks for 35 x 50 mm on several routes, so check before assuming one file covers both.",
      },
    ],
  },

  {
    id: "japan-visa",
    slug: "japan-visa-photo",
    category: "global-visa",
    name: "Japan Visa Photo — 45x45mm Square",
    title: "Free Japan Visa Photo Maker (45x45mm, 2x2 inch Square)",
    description:
      "Create the exact 45x45mm (2x2 inch) square photograph required for Japan tourist and work visa applications, with the white background and head-position rules Japanese consulates apply.",
    widthPx: 531,
    heightPx: 531,
    aspect: 1,
    physicalWidthMm: 45,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "Japan format: 45 x 45 mm square, white background, head 34 to 40 mm from chin to crown. The photo is glued to the paper visa application form, so print quality matters.",
    rules: [
      "Exact 45 mm x 45 mm square format.",
      "Plain white background with no shadows.",
      "Head between 34 mm and 40 mm from chin to crown, centred.",
      "No hats, masks or dark glasses; neutral expression.",
    ],
    rejectionReasons: [
      "A 35 x 45 mm photo submitted instead of the square 45 x 45 mm, which is the most frequent Japan visa photo mistake.",
      "Head height outside the 34 to 40 mm band, usually too small because the crop included the shoulders and chest.",
      "A photo printed on ordinary paper and glued to the form, which wrinkles and is refused at the consulate counter.",
    ],
    faqs: [
      {
        q: "Why is the Japan visa photo square?",
        a: "The Japanese visa application form prints a square frame for the photograph, unlike the rectangular formats used by Europe and most of Asia.",
      },
      {
        q: "Do I glue the photo to the Japan visa form?",
        a: "Yes, for paper applications the photo is pasted onto the form itself. Print on photo paper, trim exactly along the 45 mm lines, and use a glue stick rather than tape.",
      },
      {
        q: "Is 2x2 inch the same as 45x45 mm?",
        a: "Practically yes — 45 mm is 1.77 inches, and Japanese consulates accept both labels for the same square format.",
      },
    ],
  },

  {
    id: "china-visa",
    slug: "china-visa-photo",
    category: "global-visa",
    name: "China Visa Photo — 33x48mm",
    title: "Free China Visa Photo Maker (33x48mm, Strict White Background)",
    description:
      "Generate the strict 33x48mm Chinese visa photograph with a pure white background, no jewellery and the visible-ears rule the Chinese visa application centres enforce.",
    widthPx: 390,
    heightPx: 567,
    aspect: 390 / 567,
    physicalWidthMm: 33,
    physicalHeightMm: 48,
    defaultMaxKb: 200,
    minKb: 0,
    note: "China format: 33 x 48 mm, pure white background. The COVA online form and the visa application centres apply the strictest background and accessory rules of any major destination.",
    rules: [
      "Exact 33 mm wide by 48 mm high.",
      "Pure white background with dark clothing.",
      "Ears and eyebrows fully visible; no jewellery, no glasses if they cause glare.",
      "Neutral expression, mouth closed, facing the camera directly.",
    ],
    rejectionReasons: [
      "Earrings, a nose stud or a visible necklace, which the Chinese centres disallow outright rather than asking for a re-crop.",
      "Hair covering any part of the ears or the eyebrows, which the COVA review explicitly names.",
      "A slightly grey or cream background — China is stricter than Schengen here and expects a genuinely white backdrop.",
    ],
    faqs: [
      {
        q: "Why is the China visa photo 33x48 mm?",
        a: "It is a national specification tied to the COVA form layout, slightly narrower and taller than the 35 x 45 mm used across Europe.",
      },
      {
        q: "Is jewellery really not allowed for a Chinese visa photo?",
        a: "The application centre instructions list jewellery as an obstruction. It is applied more strictly than most countries' rules, so remove earrings and necklaces before shooting.",
      },
      {
        q: "Does the China photo need to match the passport photo?",
        a: "It needs to match the applicant, not the passport image. A recent photo showing your current appearance is what the officers compare at the centre.",
      },
    ],
  },

  {
    id: "saudi-visa",
    slug: "saudi-arabia-visa-photo",
    category: "global-visa",
    name: "Saudi Arabia & Umrah Visa Photo — 2x2 in",
    title: "Free Saudi Arabia & Umrah Visa Photo Maker (2x2 inch White Background)",
    description:
      "Make the compliant 2x2 inch photograph for Saudi eVisa, Umrah and work visa applications, with the pure white background the Kingdom's platforms require.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 200,
    minKb: 0,
    note: "Saudi format: 2 x 2 inch square, pure white background, JPEG. Umrah and eVisa applications go through platform uploads where a grey background is rejected before payment.",
    rules: [
      "2 x 2 inch (600 x 600 px at 300 DPI) square format.",
      "Pure white background with no patterns or shadows.",
      "Neutral facial expression, looking directly at the camera.",
      "Head covering permitted only for religious reasons, with the full face visible.",
    ],
    rejectionReasons: [
      "A photographed white wall that renders as light grey, which the Saudi platforms' background check rejects before the application proceeds.",
      "Smiling or a tilted head, both of which fail the neutral-pose requirement applied across Saudi visa categories.",
      "File size above the portal's upload cap, which for several categories sits at 200 KB.",
    ],
    faqs: [
      {
        q: "Is the Umrah visa photo the same as the Saudi eVisa photo?",
        a: "Yes, both use the 2 x 2 inch square with a pure white background. The Nusuk Umrah platform applies the same check as the tourist eVisa portal.",
      },
      {
        q: "Can women wear a hijab in a Saudi visa photo?",
        a: "Religious head coverings are allowed provided the entire face is visible with no shadow. The face itself must be unobstructed from hairline to chin.",
      },
      {
        q: "Why is my Saudi visa photo rejected for the background?",
        a: "In almost every case the background is a photographed wall rather than a processed white. Running the AI white-background step before export resolves it.",
      },
    ],
  },

  /* ================================================================ */
  /*  UTILITY — KB-axis and dimension-axis pages                       */
  /* ================================================================ */
  {
    id: "resize-20kb",
    slug: "photo-resize-under-20kb",
    category: "utility",
    name: "Photo Resize Under 20 KB",
    title: "Free Photo Resizer Under 20 KB (JPG Compressor, No Quality Loss)",
    description:
      "Compress any photo to under 20 KB in JPEG without changing its official pixel dimensions — for strict portals that reject anything larger.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 20,
    minKb: 0,
    note: "The 20 KB target is the strictest common Indian portal limit, used by Parivahan Sarathi and several state boards. Compression at this size is achieved by quality reduction, never by shrinking the image.",
    rules: [
      "Upload any photo; the tool finds the highest JPEG quality that fits under 20 KB.",
      "Pixel dimensions are never reduced — a portal that checks size will also check dimensions.",
      "Grayscale mode halves the file size when colour is not required.",
    ],
    rejectionReasons: [
      "Third-party compressors that hit 20 KB by shrinking the image to a fraction of its required dimensions.",
      "Files re-saved repeatedly through messengers, which accumulate compression artefacts before the final upload.",
      "PNG files renamed to .jpg, which the portal's type check rejects regardless of the file size.",
    ],
    faqs: [
      {
        q: "Will a 20 KB photo look bad?",
        a: "It looks soft at full screen size but is perfectly legible at the size portals actually print it — a thumbnail on a card or an admit sheet. That trade-off is the portal's choice, not the compressor's.",
      },
      {
        q: "Why not just shrink the image to make the file smaller?",
        a: "Because most portals check pixel dimensions as well as file size, and a photo that fails the dimension check is rejected even more reliably than one slightly over the KB cap.",
      },
      {
        q: "How do I get under 20 KB if quality compression is not enough?",
        a: "Enable grayscale. Removing the colour channels typically cuts the JPEG size nearly in half at the same resolution, which is usually the difference between 25 KB and 18 KB.",
      },
    ],
  },

  {
    id: "resize-50kb",
    slug: "photo-resize-under-50kb",
    category: "utility",
    name: "Photo Resize Under 50 KB",
    title: "Free Photo Resizer Under 50 KB (SSC, RRB, TNPSC, PAN)",
    description:
      "Compress any photograph to under 50 KB in JPEG while keeping its exact official dimensions — the most common limit across Indian government application portals.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 50,
    minKb: 0,
    note: "50 KB is the single most common cap across Indian recruitment and identity portals: SSC, RRB, TNPSC, PAN and most state boards. This tool works with any input dimensions, not just 35 x 45 mm.",
    rules: [
      "Upload any photo at any dimensions; the output keeps your original crop size.",
      "The compressor targets 50 KB by JPEG quality reduction only.",
      "For a full exam-ready file, use a specific exam preset which also sets the correct dimensions.",
    ],
    rejectionReasons: [
      "Files compressed below the portal's minimum — several boards enforce a floor as well as a ceiling.",
      "Over-compressed images with visible blocking around the eyes, which fails the human review even when the file size passes.",
      "Dimension changes introduced by other tools that resize before compressing.",
    ],
    faqs: [
      {
        q: "Which portals use a 50 KB limit?",
        a: "SSC, RRB, TNPSC, PAN card applications and most state public service commissions use 50 KB as the photograph ceiling, usually with a 20 KB floor.",
      },
      {
        q: "Does 50 KB compression reduce photo quality?",
        a: "Slightly and invisibly at portal sizes. At 35 x 45 mm the JPEG is printed at roughly 3 cm wide, where a 0.5 quality setting is indistinguishable from the original.",
      },
      {
        q: "Can I compress a signature to under 50 KB here?",
        a: "Yes, but the dedicated signature tool also pushes the paper to pure white, which produces a cleaner result at 10 to 20 KB.",
      },
    ],
  },

  {
    id: "resize-100kb",
    slug: "photo-resize-under-100kb",
    category: "utility",
    name: "Photo Resize Under 100 KB",
    title: "Free Photo Resizer Under 100 KB (NEET, UPSC, IBPS)",
    description:
      "Compress photographs to under 100 KB in JPEG at full resolution — the ceiling used by NEET UG, CTET and several central university portals.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 100,
    minKb: 0,
    note: "The 100 KB ceiling applies to NEET UG photographs, CTET and a range of university admission forms. At this size the compression is essentially invisible, so quality loss is not a concern.",
    rules: [
      "Upload any image; dimensions are preserved exactly as cropped.",
      "Output is JPEG under 100 KB at the highest quality that fits.",
      "Pair with a dimension preset when the portal also checks size in centimetres.",
    ],
    rejectionReasons: [
      "Files exported from messaging apps, which re-compress at unknown quality and can push a 90 KB file to 130 KB.",
      "Screenshots of photos rather than the photo file itself, which inflates the size with interface pixels.",
      "HEIC files from iPhones that some portals reject on type before size is even checked.",
    ],
    faqs: [
      {
        q: "Is 100 KB enough for a good-quality photo?",
        a: "Easily. At 35 x 45 mm and 300 DPI, 100 KB is more than the image needs, and the compressor will usually stop at quality 0.85 or higher without hitting the limit.",
      },
      {
        q: "Which exams use the 100 KB limit?",
        a: "NEET UG, CTET and several NTA and university portals. UPSC OTR is more generous at 300 KB, while SSC and RRB are tighter at 50 KB.",
      },
      {
        q: "Why did my file grow after I compressed it elsewhere?",
        a: "Some tools re-encode at a fixed high quality rather than targeting a size. This tool binary-searches the quality setting, so the output is always under the target.",
      },
    ],
  },

  {
    id: "biometric-35x45",
    slug: "35x45mm-biometric-photo",
    category: "utility",
    name: "35x45mm Biometric Photo — Universal",
    title: "Free 35x45mm Biometric Photo Maker (35mm x 45mm Crop & Resize)",
    description:
      "Crop any photo to the universal 35x45mm biometric format at 300 DPI with a white background — one tool for the dozen countries and exams that share this size.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    note: "35 x 45 mm is the most common photo format in the world: the UK, the entire Schengen area, Australia, Singapore, India's exam boards and a dozen more. This tool handles the crop; the country pages handle the local rules.",
    rules: [
      "Output exactly 413 x 531 pixels at 300 DPI, which prints at 35 x 45 mm.",
      "White background applied in-browser; no upload required.",
      "Check the destination country's head-height band, which differs between the UK, Schengen and Australia.",
    ],
    rejectionReasons: [
      "Head height tuned for one country used for another — a UK-compliant head size can be too small for Australia.",
      "DPI missing from the file, so print shops scale the photo to an arbitrary physical size.",
      "Background left as a photographed wall because the tool was used for cropping only.",
    ],
    faqs: [
      {
        q: "Which countries use 35x45 mm photos?",
        a: "The UK, all Schengen states, Australia, Singapore, New Zealand, Ireland, South Korea and India's government exams, among others. The US, Canada and Japan use different sizes.",
      },
      {
        q: "Is 35x45mm the same as passport size in India?",
        a: "Yes — Indian exam forms that ask for a passport-size photograph mean 3.5 x 4.5 cm, which is 35 x 45 mm.",
      },
      {
        q: "What resolution is 35x45mm at 300 DPI?",
        a: "413 x 531 pixels. Anything smaller will look soft when printed at the full physical size.",
      },
    ],
  },

  {
    id: "square-2x2",
    slug: "2x2-inch-square-photo",
    category: "utility",
    name: "2x2 Inch Square Photo — Universal",
    title: "Free 2x2 Inch (51x51mm) Square Photo Maker at 600x600 px",
    description:
      "Crop any photo to the 2x2 inch (51x51mm) square at 600x600 pixels and 300 DPI — the format used by the US, India and Saudi Arabia.",
    widthPx: 600,
    heightPx: 600,
    aspect: 1,
    physicalWidthMm: 51,
    physicalHeightMm: 51,
    defaultMaxKb: 240,
    minKb: 0,
    note: "The 2 x 2 inch square covers US passport and visa photos, Indian passport and e-Visa photos, Saudi visa photos and US DV lottery entries. Each destination differs on background colour and recency, not on geometry.",
    rules: [
      "Output exactly 600 x 600 pixels at 300 DPI, printing at 2 x 2 inches.",
      "White background applied in-browser.",
      "Check the destination's expression and glasses rules, which differ between the US, India and Saudi Arabia.",
    ],
    rejectionReasons: [
      "The photo printed at the wrong physical size because the JPEG carried no DPI information — always use the PDF sheet for prints.",
      "A rectangular photo squeezed to square rather than cropped, distorting the face.",
      "Recency rules missed: 30 days for USCIS, six months for US passports and DV entries.",
    ],
    faqs: [
      {
        q: "Which documents use a 2x2 inch photo?",
        a: "US passports, US visas, the DV lottery, USCIS green card filings, Indian passports and e-Visas, OCI cards and Saudi visas all use the same square geometry.",
      },
      {
        q: "Is 600x600 pixels the only acceptable resolution?",
        a: "600 x 600 is the minimum for the US and the DV lottery, which accept up to 1200 x 1200. This tool outputs 600 x 600 at 300 DPI as the safe middle.",
      },
      {
        q: "Can I print a 2x2 inch photo at home?",
        a: "Yes, from the PDF sheet on 4x6 or A4 photo paper at 100 percent scale, using the cut marks. Ordinary printer paper is not accepted for US filings.",
      },
    ],
  },

  {
    id: "name-date-photo",
    slug: "photo-with-name-and-date-generator",
    category: "utility",
    name: "Photo with Name & Date Generator",
    title: "Free Photo with Name and Date Generator (Exam Caption Strip)",
    description:
      "Add the candidate name and date-of-photo caption strip below any passport photo — required by NEET, JEE Main, CUET and several state exam portals.",
    widthPx: 413,
    heightPx: 531,
    aspect: 413 / 531,
    physicalWidthMm: 35,
    physicalHeightMm: 45,
    defaultMaxKb: 200,
    minKb: 0,
    requiresNameDate: true,
    note: "NTA exams (NEET, JEE Main, CUET) ask for the candidate name and the date the photograph was taken printed below the image. The photo area above the strip stays exactly at official dimensions.",
    rules: [
      "The official photo area stays at your chosen dimensions; the caption strip is appended below it.",
      "Enter the name exactly as it appears on the application form.",
      "Enter the date the photograph was actually taken, not the application date.",
    ],
    rejectionReasons: [
      "Caption printed across the chest or the face instead of in the strip below the photo, reducing visible face coverage.",
      "Date of the application entered instead of the date of the photograph, which reviewers can spot when both dates appear in the form.",
      "Name spelled differently from the application form, which the automated matching treats as a candidate mismatch.",
    ],
    faqs: [
      {
        q: "Which exams need the name and date on the photo?",
        a: "NEET UG, JEE Main and CUET UG all specify it in their bulletins. State exams occasionally do, so check the specific instruction page.",
      },
      {
        q: "What date should I write on the photograph?",
        a: "The date the photograph was taken. NTA asks for the date of photo explicitly, and a date that obviously post-dates the image is grounds for a query.",
      },
      {
        q: "Does the caption strip count toward the photo dimensions?",
        a: "It is added below the photo, so the total file is taller than the standard 3.5 x 4.5 cm crop. The photo area itself remains exactly compliant.",
      },
    ],
  },
];