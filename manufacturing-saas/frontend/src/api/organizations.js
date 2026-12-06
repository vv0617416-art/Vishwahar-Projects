
import api from "./axios";

export const getOrganizations = async () => {
  const response = await api.get("/organizations/");
  return response.data;
};

export const createOrganization = async (organizationData) => {
  const response = await api.post(
    "/organizations/",
    organizationData
  );
  return response.data;
};

export const getOrganization = async (organizationId) => {
  const response = await api.get(
    `/organizations/${organizationId}`
  );
  return response.data;
};

export const createOrganizationAdmin = async (
  organizationId,
  adminData
) => {
  const response = await api.post(
    `/organizations/${organizationId}/admins`,
    adminData
  );
  return response.data;
};
