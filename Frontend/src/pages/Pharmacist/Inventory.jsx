import React, { useContext, useEffect, useState } from 'react'
import { PharmacistContext } from '../../context/PharmacistContext'
import { toast } from 'react-toastify'

const Inventory = () => {
  const { pToken, getInventory, inventory, updateStock } =
    useContext(PharmacistContext)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (pToken) {
      ;(async () => {
        await getInventory()
        setLoading(false)
      })()
    }
  }, [pToken, getInventory])

  const handleStockChange = async (id, delta) => {
    await updateStock(id, delta)
    toast.success('Stock updated')
    await getInventory()
  }

  if (loading) {
    return <div className="text-center py-10 text-gray-600">Loading...</div>
  }

  return (
    <div className="m-5 max-w-6xl mx-auto space-y-4">
      <h1 className="text-2xl font-semibold text-gray-800">Inventory</h1>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <div className="grid grid-cols-[2fr_1fr_1fr] gap-4 px-6 py-3 bg-gray-50 border-b sticky top-0">
          <span className="text-sm font-medium text-gray-600">Medicine</span>
          <span className="text-sm font-medium text-gray-600">Quantity</span>
          <span className="text-sm font-medium text-gray-600">Actions</span>
        </div>
        {inventory.map((item) => (
          <div
            key={item._id}
            className="grid grid-cols-[2fr_1fr_1fr] gap-4 px-6 py-4 items-center hover:bg-gray-50 transition"
          >
            <span className="text-gray-700">{item.name}</span>
            <span className="text-gray-700">{item.quantity}</span>
            <div className="flex space-x-2">
              <button
                onClick={() => handleStockChange(item._id, 1)}
                className="px-2 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition text-xs"
              >
                +1
              </button>
              <button
                onClick={() => handleStockChange(item._id, -1)}
                className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition text-xs"
              >
                -1
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
)
}
export default Inventory
