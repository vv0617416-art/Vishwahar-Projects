import api from "../api/api";

// Get All Properties
export const getProperties = async () => {
  return await api.get("/properties/", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Create Property
export const createProperty = async (data) => {
  return await api.post("/properties/", data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Update Property
export const updateProperty = async (id, data) => {
  return await api.put(`/properties/${id}`, data, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Delete Property
export const deleteProperty = async (id) => {
  return await api.delete(`/properties/${id}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

// Upload Property Image
export const uploadPropertyImage = async (propertyId, file) => {
  const formData = new FormData();

  // Backend expects field name "image"
  formData.append("image", file, file.name);

  console.log("Selected File:", file);
  console.log("FormData Image:", formData.get("image"));

  return await api.post(
    `/properties/${propertyId}/upload-image`,
    formData,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
      transformRequest: [(data) => data],
    }
  );
};

// Get Property Images
export const getPropertyImages = async (propertyId) => {
  return await api.get(
    `/properties/${propertyId}/images`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};

// Delete Property Image
export const deletePropertyImage = async (imageId) => {
  return await api.delete(
    `/properties/images/${imageId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};