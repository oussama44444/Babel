"use client"

import { useContext } from "react"
import { useState } from "react"
import { PurchaseContext } from "../../contexts/PurchaseContext"

const PurchaseManagement = () => {
  const {
    purchases,
    loading,
    error,
    fetchPurchases,
    updatePaymentStatusToContext,
    purchasePagination,
    setPurchasePagination,
  } = useContext(PurchaseContext)
  const [showPopup, setShowPopup] = useState(false)
  const [shortId, setShortId] = useState("")
  const [searchName, setSearchName] = useState("")
  const [status, setStatus] = useState("")

  const page = purchasePagination.page || 1
  const pageSize = purchasePagination.limit || 10

  const handlePageChange = async (newPage) => {
    await fetchPurchases({ page: newPage, limit: pageSize, shortId, name: searchName, status })
    setPurchasePagination((prev) => ({ ...prev, page: newPage }))
  }

  const handleStatusChange = async (purchaseId, newStatus) => {
    try {
      await updatePaymentStatusToContext(purchaseId, newStatus)
      setShowPopup(true)
      setTimeout(() => setShowPopup(false), 2500)
    } catch (err) {
      alert("Erreur lors de la mise à jour du statut")
    }
  }

  return (
    <div className="min-h-screen py-4 sm:py-8 relative">
      {showPopup && (
        <div className="fixed top-6 right-6 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 font-medium">
          Statut de la commande mis à jour !
        </div>
      )}

      <div className="mb-6">
        <h2 className="font-semibold text-xl sm:text-2xl">Gestion des commandes</h2>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Numéro de commande"
          value={shortId}
          onChange={async (e) => {
            setShortId(e.target.value)
            await fetchPurchases({ page: 1, limit: pageSize, shortId: e.target.value, name: searchName, status })
            setPurchasePagination((prev) => ({ ...prev, page: 1 }))
          }}
          className="w-full sm:w-auto sm:min-w-[180px] p-2 sm:p-3 rounded-lg border border-gray-300 bg-white text-sm"
        />
        <input
          type="text"
          placeholder="Recherche par nom"
          value={searchName}
          onChange={async (e) => {
            setSearchName(e.target.value)
            await fetchPurchases({ page: 1, limit: pageSize, shortId, name: e.target.value, status })
            setPurchasePagination((prev) => ({ ...prev, page: 1 }))
          }}
          className="w-full sm:w-auto sm:min-w-[180px] p-2 sm:p-3 rounded-lg border border-gray-300 bg-white text-sm"
        />
        <select
          value={status}
          onChange={async (e) => {
            setStatus(e.target.value)
            await fetchPurchases({ page: 1, limit: pageSize, shortId, name: searchName, status: e.target.value })
            setPurchasePagination((prev) => ({ ...prev, page: 1 }))
          }}
          className="w-full sm:w-auto sm:min-w-[140px] p-2 sm:p-3 rounded-lg border border-gray-300 bg-white text-sm"
        >
          <option value="">Statut</option>
          <option value="Payée">Payée</option>
          <option value="En attente">En attente</option>
          <option value="Échouée">Échouée</option>
          <option value="Remboursée">Remboursée</option>
        </select>
      </div>

      {loading && <div className="text-center py-8">Chargement...</div>}
      {error && <div className="text-red-600 text-center py-8">Erreur: {error.toString()}</div>}
      {(!purchases || purchases.length === 0) && !loading && !error && (
        <div className="text-center py-8 text-gray-500">Aucune commande trouvée.</div>
      )}

      {purchases && purchases.length > 0 && (
        <div className="bg-white rounded-2xl shadow border border-gray-200 overflow-hidden">
          <div className="hidden lg:block overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-gray-400 text-left font-medium text-xs bg-gray-50">
                  <th className="py-4 px-6 rounded-tl-2xl">NUMÉRO DE COMMANDE</th>
                  <th className="py-4 px-2">NOM</th>
                  <th className="py-4 px-2">ARTICLE DE COMMANDE</th>
                  <th className="py-4 px-2">PRIX</th>
                  <th className="py-4 px-2">TÉLÉPHONE</th>
                  <th className="py-4 px-2">DATE DE COMMANDE</th>
                  <th className="py-4 px-2">STATUT</th>
                  <th className="py-4 px-6 rounded-tr-2xl">ADRESSE</th>
                </tr>
              </thead>
              <tbody>
                {purchases.map((p) => (
                  <tr key={p._id} className="border-b border-gray-100 font-normal text-sm text-gray-700">
                    <td className="py-3 px-5 font-normal">#{p.shortId ?? p.transaction_id ?? p._id}</td>
                    <td className="py-3 px-2 font-normal">{p.user?.name ?? "...................."}</td>
                    <td className="py-3 px-2 font-normal">
                      {Array.isArray(p.books) && p.books.length > 0
                        ? p.books.map((book, idx) => (
                            <div key={book._id || idx} className="block mb-1">
                              {book.title ?? "...................."}
                            </div>
                          ))
                        : "...................."}
                    </td>
                    <td className="py-3 px-2 font-normal">
                      {typeof p.purchase_price === "number"
                        ? `${p.purchase_price.toFixed(2)} TND`
                        : p.purchase_price
                          ? `${Number.parseFloat(p.purchase_price).toFixed(2)} TND`
                          : "...................."}
                    </td>
                    <td className="py-3 px-2 font-normal">
                      {p.address?.phone ? p.address.phone : p.user?.phonenumber ? p.user.phonenumber : "غير مذكور"}
                    </td>
                    <td className="py-3 px-2 font-normal">
                      {p.purchase_date
                        ? new Date(p.purchase_date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "...................."}
                    </td>
                    <td className="py-3 px-2 font-normal">
                      <select
                        value={p.payment_status}
                        onChange={(e) => handleStatusChange(p._id, e.target.value)}
                        className={
                          `text-xs px-2 py-1 rounded-md min-w-[70px] text-center font-medium ` +
                          (p.payment_status === "Payée"
                            ? "bg-green-100 text-green-600"
                            : p.payment_status === "En attente"
                              ? "bg-yellow-100 text-yellow-500"
                              : p.payment_status === "Échouée"
                                ? "bg-red-100 text-red-500"
                                : p.payment_status === "Remboursée"
                                  ? "bg-red-200 text-red-500"
                                  : "bg-gray-100 text-gray-700")
                        }
                      >
                        <option value="En attente" className="bg-yellow-100 text-yellow-500">
                          En attente
                        </option>
                        <option value="Payée" className="bg-green-100 text-green-600">
                          Payée
                        </option>
                        <option value="Échouée" className="bg-red-100 text-red-500">
                          Échouée
                        </option>
                        <option value="Remboursée" className="bg-red-200 text-red-500">
                          Remboursée
                        </option>
                      </select>
                    </td>
                    <td className="py-3 px-2 font-normal">
                      {p.address
                        ? `${p.address.street ?? ""} ${p.address.city ?? ""} ${p.address.country ?? ""}`.trim() ||
                          "غير مذكور"
                        : "غير مذكور"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="lg:hidden">
            {purchases.map((p) => (
              <div key={p._id} className="p-4 border-b border-gray-100 last:border-b-0">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-medium text-gray-900">#{p.shortId ?? p.transaction_id ?? p._id}</h3>
                    <p className="text-sm text-gray-600">{p.user?.name ?? "Nom non disponible"}</p>
                  </div>
                  <select
                    value={p.payment_status}
                    onChange={(e) => handleStatusChange(p._id, e.target.value)}
                    className={
                      `text-xs px-2 py-1 rounded-md text-center font-medium ` +
                      (p.payment_status === "Payée"
                        ? "bg-green-100 text-green-600"
                        : p.payment_status === "En attente"
                          ? "bg-yellow-100 text-yellow-500"
                          : p.payment_status === "Échouée"
                            ? "bg-red-100 text-red-500"
                            : p.payment_status === "Remboursée"
                              ? "bg-red-200 text-red-500"
                              : "bg-gray-100 text-gray-700")
                    }
                  >
                    <option value="En attente">En attente</option>
                    <option value="Payée">Payée</option>
                    <option value="Échouée">Échouée</option>
                    <option value="Remboursée">Remboursée</option>
                  </select>
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-gray-500 block">Articles:</span>
                    <div className="text-gray-900">
                      {Array.isArray(p.books) && p.books.length > 0
                        ? p.books.map((book, idx) => (
                            <div key={book._id || idx}>{book.title ?? "Titre non disponible"}</div>
                          ))
                        : "Aucun article"}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <span className="text-gray-500 block">Prix:</span>
                      <span className="text-gray-900 font-medium">
                        {typeof p.purchase_price === "number" ? `${p.purchase_price.toFixed(2)} TND` : "N/A"}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Téléphone:</span>
                      <span className="text-gray-900">{p.address?.phone || p.user?.phonenumber || "غير مذكور"}</span>
                    </div>
                  </div>

                  <div>
                    <span className="text-gray-500 block">Date:</span>
                    <span className="text-gray-900">
                      {p.purchase_date ? new Date(p.purchase_date).toLocaleDateString("fr-FR") : "N/A"}
                    </span>
                  </div>

                  <div>
                    <span className="text-gray-500 block">Adresse:</span>
                    <span className="text-gray-900">
                      {p.address
                        ? `${p.address.street ?? ""} ${p.address.city ?? ""} ${p.address.country ?? ""}`.trim() ||
                          "غير مذكور"
                        : "غير مذكور"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
        <span className="text-sm text-gray-600 text-center sm:text-left">
          Affichage des résultats {purchasePagination.total === 0 ? 0 : (page - 1) * pageSize + 1} à{" "}
          {Math.min(page * pageSize, purchasePagination.total)} sur {purchasePagination.total}
        </span>
        <div className="flex gap-1 flex-wrap justify-center">
          <button
            disabled={page === 1}
            onClick={() => handlePageChange(page - 1)}
            className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            &lt;
          </button>
          {[...Array(purchasePagination.pages).keys()]
            .map((i) => (
              <button
                key={i}
                onClick={() => handlePageChange(i + 1)}
                className={`px-3 py-2 rounded-md border text-sm font-medium ${
                  page === i + 1
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-blue-600 border-gray-300 hover:bg-gray-50"
                }`}
              >
                {i + 1}
              </button>
            ))
            .slice(0, 10)}
          {purchasePagination.pages > 10 && <span className="px-3 py-2 text-sm text-gray-500">...</span>}
          <button
            disabled={page === purchasePagination.pages}
            onClick={() => handlePageChange(page + 1)}
            className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  )
}

export default PurchaseManagement
