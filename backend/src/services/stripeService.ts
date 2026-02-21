import Stripe from 'stripe';
import { execute, query } from '../db/index.js';
import { STRIPE_SECRET_KEY, STRIPE_PRO_PRICE_ID, STRIPE_WEBHOOK_SECRET, FRONTEND_URL } from '../config.js';

const stripe = new Stripe(STRIPE_SECRET_KEY, {
    apiVersion: '2024-12-18.acacia' as any,
});

export const createCheckoutSession = async (userId: number, email: string) => {
    const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
            {
                price: STRIPE_PRO_PRICE_ID,
                quantity: 1,
            },
        ],
        mode: 'subscription',
        success_url: `${FRONTEND_URL}/account?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${FRONTEND_URL}/account`,
        customer_email: email,
        metadata: {
            userId: userId.toString(),
        },
    });

    return session;
};

export const handleWebhook = async (body: any, signature: string) => {
    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            STRIPE_WEBHOOK_SECRET
        );
    } catch (err: any) {
        throw new Error(`Webhook Error: ${err.message}`);
    }

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.metadata?.userId;
            const stripeCustomerId = session.customer as string;
            const stripeSubscriptionId = session.subscription as string;

            if (userId) {
                await execute(
                    'UPDATE users SET subscription_tier = "pro", stripe_customer_id = ? WHERE id = ?',
                    [stripeCustomerId, userId]
                );
                console.log(`User ${userId} upgraded to PRO`);
            }
            break;
        }
        case 'customer.subscription.deleted': {
            const subscription = event.data.object as Stripe.Subscription;
            const stripeCustomerId = subscription.customer as string;

            await execute(
                'UPDATE users SET subscription_tier = "free" WHERE stripe_customer_id = ?',
                [stripeCustomerId]
            );
            console.log(`Customer ${stripeCustomerId} subscription deleted - downgraded to free`);
            break;
        }
    }

    return event;
};
