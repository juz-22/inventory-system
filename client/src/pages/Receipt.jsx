import { useParams } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { useCurrency } from "../context/CurrencyContext";
import { apiRequest } from "../services/api/apiClient";

function Receipt() {
  const { receiptNumber } = useParams();

  const [sale, setSale] = useState(null);

  const [loading, setLoading] = useState(true);
  const { formatCurrency } = useCurrency();

  const fetchReceipt = useCallback(async () => {
    try {
      setSale(await apiRequest(`/sales/receipt/${receiptNumber}`));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [receiptNumber]);

  useEffect(() => {
    fetchReceipt();
  }, [fetchReceipt]);

  if (loading) {
    return (
      <div className="text-center py-20">
        Loading receipt...
      </div>
    );
  }

  if (!sale) {
    return (
      <div className="text-center py-20">
        Receipt not found.
      </div>
    );
  }

  const receiptItems = sale.items || [sale];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">

        <h1 className="text-3xl font-bold mb-8">
          InventorySys Receipt
        </h1>

        <div className="space-y-4">

          <p>
            <strong>Receipt Number:</strong>{" "}
            {sale.receiptNumber}
          </p>

          <div>
            <strong>Items:</strong>
            <div className="mt-3 space-y-3">
              {receiptItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3"
                >
                  <div>
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-sm text-slate-400">
                      {item.quantity} x {formatCurrency(item.unitPrice)}
                    </p>
                  </div>
                  <p className="font-semibold">
                    {formatCurrency(item.totalAmount)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <p>
            <strong>Total:</strong>{" "}
            {formatCurrency(sale.totalAmount)}
          </p>

          <p>
            <strong>Payment:</strong>{" "}
            {sale.paymentMethod}
          </p>

          <p>
            <strong>Date:</strong>{" "}
            {new Date(
              sale.createdAt
            ).toLocaleString()}
          </p>

        </div>

        <button
          onClick={() => window.print()}
          className="mt-8 w-full bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-3 rounded-xl"
        >
          🖨 Print Receipt
        </button>

      </div>
    </div>
  );
}

export default Receipt;