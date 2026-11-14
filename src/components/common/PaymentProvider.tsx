import { Elements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState, type PropsWithChildren } from 'react';

import { useCreateSetupIntentMutation } from '../../api/payments/api';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

export const PaymentProvider = ({ children }: PropsWithChildren) => {
    const [createSetupIntent] = useCreateSetupIntentMutation();
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const initialize = async () => {
            try {
                const data = await createSetupIntent().unwrap();

                if (!data.client_secret) {
                    throw new Error('Missing client secret');
                }

                if (!cancelled) {
                    setClientSecret(data.client_secret);
                }
            } catch {
                if (!cancelled) {
                    setError(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        initialize();

        return () => {
            cancelled = true;
        };
    }, [createSetupIntent]);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (error || !clientSecret) {
        return <div>Unable to initialize payment.</div>;
    }

    return (
        <Elements stripe={stripePromise} options={{ clientSecret }}>
            {children}
        </Elements>
    );
};
