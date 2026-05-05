"use client"

import { UserContext } from "../../contexts/UserContext"
import { useContext, useEffect, useState } from "react"

const UserManagement = () => {
  const { users, userPagination, fetchAllUsers } = useContext(UserContext)
  const [search, setSearch] = useState("")
  const [status, setStatus] = useState("")
  const [section, setSection] = useState("all")
  const [page, setPage] = useState(1)
  const pageSize = userPagination.limit || 10

  useEffect(() => {
    fetchAllUsers({ page, limit: pageSize, search, section })
  }, [page, pageSize, search, section])

  // Users are already paginated from API
  const paginatedUsers = users || []

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <select
          value={section}
          onChange={(e) => setSection(e.target.value)}
          className="w-full sm:w-auto min-w-0 sm:min-w-[220px] p-2 sm:p-3 rounded-lg border border-gray-300 bg-white text-sm"
        >
          <option value="all">tous les niveaux</option>
          <option value="سنة خامسة ابتدائي">سنة خامسة ابتدائي</option>
          <option value="سنة سادسة ابتدائي">سنة سادسة ابتدائي</option>
          <option value="سنة سابعة أساسي">سنة سابعة أساسي</option>
          <option value="سنة ثامنة أساسي">سنة ثامنة أساسي</option>
          <option value="سنة تاسعة أساسي">سنة تاسعة أساسي</option>
          <option value="سنة أولى ثانوي">سنة أولى ثانوي</option>
          <option value="سنة ثانية ثانوي - شعبة العلوم التجريبية">سنة ثانية ثانوي - شعبة العلوم التجريبية</option>
          <option value="سنة ثانية ثانوي - شعبة الآداب">سنة ثانية ثانوي - شعبة الآداب</option>
          <option value="سنة ثانية ثانوي - شعبة الاقتصاد والتصرف">سنة ثانية ثانوي - شعبة الاقتصاد والتصرف</option>
          <option value="سنة ثانية ثانوي - شعبة علوم الإعلامية">سنة ثانية ثانوي - شعبة علوم الإعلامية</option>
          <option value="سنة ثالثة ثانوي - شعبة العلوم التجريبية">سنة ثالثة ثانوي - شعبة العلوم التجريبية</option>
          <option value="سنة ثالثة ثانوي - شعبة الرياضيات">سنة ثالثة ثانوي - شعبة الرياضيات</option>
          <option value="سنة ثالثة ثانوي - شعبة الآداب">سنة ثالثة ثانوي - شعبة الآداب</option>
          <option value="سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف">سنة ثالثة ثانوي - شعبة الاقتصاد والتصرف</option>
          <option value="سنة ثالثة ثانوي - شعبة التقنية">سنة ثالثة ثانوي - شعبة التقنية</option>
          <option value="سنة ثالثة ثانوي - شعبة علوم الإعلامية">سنة ثالثة ثانوي - شعبة علوم الإعلامية</option>
          <option value="سنة رابعة ثانوي - شعبة العلوم التجريبية">سنة رابعة ثانوي - شعبة العلوم التجريبية</option>
          <option value="سنة رابعة ثانوي - شعبة الرياضيات">سنة رابعة ثانوي - شعبة الرياضيات</option>
          <option value="سنة رابعة ثانوي - شعبة الآداب">سنة رابعة ثانوي - شعبة الآداب</option>
          <option value="سنة رابعة ثانوي - شعبة الاقتصاد والتصرف">سنة رابعة ثانوي - شعبة الاقتصاد والتصرف</option>
          <option value="سنة رابعة ثانوي - شعبة التقنية">سنة رابعة ثانوي - شعبة التقنية</option>
          <option value="سنة رابعة ثانوي - شعبة علوم الإعلامية">سنة رابعة ثانوي - شعبة علوم الإعلامية</option>
        </select>
        <input
          type="text"
          placeholder="Recherche par nom ou email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 p-2 sm:p-3 rounded-lg border border-gray-300 bg-white text-sm"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Desktop table view */}
        <div className="hidden lg:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="text-gray-500 text-left font-medium text-xs bg-gray-50">
                <th className="py-4 px-6 rounded-tl-2xl">NOM</th>
                <th className="py-4 px-2">EMAIL</th>
                <th className="py-4 px-2">NUMÉRO DE TÉLÉPHONE</th>
                <th className="py-4 px-2">DATE DE REJOINDRE</th>
                <th className="py-4 px-6 rounded-tr-2xl">LIVRES ACHETÉS</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user) => (
                <tr key={user._id} className="border-b border-gray-100 font-normal text-sm text-gray-700">
                  <td className="py-3 px-6 font-normal">
                    <div className="flex items-center gap-3">
                      {user.image && (
                        <img src={user.image || "/placeholder.svg"} alt={user.name} className="w-8 h-8 rounded-full" />
                      )}
                      <span className="tracking-wide">{user.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 font-normal">{user.email}</td>
                  <td className="py-3 px-2 font-normal">{user.phonenumber ? user.phonenumber : "غير مذكور"}</td>
                  <td className="py-3 px-2 font-normal">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "غير مذكور"}
                  </td>
                  <td className="py-3 px-6 font-normal">{user.total_books_purchased ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile card view */}
        <div className="lg:hidden">
          {paginatedUsers.map((user) => (
            <div key={user._id} className="p-4 border-b border-gray-100 last:border-b-0">
              <div className="flex items-start gap-3 mb-3">
                {user.image && (
                  <img
                    src={user.image || "/placeholder.svg"}
                    alt={user.name}
                    className="w-10 h-10 rounded-full flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{user.name}</h3>
                  <p className="text-sm text-gray-600 truncate">{user.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-gray-500 block">Téléphone</span>
                  <span className="text-gray-900">{user.phonenumber || "غير مذكور"}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Livres achetés</span>
                  <span className="text-gray-900">{user.total_books_purchased ?? "-"}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-gray-500 block">Date de rejoindre</span>
                  <span className="text-gray-900">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString("fr-FR") : "غير مذكور"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
        <span className="text-sm text-gray-600 text-center sm:text-left">
          Affichage des résultats {userPagination.total === 0 ? 0 : (page - 1) * pageSize + 1} à{" "}
          {Math.min(page * pageSize, userPagination.total)} sur {userPagination.total}
        </span>
        <div className="flex gap-1 flex-wrap justify-center">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            &lt;
          </button>
          {[...Array(userPagination.pages).keys()]
            .map((i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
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
          {userPagination.pages > 10 && <span className="px-3 py-2 text-sm text-gray-500">...</span>}
          <button
            disabled={page === userPagination.pages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-2 rounded-md border border-gray-300 bg-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
          >
            &gt;
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserManagement
