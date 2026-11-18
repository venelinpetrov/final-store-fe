import type { SetupIntent } from '@stripe/stripe-js';

import type { CustomerPaymentMethod } from '../../types/payments';

import { Tag } from '../cacheTags';
import { finalStoreApi } from '../initApi';

const paymentApi = finalStoreApi.injectEndpoints({
    endpoints: (build) => ({
        getPaymentMethods: build.query<CustomerPaymentMethod[], void>({
            query: () => ({
                url: '/customer-payment-methods',
                method: 'GET',
            }),
            providesTags: [{ type: Tag.PAYMENT_METHOD, id: 'list' }],
        }),

        createSetupIntent: build.mutation<SetupIntent, void>({
            query: () => ({
                url: '/customer-payment-methods/create-setup-intent',
                method: 'POST',
            }),
        }),

        savePaymentMethod: build.mutation<void, { setupIntentId: string }>({
            query: (body) => ({
                url: '/customer-payment-methods',
                method: 'POST',
                body,
            }),
            invalidatesTags: (_res, err) => (err ? [] : [{ type: Tag.PAYMENT_METHOD, id: 'list' }]),
        }),

        deletePaymentMethod: build.mutation<void, { methodId: number }>({
            query: ({ methodId }) => ({
                url: `/customer-payment-methods/${methodId}`,
                method: 'DELETE',
            }),
            invalidatesTags: (_res, err) => (err ? [] : [{ type: Tag.PAYMENT_METHOD, id: 'list' }]),
        }),
    }),
});

export const {
    useGetPaymentMethodsQuery,
    useCreateSetupIntentMutation,
    useSavePaymentMethodMutation,
    useDeletePaymentMethodMutation,
} = paymentApi;

export default paymentApi;
