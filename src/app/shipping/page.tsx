import { PolicyPage, SupportEmail } from "@/components/PolicyPage";
import { SITE } from "@/lib/site";

export const metadata = { title: "Shipping Policy" };

export default function ShippingPage() {
  return (
    <PolicyPage title="Shipping Policy">
      <p>
        Thank you for shopping with <strong>Bewelz</strong>. Below you’ll find everything you need to know about how we
        ship your orders.
      </p>

      <h2>1. Order Processing Time</h2>
      <p>
        All orders are processed within <strong>1–3 business days</strong> (excluding weekends and holidays) after
        receiving your order confirmation email. You will receive another notification when your order has shipped.
      </p>
      <p>
        If we experience a high volume of orders or unexpected delays, shipments may be delayed slightly. We will
        contact you via email if there is a significant delay.
      </p>

      <h2>2. Shipping Rates &amp; Delivery Estimates</h2>
      <p>
        Home delivery is free on jewellery above Rs. {SITE.freeDeliveryAbovePkr.toLocaleString("en-PK")}. A delivery
        charge applies to other orders.
      </p>
      <table className="my-5 w-full text-left">
        <thead className="text-noir">
          <tr className="border-b border-edge">
            <th className="py-3">Location</th>
            <th className="py-3">Estimated delivery time</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-edge">
            <td className="py-3">Domestic</td>
            <td className="py-3">1–3 business days</td>
          </tr>
          <tr className="border-b border-edge">
            <td className="py-3">International</td>
            <td className="py-3">7–21 business days</td>
          </tr>
        </tbody>
      </table>
      <p>
        Delivery times are estimates and may vary due to customs, carrier delays, weather conditions, or peak seasons.
      </p>

      <h2>3. Shipping Confirmation &amp; Order Tracking</h2>
      <p>
        Once your order has shipped, you will receive a shipping confirmation email that includes your tracking number.
        Tracking information may take <strong>24–48 hours</strong> to update.
      </p>

      <h2>4. Customs, Duties &amp; Taxes (For International Orders)</h2>
      <p>
        Bewelz is not responsible for customs fees, import duties, taxes, or any additional charges applied once the
        package reaches your country. These charges are the customer’s responsibility.
      </p>

      <h2>5. Delayed, Lost, or Stolen Packages</h2>
      <p>
        Once an order has been handed over to the shipping carrier, Bewelz is not responsible for delays caused by the
        carrier. If your package is marked as delivered but you haven’t received it:
      </p>
      <ol>
        <li>Check around your delivery location</li>
        <li>Ask neighbours or household members</li>
        <li>Contact the shipping carrier directly</li>
      </ol>
      <p className="mt-4">
        If you still need help, contact us at <SupportEmail /> and we’ll do our best to assist.
      </p>

      <h2>6. Incorrect Shipping Addresses</h2>
      <p>
        Please make sure your shipping address is correct at checkout. We are not responsible for orders shipped to
        incorrectly provided addresses. If you notice a mistake, contact us immediately at <SupportEmail />. We cannot
        guarantee changes after an order has been processed.
      </p>

      <h2>7. Damaged Items in Transit</h2>
      <p>
        If your order arrives damaged, please contact us within <strong>48 hours</strong> of delivery at{" "}
        <SupportEmail /> with:
      </p>
      <ul>
        <li>Your order number</li>
        <li>Photos of the damaged item and packaging</li>
      </ul>
      <p className="mt-4">We will work with you to resolve the issue as quickly as possible.</p>

      <h2>8. Contact Us</h2>
      <p>
        If you have any questions about shipping, email us at <SupportEmail />.
      </p>
    </PolicyPage>
  );
}
