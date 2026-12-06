import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import MainLayout from "../../layouts/MainLayout";
import {
  uploadPropertyImage,
  getPropertyImages,
  deletePropertyImage,
} from "../../services/propertyService";

const PropertyImages = () => {
  const { id } = useParams();

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [images, setImages] = useState([]);

  useEffect(() => {
    loadImages();
  }, []);

  const loadImages = async () => {
    try {
      const response = await getPropertyImages(id);
      setImages(response.data);
    } catch (error) {
      console.error("Load Images Error:", error);
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const handleUpload = async () => {
    if (!file) {
      alert("Please select an image.");
      return;
    }

    try {
      await uploadPropertyImage(id, file);

      alert("Image Uploaded Successfully");

      setFile(null);
      setPreview(null);

      loadImages();

    } catch (error) {
      console.error("Upload Error:", error);

      alert(
        error.response?.data?.detail ||
        "Image Upload Failed"
      );
    }
  };

  const handleDelete = async (imageId) => {
    if (!window.confirm("Delete this image?")) return;

    try {
      await deletePropertyImage(imageId);

      alert("Image Deleted Successfully");

      loadImages();

    } catch (error) {
      console.error("Delete Error:", error);

      alert(
        error.response?.data?.detail ||
        "Delete Failed"
      );
    }
  };

  return (
    <MainLayout>
      <h1 className="text-3xl font-bold mb-6">
        Property Images
      </h1>

      <div className="bg-white rounded-lg shadow p-6">

        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
        />

        {preview && (
          <img
            src={preview}
            alt="Preview"
            className="w-64 h-64 object-cover border rounded mt-4"
          />
        )}

        <button
          onClick={handleUpload}
          className="mt-4 bg-blue-600 text-white px-5 py-2 rounded hover:bg-blue-700"
        >
          Upload Image
        </button>

      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

        {images.map((image) => (
          <div
            key={image.id}
            className="bg-white rounded-lg shadow p-4"
          >
            <img
              src={image.image_url}
              alt="Property"
              className="w-full h-52 object-cover rounded"
            />

            <button
              onClick={() => handleDelete(image.id)}
              className="mt-4 bg-red-600 text-white px-4 py-2 rounded w-full hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        ))}

      </div>

    </MainLayout>
  );
};

export default PropertyImages;