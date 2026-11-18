import { Button, HStack, RadioCard, Stack } from '@chakra-ui/react';
import { useEffect, useMemo, useState } from 'react';

import type { Id } from '../../../types/common/identifier';
import type { CustomerPaymentMethod } from '../../../types/payments';

import {
    useDeletePaymentMethodMutation,
    useGetPaymentMethodsQuery,
} from '../../../api/payments/api';
import { PaymentProvider } from '../../../components/common/PaymentProvider';
import { SaveCardForm } from './SaveCardForm';

export interface PaymentFormProps {
    onPaymentMethodChange: (value: CustomerPaymentMethod) => void;
}

export const PaymentForm = ({ onPaymentMethodChange }: PaymentFormProps) => {
    const { data: paymentMethods, isLoading } = useGetPaymentMethodsQuery();
    const [deleteMethod, { isLoading: isDeleteMethodLoading }] = useDeletePaymentMethodMutation();

    const [selectedMethodId, setSelectedMethodId] = useState<Id | null>(null);

    const paymentMethodsMap = useMemo(() => {
        return (paymentMethods ?? []).reduce<Record<Id, CustomerPaymentMethod>>(
            (acc, paymentMethod) => {
                acc[paymentMethod.methodId] = paymentMethod;
                return acc;
            },
            {},
        );
    }, [paymentMethods]);

    const handleDeleteMethod = async (methodId: number) => {
        await deleteMethod({ methodId }).unwrap();
    };

    const paymentMethod =
        paymentMethodsMap[selectedMethodId ?? paymentMethods?.[0]?.methodId ?? -1] ?? null;

    useEffect(() => {
        if (paymentMethods?.length && selectedMethodId === null) {
            onPaymentMethodChange(paymentMethods[0]);
        }
    }, [paymentMethods, selectedMethodId, onPaymentMethodChange]);

    return isLoading ? (
        <>Loading...</>
    ) : (
        <Stack gap={4}>
            <RadioCard.Root
                value={String(paymentMethod?.methodId)}
                onValueChange={(e) => {
                    const methodId = paymentMethodsMap[Number(e.value)].methodId;
                    setSelectedMethodId(methodId);
                    onPaymentMethodChange(paymentMethodsMap[methodId]);
                }}
            >
                <RadioCard.Label>Select payment method</RadioCard.Label>
                <HStack align="stretch">
                    {paymentMethods?.map((paymentMethod) => (
                        <RadioCard.Item
                            key={paymentMethod.methodId}
                            value={String(paymentMethod.methodId)}
                            style={{ maxWidth: '33%' }}
                        >
                            <RadioCard.ItemHiddenInput />
                            <RadioCard.ItemControl>
                                <RadioCard.ItemContent>
                                    <RadioCard.ItemText>
                                        {paymentMethod.cardBrand}
                                    </RadioCard.ItemText>
                                    <RadioCard.ItemDescription>
                                        ****{paymentMethod.last4}, Exp: {paymentMethod.expMonth} /{' '}
                                        {paymentMethod.expYear}
                                    </RadioCard.ItemDescription>
                                    <Button
                                        size="xs"
                                        colorPalette="red"
                                        style={{ marginTop: 8 }}
                                        disabled={isDeleteMethodLoading}
                                        onClick={() => handleDeleteMethod(paymentMethod.methodId)}
                                    >
                                        Delete
                                    </Button>
                                </RadioCard.ItemContent>
                                <RadioCard.ItemIndicator />
                            </RadioCard.ItemControl>
                        </RadioCard.Item>
                    ))}
                </HStack>
            </RadioCard.Root>

            <PaymentProvider>
                <SaveCardForm />
            </PaymentProvider>
        </Stack>
    );
};
