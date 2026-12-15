import Link from "next/link";

export const metadata = {
  title: "About & Contact | VisaPhotoMaker",
  description: "About VisaPhotoMaker — a fast, private, browser-based passport and visa photo tool.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-slate-800">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
        ← Back to Photo Maker
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">About VisaPhotoMaker</h1>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          <strong>VisaPhotoMaker</strong> was built to make creating compliant passport, visa,
          and ID photos simple, fast, and 100% private — without paying expensive studio fees.
        </p>
        <p>
          Every step — from cropping to exact millimeter specifications, removing backgrounds
          with AI, to generating 4x6 printable sheets — runs directly inside your browser. Your
          personal photos never leave your device.
        </p>

        <h2 className="pt-4 text-lg font-semibold text-slate-900">Contact Us</h2>
        <p>
          Have a country size request, feedback, or bug report? Reach out to us at:{" "}
          <a
            href="mailto:support@visaphotomaker.com"
            className="font-medium text-blue-600 hover:underline"
          >
            support@visaphotomaker.com
          </a>
        </p>
      </div>
    </main>
  );
}