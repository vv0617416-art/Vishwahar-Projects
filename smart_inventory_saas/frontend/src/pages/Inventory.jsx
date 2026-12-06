
import { useEffect, useState } from 'react'
import {
  Boxes,
  RefreshCw,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  PackagePlus,
  AlertCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import api from '../services/api'

const emptyProduct = {
  name: '',
  sku: '',
  category: '',
  price: '',
  available_stock: '0',
  reorder_threshold: '10',
}

export default function Inventory() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [modal, setModal] = useState('')
  const [selectedProduct, setSelectedProduct] = useState(null)
  const [form, setForm] = useState(emptyProduct)
  const [stockChange, setStockChange] = useState('')
  const [stockReason, setStockReason] = useState('Stock adjustment')

  async function loadProducts() {
    setLoading(true)

    try {
      const response = await api.get('/inventory/products')
      const data = response.data
      setProducts(Array.isArray(data) ? data : data?.items ?? [])
    } catch (error) {
      console.error('Inventory API error:', error)
      toast.error(error.response?.data?.detail || 'Unable to load products')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  function openAddModal() {
    setSelectedProduct(null)
    setForm(emptyProduct)
    setModal('add')
  }

  function openEditModal(product) {
    setSelectedProduct(product)
    setForm({
      name: product.name ?? '',
      sku: product.sku ?? '',
      category: product.category ?? '',
      price: String(product.price ?? ''),
      available_stock: String(product.available_stock ?? 0),
      reorder_threshold: String(product.reorder_threshold ?? 10),
    })
    setModal('edit')
  }

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  async function saveProduct(event) {
    event.preventDefault()
    setSaving(true)

    const payload = {
      name: form.name.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      reorder_threshold: Number(form.reorder_threshold),
    }

    if (
      !payload.name ||
      !payload.category ||
      !Number.isFinite(payload.price) ||
      payload.price < 0 ||
      !Number.isInteger(payload.reorder_threshold) ||
      payload.reorder_threshold < 0
    ) {
      toast.error('Please enter valid product details')
      setSaving(false)
      return
    }

    try {
      if (modal === 'add') {
        if (!form.sku.trim()) {
          toast.error('SKU is required')
          setSaving(false)
          return
        }

        const stock = Number(form.available_stock)

        if (!Number.isInteger(stock) || stock < 0) {
          toast.error('Available stock must be a non-negative integer')
          setSaving(false)
          return
        }

        await api.post('/inventory/products', {
          ...payload,
          sku: form.sku.trim(),
          available_stock: stock,
        })

        toast.success('Product added successfully')
      } else {
        await api.put(
          `/inventory/products/${selectedProduct.id}`,
          payload,
        )
        toast.success('Product updated successfully')
      }

      setModal('')
      await loadProducts()
    } catch (error) {
      console.error('Save product error:', error)
      toast.error(error.response?.data?.detail || 'Unable to save product')
    } finally {
      setSaving(false)
    }
  }

  async function deleteProduct(product) {
    const confirmed = window.confirm(
      `Delete "${product.name}"? This will remove it from the active inventory list.`,
    )

    if (!confirmed) return

    try {
      await api.delete(`/inventory/products/${product.id}`)
      toast.success('Product deleted successfully')
      await loadProducts()
    } catch (error) {
      console.error('Delete product error:', error)
      toast.error(error.response?.data?.detail || 'Unable to delete product')
    }
  }

  function openStockModal(product) {
    setSelectedProduct(product)
    setStockChange('')
    setStockReason('Stock adjustment')
    setModal('stock')
  }

  async function adjustStock(event) {
    event.preventDefault()

    const quantity = Number(stockChange)

    if (!Number.isInteger(quantity) || quantity === 0) {
      toast.error('Enter a non-zero whole number')
      return
    }

    if (!stockReason.trim()) {
      toast.error('Please provide a reason')
      return
    }

    setSaving(true)

    try {
      await api.post(
        `/inventory/products/${selectedProduct.id}/stock`,
        {
          quantity_change: quantity,
          reason: stockReason.trim(),
        },
      )

      toast.success('Stock adjusted successfully')
      setModal('')
      await loadProducts()
    } catch (error) {
      console.error('Stock adjustment error:', error)
      toast.error(error.response?.data?.detail || 'Unable to adjust stock')
    } finally {
      setSaving(false)
    }
  }

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase()

    return [
      product.name,
      product.sku,
      product.category,
    ].some((value) => String(value ?? '').toLowerCase().includes(term))
  })

  return (
    <main className="mx-auto max-w-7xl">
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
            <Boxes size={25} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Inventory</h1>
            <p className="mt-2 text-slate-500">
              Manage products and monitor available stock.
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={loadProducts}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={17} />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      <section className="mb-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total Products</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {loading ? '...' : products.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Products in Search</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {filteredProducts.length}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Product List</h2>
            <p className="mt-1 text-sm text-slate-500">
              Search by name, SKU or category.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-lg border border-slate-300 px-3">
            <Search size={18} className="text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products..."
              className="w-full py-2.5 text-sm outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">SKU</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Price</th>
                <th className="px-5 py-4">Stock</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const stock = Number(product.available_stock ?? 0)
                const isLow = stock <= Number(product.reorder_threshold ?? 10)

                return (
                  <tr key={product.id} className="border-t hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {product.name}
                    </td>
                    <td className="px-5 py-4 text-slate-600">{product.sku}</td>
                    <td className="px-5 py-4 text-slate-600">
                      {product.category}
                    </td>
                    <td className="px-5 py-4">
                      ₹{Number(product.price).toLocaleString('en-IN')}
                    </td>
                    <td className="px-5 py-4 font-semibold">{stock}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {isLow ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          title="Edit product"
                          onClick={() => openEditModal(product)}
                          className="rounded-lg border p-2 text-blue-700 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          title="Adjust stock"
                          onClick={() => openStockModal(product)}
                          className="rounded-lg border p-2 text-green-700 hover:bg-green-50"
                        >
                          <PackagePlus size={16} />
                        </button>
                        <button
                          title="Delete product"
                          onClick={() => deleteProduct(product)}
                          className="rounded-lg border p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {!loading && filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <AlertCircle className="mx-auto text-slate-400" size={28} />
                    <p className="mt-3 text-slate-600">No products found.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <section className="my-6 w-full max-w-xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <h2 className="text-xl font-bold text-slate-900">
                {modal === 'add'
                  ? 'Add Product'
                  : modal === 'edit'
                    ? 'Edit Product'
                    : 'Adjust Stock'}
              </h2>
              <button
                onClick={() => setModal('')}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X size={20} />
              </button>
            </div>

            {modal === 'stock' ? (
              <form onSubmit={adjustStock} className="space-y-5 p-5">
                <p className="text-sm text-slate-600">
                  Product: <strong>{selectedProduct?.name}</strong>
                  {' · '}Current stock: {selectedProduct?.available_stock}
                </p>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Quantity change (+ to add, - to remove)
                  </label>
                  <input
                    type="number"
                    step="1"
                    required
                    value={stockChange}
                    onChange={(event) => setStockChange(event.target.value)}
                    className="w-full rounded-lg border px-3 py-2.5"
                    placeholder="e.g. 10 or -2"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Reason
                  </label>
                  <input
                    value={stockReason}
                    onChange={(event) => setStockReason(event.target.value)}
                    maxLength={200}
                    required
                    className="w-full rounded-lg border px-3 py-2.5"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Update Stock'}
                </button>
              </form>
            ) : (
              <form onSubmit={saveProduct} className="space-y-4 p-5">
                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Product Name
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={updateField}
                    required
                    maxLength={150}
                    className="w-full rounded-lg border px-3 py-2.5"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    SKU
                  </label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={updateField}
                    required={modal === 'add'}
                    disabled={modal === 'edit'}
                    maxLength={80}
                    className="w-full rounded-lg border px-3 py-2.5 disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Category
                  </label>
                  <input
                    name="category"
                    value={form.category}
                    onChange={updateField}
                    required
                    maxLength={100}
                    className="w-full rounded-lg border px-3 py-2.5"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-semibold">
                      Price (₹)
                    </label>
                    <input
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={updateField}
                      min="0"
                      step="0.01"
                      required
                      className="w-full rounded-lg border px-3 py-2.5"
                    />
                  </div>

                  {modal === 'add' && (
                    <div>
                      <label className="mb-1 block text-sm font-semibold">
                        Initial Stock
                      </label>
                      <input
                        type="number"
                        name="available_stock"
                        value={form.available_stock}
                        onChange={updateField}
                        min="0"
                        step="1"
                        required
                        className="w-full rounded-lg border px-3 py-2.5"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-semibold">
                    Reorder Threshold
                  </label>
                  <input
                    type="number"
                    name="reorder_threshold"
                    value={form.reorder_threshold}
                    onChange={updateField}
                    min="0"
                    step="1"
                    required
                    className="w-full rounded-lg border px-3 py-2.5"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? 'Saving...'
                    : modal === 'add'
                      ? 'Create Product'
                      : 'Save Changes'}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
