import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY); // Храним ключ безопасно в переменных окружения

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { plan } = req.body;

  // Конфигурация планов и цен
  const plans = {
    subscription: { amount: 10, guests: "0" },
    "2persons": { amount: 849, guests: "2" },
    "4persons": { amount: 1699, guests: "4" },
    "6persons": { amount: 2549, guests: "6" },
    "10persons": { amount: 3399, guests: "10" },
  };

  const data = plans[plan];
  if (!data) return res.status(400).json({ error: "Invalid plan" });

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "pln",
            product_data: { name: ${plan} reservation },
            unit_amount: data.amount * 100, // конвертация в гроши
          },
          quantity: 1,
        },
      ],
      success_url: "https://tawernasmiejska.com/success", // ← замени на свой домен
      cancel_url: "https://tawernasmiejska.com/cancel",
      metadata: {
        deposit_amount: data.amount.toString(),
        guests: data.guests,
        reservation_date: "2025-06-13",
        restaurant: "Tawerna Miejska",
        type: "reservation-deposit",
      },
    });

    res.status(200).json({ id: session.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}