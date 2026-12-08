import { PaymentResult } from "@shared/payments/PaymentResult";
export default async function Page({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  return <PaymentResult key={orderId} orderId={orderId} />;
}
