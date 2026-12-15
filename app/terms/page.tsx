import Link from "next/link";

export const metadata = {
  title: "Terms of Service | VisaPhotoMaker",
  description: "Terms of Service for using VisaPhotoMaker online passport and visa photo tool.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 text-slate-800">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
        ← Back to Photo Maker
      </Link>
      <h1 className="mt-4 text-3xl font-bold text-slate-900">Terms of Service</h1>
      <p className="mt-2 text-sm text-slate-500">Last updated: December 2026</p>

      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-700">
        <p>
          By accessing and using <strong>VisaPhotoMaker</strong>, you agree to the following
          terms and conditions.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-slate-900">1. Free Utility Service</h2>
        <p>
          VisaPhotoMaker is provided as a free online tool to help users crop, resize, and
          prepare passport and visa photos according to standard country specifications.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-slate-900">2. Official Compliance</h2>
        <p>
          While we follow official dimension guidelines for each country, final acceptance of
          any passport or visa photograph rests solely with the respective embassy, consulate,
          or government authority. Always verify lighting, expression, and background rules
          before submitting your application.
        </p>
        <h2 className="pt-2 text-lg font-semibold text-slate-900">3. Limitation of Liability</h2>
        <p>
          We are not liable for any application delays, rejections, or printing costs arising
          from the use of this tool.
        </p>
      </div>
    </main>
  );
}