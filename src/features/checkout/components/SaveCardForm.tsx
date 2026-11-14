import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useState, type SubmitEventHandler } from 'react';

export const SaveCardForm = () => {
    const stripe = useStripe();
    const elements = useElements();

    const [, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = async (e) => {
        e.preventDefault();

        if (!stripe || !elements || loading) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const { error, setupIntent } = await stripe.confirmSetup({
                elements,
                redirect: 'if_required',
            });

            if (error) {
                setError(error.message ?? 'Unable to save card.');
                return;
            }

            if (!setupIntent || typeof setupIntent.payment_method !== 'string') {
                throw new Error('Invalid payment method.');
            }

            const response = await fetch('/api/save-payment-method', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    paymentMethodId: setupIntent.payment_method,
                }),
            });

            if (!response.ok) {
                throw new Error('Unable to save payment method.');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <PaymentElement />

            {/* {error && <div role="alert">{error}</div>}

            <button type="submit" disabled={!stripe || !elements || loading}>
                {loading ? 'Saving...' : 'Save Card'}
            </button> */}
        </form>
    );
};
