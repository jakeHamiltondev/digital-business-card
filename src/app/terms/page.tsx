export const metadata = {
  title: 'Terms of Service | Linkfol',
  description: 'Linkfol Terms of Service — the rules and guidelines for using Linkfol.',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white dark:bg-zinc-950">
      <div className="max-w-3xl mx-auto py-12 px-6">
        <a href="/" className="inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 mb-8">
          ← Back
        </a>

        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mb-2">Terms of Service</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-8">Last updated: December 2, 2026</p>

        <div className="space-y-6 text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <p>Please read these Terms of Service carefully before using Linkfol. By accessing or using the Service, you agree to be bound by these terms.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">1. Use of the Service</h2>
          <p>Linkfol provides a digital business card platform that lets you create and share a professional profile. You may use the Service only for lawful purposes and in accordance with these Terms.</p>
          <p>You agree not to:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>Use the Service in any way that violates applicable laws or regulations.</li>
            <li>Impersonate any person or entity, or misrepresent your affiliation with any person or entity.</li>
            <li>Post or transmit any content that is unlawful, harmful, defamatory, obscene, or otherwise objectionable.</li>
            <li>Attempt to gain unauthorized access to any part of the Service or its infrastructure.</li>
            <li>Use automated means to access or scrape the Service without our express written permission.</li>
          </ul>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">2. Accounts</h2>
          <p>To use most features of Linkfol you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.</p>
          <p>We reserve the right to suspend or terminate accounts that violate these Terms.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">3. Your Content</h2>
          <p>You retain ownership of any content you submit to Linkfol, including your profile information, bio, and links. By submitting content, you grant Linkfol a non-exclusive, worldwide, royalty-free license to display that content as part of operating the Service (for example, rendering your public profile page).</p>
          <p>You are solely responsible for the accuracy and legality of the content you post. Linkfol does not endorse or verify any user-submitted content.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">4. Pro Subscriptions</h2>
          <p>Linkfol offers a Pro subscription plan with additional features. Subscription fees are billed in advance. You may cancel your subscription at any time; cancellation takes effect at the end of the current billing period. We do not provide refunds for unused portions of a billing period.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">5. Intellectual Property</h2>
          <p>The Linkfol name, logo, and all related software, designs, and content created by Linkfol are the property of Linkfol and are protected by applicable intellectual property laws. You may not use them without our prior written permission.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">6. Disclaimers</h2>
          <p>The Service is provided &quot;as is&quot; and &quot;as available&quot; without warranties of any kind, either express or implied. We do not warrant that the Service will be uninterrupted, error-free, or free of harmful components.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">7. Limitation of Liability</h2>
          <p>To the maximum extent permitted by law, Linkfol shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising out of your use of or inability to use the Service.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">8. Changes to These Terms</h2>
          <p>We may update these Terms from time to time. When we do, we will update the &quot;Last updated&quot; date at the top of this page. Continued use of the Service after any changes constitutes your acceptance of the new Terms.</p>

          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100 mt-8 mb-4">9. Contact Us</h2>
          <p>If you have any questions about these Terms, you can contact us:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>By email: jh0695@gmail.com</li>
          </ul>
        </div>
      </div>
    </main>
  );
}
