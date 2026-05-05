"use client"

import { useState, useEffect, useContext } from "react"
import { usePurchase } from "../../contexts/PurchaseContext"
import { useBook } from "../../contexts/BookContext"
import { UserContext } from "../../contexts/UserContext"

const AccessManagement = () => {
  const { grantAccess, revokeAccess, getUserPurchaseHistory } = usePurchase()
  const [adminAccessPurchases, setAdminAccessPurchases] = useState([])
  const { books, fetchAllBooks, pagination } = useBook()
  const { users, fetchAllUsers, userPagination } = useContext(UserContext)

  const [searchUser, setSearchUser] = useState("")
  const [selectedUser, setSelectedUser] = useState(null)
  const [userPage, setUserPage] = useState(1)
  const [selectedBooks, setSelectedBooks] = useState([])
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(null)
  const [error, setError] = useState(null)
  const [userBooks, setUserBooks] = useState([])
  // Pagination and search for books
  const [bookSearch, setBookSearch] = useState("")
  const [bookPage, setBookPage] = useState(1)
  const booksPerPage = 10

  // Filter and paginate books
  const filteredBooks =
    books && books.length > 0
      ? books.filter((b) => !userBooks.includes(b._id) && b.title.toLowerCase().includes(bookSearch.toLowerCase()))
      : []

  const totalPages = pagination?.totalPages || Math.ceil(filteredBooks.length / booksPerPage)
  const paginatedBooks = filteredBooks.slice((bookPage - 1) * booksPerPage, bookPage * booksPerPage)

  useEffect(() => {
    fetchAllUsers({ search: searchUser, page: userPage })
  }, [searchUser, userPage])

  useEffect(() => {
    fetchAllBooks()
  }, [])

  useEffect(() => {
    if (selectedUser) {
      getUserPurchaseHistory(selectedUser._id)
        .then((data) => {
          const purchases = data.data || []
          // Get all book IDs the user already has access to (Payée or accès admin)
          const accessedBookIds = purchases.filter((p) => p.access_granted).flatMap((p) => p.books.map((b) => b._id))
          setUserBooks(accessedBookIds)
          // Filter purchases with payment_status 'accès admin'
          const adminAccess = purchases.filter((p) => p.payment_status === "accès admin")
          //console.log('Admin Access:', adminAccess);
          setAdminAccessPurchases(adminAccess)
        })
        .catch(() => {
          setUserBooks([])
          setAdminAccessPurchases([])
        })
    } else {
      setUserBooks([])
      setAdminAccessPurchases([])
    }
    setSelectedBooks([])
  }, [selectedUser])

  const handleGrantAccess = async (e) => {
    e.preventDefault()
    if (!selectedUser || selectedBooks.length === 0) {
      setError("Veuillez sélectionner un utilisateur et au moins un livre.")
      return
    }
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      await grantAccess({
        userId: selectedUser._id,
        bookIds: selectedBooks,
        reason,
      })
      setSuccess("Accès accordé avec succès !")
      setSelectedUser(null)
      setSelectedBooks([])
      setReason("")
    } catch (err) {
      setError(err?.response?.data?.message || "Erreur lors de l’attribution de l’accès.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto">
      {selectedUser && adminAccessPurchases.length > 0 && (
        <div className="mb-8">
          <h3 className="font-semibold text-lg mb-4">Accès admin en cours</h3>

          {/* Desktop table view */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse border border-gray-200 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-50">
                  <th className="p-3 border border-gray-200 text-left text-sm font-medium">Livre</th>
                  <th className="p-3 border border-gray-200 text-left text-sm font-medium">Date d'accès</th>
                  <th className="p-3 border border-gray-200 text-left text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {adminAccessPurchases.map((p) =>
                  p.books.map((book) => (
                    <tr key={book._id}>
                      <td className="p-3 border border-gray-200 text-sm">{book.title}</td>
                      <td className="p-3 border border-gray-200 text-sm">
                        {new Date(p.purchase_date).toLocaleString()}
                      </td>
                      <td className="p-3 border border-gray-200">
                        {p.access_granted ? (
                          <button
                            className="bg-red-500 hover:bg-red-600 text-white border-none rounded-md px-4 py-2 text-sm cursor-pointer transition-colors"
                            onClick={async () => {
                              setLoading(true)
                              setError(null)
                              try {
                                await revokeAccess({
                                  userId: selectedUser._id,
                                  bookIds: [book._id],
                                  reason: "Admin revoked access",
                                })
                                setSuccess("Accès révoqué avec succès !")
                                const data = await getUserPurchaseHistory(selectedUser._id)
                                const purchases = data.data || []
                                setAdminAccessPurchases(purchases.filter((p) => p.payment_status === "accès admin"))
                                setUserBooks(
                                  purchases.filter((p) => p.access_granted).flatMap((p) => p.books.map((b) => b._id)),
                                )
                              } catch (err) {
                                setError(err.message || "Erreur lors de la révocation.")
                              } finally {
                                setLoading(false)
                              }
                            }}
                          >
                            Révoquer
                          </button>
                        ) : (
                          <button
                            className="bg-blue-600 hover:bg-blue-700 text-white border-none rounded-md px-4 py-2 text-sm cursor-pointer transition-colors"
                            onClick={async () => {
                              setLoading(true)
                              setError(null)
                              try {
                                await grantAccess({
                                  userId: selectedUser._id,
                                  bookIds: [book._id],
                                  reason: "Admin re-granted access",
                                })
                                setSuccess("Accès réattribué avec succès !")
                                const data = await getUserPurchaseHistory(selectedUser._id)
                                const purchases = data.data || []
                                setAdminAccessPurchases(purchases.filter((p) => p.payment_status === "accès admin"))
                                setUserBooks(
                                  purchases.filter((p) => p.access_granted).flatMap((p) => p.books.map((b) => b._id)),
                                )
                              } catch (err) {
                                setError(err.message || "Erreur lors de la réattribution.")
                              } finally {
                                setLoading(false)
                              }
                            }}
                          >
                            Réattribuer
                          </button>
                        )}
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile card view */}
          <div className="md:hidden space-y-3">
            {adminAccessPurchases.map((p) =>
              p.books.map((book) => (
                <div key={book._id} className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-2">{book.title}</h4>
                  <p className="text-sm text-gray-600 mb-3">
                    Date d'accès: {new Date(p.purchase_date).toLocaleString()}
                  </p>
                  {p.access_granted ? (
                    <button
                      className="w-full bg-red-500 hover:bg-red-600 text-white border-none rounded-md px-4 py-2 text-sm cursor-pointer transition-colors"
                      onClick={async () => {
                        setLoading(true)
                        setError(null)
                        try {
                          await revokeAccess({
                            userId: selectedUser._id,
                            bookIds: [book._id],
                            reason: "Admin revoked access",
                          })
                          setSuccess("Accès révoqué avec succès !")
                          const data = await getUserPurchaseHistory(selectedUser._id)
                          const purchases = data.data || []
                          setAdminAccessPurchases(purchases.filter((p) => p.payment_status === "accès admin"))
                          setUserBooks(
                            purchases.filter((p) => p.access_granted).flatMap((p) => p.books.map((b) => b._id)),
                          )
                        } catch (err) {
                          setError(err.message || "Erreur lors de la révocation.")
                        } finally {
                          setLoading(false)
                        }
                      }}
                    >
                      Révoquer
                    </button>
                  ) : (
                    <button
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white border-none rounded-md px-4 py-2 text-sm cursor-pointer transition-colors"
                      onClick={async () => {
                        setLoading(true)
                        setError(null)
                        try {
                          await grantAccess({
                            userId: selectedUser._id,
                            bookIds: [book._id],
                            reason: "Admin re-granted access",
                          })
                          setSuccess("Accès réattribué avec succès !")
                          const data = await getUserPurchaseHistory(selectedUser._id)
                          const purchases = data.data || []
                          setAdminAccessPurchases(purchases.filter((p) => p.payment_status === "accès admin"))
                          setUserBooks(
                            purchases.filter((p) => p.access_granted).flatMap((p) => p.books.map((b) => b._id)),
                          )
                        } catch (err) {
                          setError(err.message || "Erreur lors de la réattribution.")
                        } finally {
                          setLoading(false)
                        }
                      }}
                    >
                      Réattribuer
                    </button>
                  )}
                </div>
              )),
            )}
          </div>
        </div>
      )}

      <h2 className="font-bold text-xl sm:text-2xl mb-6">Gestion d'accès</h2>

      <form onSubmit={handleGrantAccess} className="space-y-6">
        <div>
          <label className="font-semibold block mb-2 text-sm">Utilisateur</label>
          <input
            type="text"
            placeholder="Rechercher par nom..."
            value={searchUser}
            onChange={(e) => setSearchUser(e.target.value)}
            className="w-full mb-2 p-2 sm:p-3 rounded-lg border border-gray-300 text-sm"
          />
          <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg">
            {users && users.length > 0 ? (
              users.map((u) => (
                <div
                  key={u._id}
                  className={`p-3 cursor-pointer transition-colors ${
                    selectedUser?._id === u._id ? "bg-blue-50" : "bg-white hover:bg-gray-50"
                  } flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 sm:gap-0`}
                  onClick={() => setSelectedUser(u)}
                >
                  <span className="font-medium text-sm">{u.name}</span>
                  <span className="text-gray-500 text-xs">({u.email})</span>
                </div>
              ))
            ) : (
              <div className="p-3 text-gray-500 text-sm">Aucun utilisateur trouvé</div>
            )}
          </div>

          {userPagination.pages > 1 && (
            <div className="flex gap-1 justify-center pt-3 flex-wrap">
              <button
                type="button"
                disabled={userPage === 1}
                onClick={() => setUserPage(userPage - 1)}
                className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                &lt;
              </button>
              {[...Array(userPagination.pages).keys()]
                .map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setUserPage(i + 1)}
                    className={`px-3 py-2 rounded-md border text-sm font-medium ${
                      userPage === i + 1
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-blue-600 border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))
                .slice(0, 10)}
              {userPagination.pages > 10 && <span className="px-3 py-2 text-sm text-gray-500">...</span>}
              <button
                type="button"
                disabled={userPage === userPagination.pages}
                onClick={() => setUserPage(userPage + 1)}
                className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                &gt;
              </button>
            </div>
          )}
        </div>

        {selectedUser && (
          <div>
            <label className="font-semibold block mb-2 text-sm">Livres à accorder</label>
            <input
              type="text"
              placeholder="Rechercher un livre..."
              value={bookSearch}
              onChange={(e) => {
                setBookSearch(e.target.value)
                setBookPage(1)
              }}
              className="w-full mb-2 p-2 sm:p-3 rounded-lg border border-gray-300 text-sm"
            />
            <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-lg mb-2">
              {books && books.length > 0 ? (
                books.map((b) => (
                  <div key={b._id} className="flex items-center p-3 border-b border-gray-100 last:border-b-0">
                    <input
                      type="checkbox"
                      checked={selectedBooks.includes(b._id)}
                      onChange={(e) => {
                        if (e.target.checked) setSelectedBooks([...selectedBooks, b._id])
                        else setSelectedBooks(selectedBooks.filter((id) => id !== b._id))
                      }}
                      className="mr-3 flex-shrink-0"
                    />
                    <span className="text-sm">{b.title}</span>
                  </div>
                ))
              ) : (
                <div className="p-3 text-gray-500 text-sm">Aucun livre disponible</div>
              )}
            </div>

            {pagination.pages > 1 && (
              <div className="flex gap-1 justify-center pt-3 flex-wrap">
                <button
                  type="button"
                  disabled={bookPage === 1}
                  onClick={() => {
                    const newPage = bookPage - 1
                    setBookPage(newPage)
                    fetchAllBooks(newPage)
                  }}
                  className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  &lt;
                </button>
                {[...Array(pagination.pages).keys()]
                  .map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setBookPage(i + 1)
                        fetchAllBooks(i + 1)
                      }}
                      className={`px-3 py-2 rounded-md border text-sm font-medium ${
                        bookPage === i + 1
                          ? "bg-blue-600 text-white border-blue-600"
                          : "bg-white text-blue-600 border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))
                  .slice(0, 10)}
                {pagination.pages > 10 && <span className="px-3 py-2 text-sm text-gray-500">...</span>}
                <button
                  type="button"
                  disabled={bookPage === pagination.pages}
                  onClick={() => {
                    const newPage = bookPage + 1
                    setBookPage(newPage)
                    fetchAllBooks(newPage)
                  }}
                  className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  &gt;
                </button>
              </div>
            )}
          </div>
        )}

        <div>
          <label className="font-semibold block mb-2 text-sm">Raison</label>
          <input
            type="text"
            placeholder="Raison de l'accès..."
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-2 sm:p-3 rounded-lg border border-gray-300 text-sm"
          />
        </div>

        {error && <div className="text-red-500 text-sm">{error}</div>}
        {success && <div className="text-green-500 text-sm">{success}</div>}

        <button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg border-none cursor-pointer text-sm transition-colors disabled:opacity-50"
        >
          {loading ? "Traitement..." : "Accorder l'accès"}
        </button>
      </form>
    </div>
  )
}

export default AccessManagement
