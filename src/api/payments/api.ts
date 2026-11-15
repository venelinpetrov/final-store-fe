import type { SetupIntent } from '@stripe/stripe-js';

import type { CustomerPaymentMethod } from '../../types/payments';

import { finalStoreApi } from '../initApi';

const paymentApi = finalStoreApi.injectEndpoints({
    endpoints: (build) => ({
        getPaymentMethods: build.query<CustomerPaymentMethod[], void>({
            query: () => ({
                url: '/customer-payment-methods',
                method: 'GET',
            }),
        }),
        createSetupIntent: build.mutation<SetupIntent, void>({
            query: () => ({
                url: '/customer-payment-methods/create-setup-intent',
                method: 'POST',
            }),
        }),
        savePaymentMethod: build.mutation<void, { setupIntentId: string }>({
            query: (body) => ({
                url: '/customer-payment-methods/save-payment-method',
                method: 'POST',
                body,
            }),
            // invalidatesTags: ['PaymentMethods'],
        }),
    }),
});

export const {
    useGetPaymentMethodsQuery,
    useCreateSetupIntentMutation,
    useSavePaymentMethodMutation,
} = paymentApi;

export default paymentApi;
