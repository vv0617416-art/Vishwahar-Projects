import api from "./api";

export const createCheckoutSession = async (
  registrationId
) => {
  const response = await api.post(
    `/payments/create-checkout-session/${registrationId}`
  );

  return response.data;
};

export const getPayment = async (
  registrationId
) => {
  const response = await api.get(
    `/payments/${registrationId}`
  );

  return response.data;
};