import { useEffect, useState } from "react";
import api from "../../services/api";

function Organizations() {
  const [organizations, setOrganizations] = useState([]);

  const [formData, setFormData] = useState({
    organization_name: "",
    subscription_plan: "",
  });

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    try {
      const response = await api.get("/organizations/");
      setOrganizations(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const createOrganization = async (e) => {
    e.preventDefault();

    try {
      await api.post("/organizations/", formData);

      alert("Organization Created");

      setFormData({
        organization_name: "",
        subscription_plan: "",
      });

      fetchOrganizations();
    } catch (error) {
      console.log(error);
      console.log(error.response);

      alert(error.response?.data?.detail || error.message);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Organizations</h2>

      <form onSubmit={createOrganization}>
        <input
          type="text"
          name="organization_name"
          placeholder="Organization Name"
          value={formData.organization_name}
          onChange={handleChange}
        />

        <br />
        <br />

        <input
          type="text"
          name="subscription_plan"
          placeholder="Subscription Plan"
          value={formData.subscription_plan}
          onChange={handleChange}
        />

        <br />
        <br />

        <button type="submit">
          Create Organization
        </button>
      </form>

      <hr />

      <h3>Organization List</h3>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Plan</th>
          </tr>
        </thead>

        <tbody>
          {organizations.map((org) => (
            <tr key={org.id}>
              <td>{org.id}</td>
              <td>{org.organization_name}</td>
              <td>{org.subscription_plan}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Organizations;