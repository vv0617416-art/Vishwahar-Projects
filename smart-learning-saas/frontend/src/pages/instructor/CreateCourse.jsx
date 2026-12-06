import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";

const CreateCourse = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    organization_id: "",
    title: "",
    description: "",
    instructor: "",
    duration: "",
    price: "",
    image_url: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ===========================
  // Upload Image to Cloudinary
  // ===========================
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];

    if (!file) return;

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const imageData = new FormData();
      imageData.append("file", file);

      const res = await axios.post(
        "http://127.0.0.1:8000/courses/upload-image",
        imageData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setFormData((prev) => ({
        ...prev,
        image_url: res.data.image_url,
      }));

      toast.success("Image uploaded successfully");
    } catch (err) {
      console.error(err);
      toast.error("Image upload failed");
    } finally {
      setLoading(false);
    }
  };

  // ===========================
  // Create Course
  // ===========================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:8000/courses/",
        {
          organization_id: Number(formData.organization_id),
          title: formData.title,
          description: formData.description,
          instructor: formData.instructor,
          duration: formData.duration,
          price: Number(formData.price),
          image_url: formData.image_url,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("Course created successfully");
      navigate("/instructor/courses");
    } catch (err) {
      console.error(err);
      toast.error("Failed to create course");
    }
  };
    return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow mt-8">
      <h2 className="text-2xl font-bold mb-6">Create Course</h2>

      <form onSubmit={handleSubmit} className="space-y-4">

        <div>
          <label className="block font-medium mb-1">
            Organization ID
          </label>
          <input
            type="number"
            name="organization_id"
            value={formData.organization_id}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Course Title
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded p-2"
            rows="4"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Instructor
          </label>
          <input
            type="text"
            name="instructor"
            value={formData.instructor}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Duration
          </label>
          <input
            type="text"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            className="w-full border rounded p-2"
            placeholder="10 Hours"
            required
          />
        </div>

        <div>
          <label className="block font-medium mb-1">
            Price
          </label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className="w-full border rounded p-2"
            required
          />
        </div>

        {/* Upload Image */}
        <div>
          <label className="block font-medium mb-2">
            Course Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="w-full border rounded p-2"
          />

          {loading && (
            <p className="text-blue-600 mt-2">
              Uploading image...
            </p>
          )}

          {formData.image_url && (
            <div className="mt-4">
              <img
                src={formData.image_url}
                alt="Course Preview"
                className="w-64 h-40 object-cover rounded-lg border"
              />
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded disabled:bg-gray-400"
        >
          {loading ? "Uploading..." : "Create Course"}
        </button>

      </form>
    </div>
  );
};

export default CreateCourse;