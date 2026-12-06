
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import api from "../../api/axios";

const initialItem = {
  item_name: "",
  description: "",
  quantity: "1",
  unit: "piece",
};

export default function RFQCreate() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    department_id: "",
    submission_deadline: "",
    required_delivery_date: "",
    terms_and_conditions: "",
  });

  const [items, setItems] = useState([{ ...initialItem }]);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function handleItemChange(index, event) {
    const { name, value } = event.target;

    setItems((previous) =>
      previous.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item
      )
    );
  }

  function addItem() {
    setItems((previous) => [...previous, { ...initialItem }]);
  }

  function removeItem(index) {
    if (items.length === 1) {
      toast.error("At least one item is required.");
      return;
    }

    setItems((previous) =>
      previous.filter((_, itemIndex) => itemIndex !== index)
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (form.title.trim().length < 3) {
      toast.error("Title must contain at least 3 characters.");
      return;
    }

    if (!form.submission_deadline) {
      toast.error("Please select a submission deadline.");
      return;
    }

    const invalidItem = items.some(
      (item) =>
        !item.item_name.trim() ||
        !item.unit.trim() ||
        !Number.isFinite(Number(item.quantity)) ||
        Number(item.quantity) <= 0
    );

    if (invalidItem) {
      toast.error("Enter a valid name, quantity, and unit for every item.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      department_id: form.department_id
        ? Number(form.department_id)
        : null,
      submission_deadline: new Date(
        form.submission_deadline
      ).toISOString(),
      required_delivery_date: form.required_delivery_date
        ? new Date(form.required_delivery_date).toISOString()
        : null,
      terms_and_conditions: form.terms_and_conditions.trim() || null,
      items: items.map((item) => ({
        item_name: item.item_name.trim(),
        description: item.description.trim() || null,
        quantity: item.quantity,
        unit: item.unit.trim(),
      })),
    };

    try {
      setLoading(true);
      const response = await api.post("/rfqs", payload);
      toast.success("RFQ created successfully!");
      navigate(`/rfqs/${response.data.id}`);
    } catch (error) {
      const detail = error.response?.data?.detail;
      toast.error(
        typeof detail === "string"
          ? detail
          : "Failed to create RFQ. Please check the entered details."
      );
      console.error("Create RFQ error:", error.response?.data || error);
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "block text-sm font-medium text-slate-700";

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <button
        type="button"
        onClick={() => navigate("/rfqs")}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to RFQs
      </button>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Create Request for Quotation
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add RFQ details, deadlines, and the items vendors need to quote.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-semibold text-slate-800">
            RFQ Details
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass}>
                RFQ Title <span className="text-red-500">*</span>
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={200}
                placeholder="e.g. Office Equipment Procurement"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                placeholder="Describe the procurement requirements"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Department ID</label>
              <input
                type="number"
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                min="1"
                placeholder="Optional department ID"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Submission Deadline <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                name="submission_deadline"
                value={form.submission_deadline}
                onChange={handleChange}
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Required Delivery Date</label>
              <input
                type="datetime-local"
                name="required_delivery_date"
                value={form.required_delivery_date}
                onChange={handleChange}
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass}>Terms and Conditions</label>
              <textarea
                name="terms_and_conditions"
                value={form.terms_and_conditions}
                onChange={handleChange}
                rows={4}
                placeholder="Enter procurement terms and conditions"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-800">
                Required Items
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Add at least one item to the RFQ.
              </p>
            </div>

            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
            >
              <Plus size={16} />
              Add Item
            </button>
          </div>

          <div className="space-y-5">
            {items.map((item, index) => (
              <div
                key={index}
                className="rounded-lg border border-slate-200 bg-slate-50 p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-semibold text-slate-700">
                    Item {index + 1}
                  </h3>

                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={15} />
                    Remove
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <label className={labelClass}>
                      Item Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="item_name"
                      value={item.item_name}
                      onChange={(event) => handleItemChange(index, event)}
                      required
                      maxLength={200}
                      placeholder="e.g. Laptop"
                      className={inputClass}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className={labelClass}>Item Description</label>
                    <textarea
                      name="description"
                      value={item.description}
                      onChange={(event) => handleItemChange(index, event)}
                      rows={2}
                      placeholder="Specifications or additional details"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="quantity"
                      value={item.quantity}
                      onChange={(event) => handleItemChange(index, event)}
                      required
                      min="0.01"
                      step="any"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Unit <span className="text-red-500">*</span>
                    </label>
                    <input
                      name="unit"
                      value={item.unit}
                      onChange={(event) => handleItemChange(index, event)}
                      required
                      maxLength={30}
                      placeholder="e.g. piece, box, kg"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate("/rfqs")}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating..." : "Create RFQ"}
          </button>
        </div>
      </form>
    </div>
  );
}
