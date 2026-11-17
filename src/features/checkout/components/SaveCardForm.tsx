import { Button, Stack } from '@chakra-ui/react';
import { PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { useState, type SubmitEventHandler } from 'react';

import { useSavePaymentMethodMutation } from '../../../api/payments/api';

export const SaveCardForm = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [savePaymentMethod] = useSavePaymentMethodMutation();

    const [error, setError] = useState<string | null>(null);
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

            if (setupIntent?.status !== 'succeeded') {
                setError('Card setup was not successful.');
                return;
            }

            await savePaymentMethod({
                setupIntentId: setupIntent.id,
            }).unwrap();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unable to save payment method.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <Stack gap={4}>
                <PaymentElement />

                {error && <div role="alert">{error}</div>}

                <Button type="submit" disabled={!stripe || !elements || loading}>
                    {loading ? 'Saving...' : 'Save Card'}
                </Button>
            </Stack>
        </form>
    );
};
