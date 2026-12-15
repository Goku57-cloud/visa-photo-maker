import Link from "next/link";

export const metadata = {
  title: "Privacy Policy | VisaPhotoMaker",
  description: "Learn how VisaPhotoMaker protects your privacy. All photos are processed locally in your browser.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-slate-800">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
        ← Back to Photo Maker
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">Privacy Policy</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          At <strong>VisaPhotoMaker</strong>, your privacy is our top priority. Unlike
          traditional online photo editors, all image cropping, resizing, and AI background
          removal happen <strong>100% locally inside your web browser</strong>.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-slate-900">1. No Photo Uploads</h2>
        <p>
          We never upload, store, view, or share your photos on any external server. Once you
          close or refresh the browser tab, your image is permanently cleared from memory.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-slate-900">2. Analytics & Advertising</h2>
        <p>
          We may use third-party services such as Google AdSense or Google Analytics to display
          relevant ads and understand website traffic. These services may use cookies to serve
          ads based on your prior visits. You can opt out of personalized advertising in your
          Google Ad Settings.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-slate-900">3. Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us via our About
          page.
        </p>
      </div>
    </main>
  );
}