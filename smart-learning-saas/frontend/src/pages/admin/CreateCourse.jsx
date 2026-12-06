import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";

function CreateCourse() {
  const navigate = useNavigate();

  const [organizations, setOrganizations] = useState([]);

  const [formData, setFormData] = useState({
    organization_id: "",
    title: "",
    description: "",
    instructor: "",
    duration: "",
    price: "",
    image_url: "",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const res = await api.get("/organizations/");
      setOrganizations(res.data);
    } catch {
      toast.error("Failed to load organizations");
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const uploadImage = async () => {
    if (!image) return "";

    const data = new FormData();
    data.append("file", image);

    const res = await api.post(
      "/courses/upload-image",
      data,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return res.data.image_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      let imageUrl = "";

      if (image) {
        imageUrl = await uploadImage();
      }

      await api.post("/courses/", {
        organization_id: Number(formData.organization_id),
        title: formData.title,
        description: formData.description,
        instructor: formData.instructor,
        duration: formData.duration,
        price: Number(formData.price),
        image_url: imageUrl,
      });

      toast.success("Course Created Successfully");

      navigate("/courses");
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to create course"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto bg-white shadow rounded-xl p-8">

      <h1 className="text-3xl font-bold mb-8">
        Create Course
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        <div>
          <label className="font-medium">
            Organization
          </label>

          <select
            name="organization_id"
            value={formData.organization_id}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          >
            <option value="">
              Select Organization
            </option>

            {organizations.map((org) => (
              <option
                key={org.id}
                value={org.id}
              >
                {org.organization_name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-medium">
            Course Title
          </label>

          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Description
          </label>

          <textarea
            rows="4"
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Instructor
          </label>

          <input
            type="text"
            name="instructor"
            value={formData.instructor}
            onChange={handleChange}
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Duration
          </label>

          <input
            type="text"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            placeholder="30 Days"
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Price
          </label>

          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            required
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <div>
          <label className="font-medium">
            Course Image
          </label>

          <input
            type="file"
            accept="image/*"
            onChange={(e) =>
              setImage(e.target.files[0])
            }
            className="w-full border rounded-lg p-3 mt-1"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold"
        >
          {loading
            ? "Creating..."
            : "Create Course"}
        </button>

      </form>

    </div>
  );
}

export default CreateCourse;