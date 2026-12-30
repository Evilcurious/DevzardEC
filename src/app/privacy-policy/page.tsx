import { PolicyPage, SupportEmail } from "@/components/PolicyPage";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPolicyPage() {
  return (
    <PolicyPage title="Privacy Policy">
      <p>
        At Bewelz, we are committed to protecting your privacy and ensuring that your personal information is handled
        securely and responsibly. This Privacy Policy outlines how we collect, use, and safeguard the information you
        provide while using our website.
      </p>

      <h2>1. Personal Information We Collect</h2>
      <p>When you visit the site, we automatically collect certain information about your device, including:</p>
      <ul>
        <li>Web browser</li>
        <li>IP address</li>
        <li>Time zone</li>
        <li>Cookies installed on your device</li>
        <li>Pages or products you view</li>
        <li>Search terms or referral sources</li>
      </ul>
      <p className="mt-4">
        We refer to this automatically collected data as <strong>Device Information</strong>.
      </p>
      <p>When you make (or attempt to make) a purchase, we collect:</p>
      <ul>
        <li>Your name</li>
        <li>Billing address</li>
        <li>Shipping address</li>
        <li>Payment information (processed securely through payment providers)</li>
        <li>Email address</li>
        <li>Phone number</li>
      </ul>
      <p className="mt-4">
        We refer to this as <strong>Order Information</strong>. Together, Device Information and Order Information are
        called <strong>Personal Information</strong>.
      </p>

      <h2>2. How We Use Your Personal Information</h2>
      <p>We use the information we collect to:</p>
      <ul>
        <li>Process and fulfil your orders</li>
        <li>Communicate with you about your purchase</li>
        <li>Screen orders for fraud or risk</li>
        <li>Provide customer support</li>
        <li>Send marketing emails or promotions (only if you opt in)</li>
        <li>Improve and optimize our store performance</li>
      </ul>

      <h2>3. Sharing Your Personal Information</h2>
      <p>We share your Personal Information with third parties to help us operate our store, including:</p>
      <ul>
        <li>Payment processors (to complete transactions)</li>
        <li>Shipping companies (to deliver your order)</li>
        <li>Marketing and analytics services (like tracking website performance)</li>
      </ul>

      <h2>4. Cookies &amp; Tracking Technologies</h2>
      <p>We use cookies and similar tracking technologies to:</p>
      <ul>
        <li>Keep items in your cart</li>
        <li>Understand how customers use our site</li>
        <li>Improve user experience</li>
        <li>Run advertising and retargeting campaigns</li>
      </ul>
      <p className="mt-4">You can control cookies through your browser settings.</p>

      <h2>5. Your Rights</h2>
      <p>Depending on your location, you may have the right to:</p>
      <ul>
        <li>Access the personal information we hold about you</li>
        <li>Request corrections or updates</li>
        <li>Ask us to delete your personal data</li>
        <li>Opt out of marketing emails at any time</li>
      </ul>
      <p className="mt-4">To exercise these rights, contact us using the details below.</p>

      <h2>6. Data Retention</h2>
      <p>We keep your order information for our records unless and until you ask us to delete it.</p>

      <h2>7. Security</h2>
      <p>
        We take reasonable precautions and follow industry best practices to protect your personal information from
        loss, misuse, or unauthorized access.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time to reflect changes to our practices or for legal reasons.
      </p>

      <h2>9. Contact Us</h2>
      <p>
        For more information about our privacy practices or if you have questions, email <SupportEmail />.
      </p>
    </PolicyPage>
  );
}
