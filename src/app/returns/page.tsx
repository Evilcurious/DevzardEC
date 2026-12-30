import { PolicyPage, SupportEmail } from "@/components/PolicyPage";

export const metadata = { title: "Refund and Returns Policy" };

export default function ReturnsPage() {
  return (
    <PolicyPage title="Refund and Returns Policy">
      <p>
        Thank you for shopping with <strong>Bewelz</strong>. We want you to be satisfied with your purchase. If you’re
        not completely happy, we’re here to help.
      </p>

      <h2>1. Eligibility for Returns</h2>
      <p>
        You have <strong>3 days</strong> from the date of delivery to request a return. To be eligible for a return:
      </p>
      <ul>
        <li>The item must be unused and in the same condition that you received it</li>
        <li>The item must be in its original packaging</li>
        <li>You must provide proof of purchase (order number or receipt)</li>
      </ul>
      <p className="mt-4">Certain types of items cannot be returned, including:</p>
      <ul>
        <li>Perishable goods</li>
        <li>Personal care items</li>
        <li>Gift cards</li>
        <li>Downloadable or digital products</li>
        <li>Final sale or clearance items</li>
      </ul>

      <h2>2. How to Start a Return</h2>
      <p>
        To initiate a return, please contact us at <SupportEmail /> with:
      </p>
      <ul>
        <li>Your order number</li>
        <li>The reason for your return</li>
        <li>Photos of the item (if damaged or defective)</li>
      </ul>
      <p className="mt-4">
        We will provide instructions on how and where to send your return.{" "}
        <strong>Do not send items back without contacting us first</strong>, as they may not be accepted.
      </p>

      <h2>3. Return Shipping Costs</h2>
      <ul>
        <li>Customers are responsible for return shipping costs unless the item arrived damaged or incorrect.</li>
        <li>Shipping fees are non-refundable.</li>
        <li>If you receive a refund, the original shipping cost may be deducted from your refund.</li>
      </ul>
      <p className="mt-4">
        We recommend using a trackable shipping service, as we cannot guarantee we will receive your returned item.
      </p>

      <h2>4. Damaged, Defective, or Wrong Items</h2>
      <p>
        Please inspect your order upon arrival. If the item is defective, damaged, or you received the wrong product,
        contact us within <strong>24 hours</strong> of delivery with photos. We will replace the item or issue a refund
        at no additional cost.
      </p>

      <h2>5. Refunds</h2>
      <p>
        Once we receive and inspect your return, we will notify you of the approval or rejection of your refund. If
        approved:
      </p>
      <ul>
        <li>Refunds will be issued to your original payment method</li>
        <li>
          Processing time may take <strong>5–10 business days</strong> depending on your bank or payment provider
        </li>
      </ul>

      <h2>6. Late or Missing Refunds</h2>
      <p>If you haven’t received a refund yet:</p>
      <ol>
        <li>Check your bank account again</li>
        <li>Contact your credit card company, as it may take time before your refund is officially posted</li>
        <li>Contact your bank</li>
      </ol>
      <p className="mt-4">
        If you’ve done all of this and still have not received your refund, please contact us at <SupportEmail />.
      </p>

      <h2>7. Exchanges</h2>
      <p>
        We only replace items if they are defective or damaged. If you need an exchange, contact us at <SupportEmail />.
      </p>

      <h2>8. Cancellations</h2>
      <p>
        Orders can be cancelled within <strong>24 hours</strong> of purchase. After this time, your order may already
        be processed or shipped and cannot be cancelled.
      </p>

      <h2>9. Non-Returnable Situations</h2>
      <p>We do not offer refunds or replacements for:</p>
      <ul>
        <li>Incorrect address provided by the customer</li>
        <li>Delays caused by shipping carriers</li>
        <li>Items marked as delivered but not received (please contact the carrier)</li>
      </ul>

      <h2>10. Contact Us</h2>
      <p>
        For any return or refund questions, email <SupportEmail />.
      </p>
    </PolicyPage>
  );
}
