import React, { useContext, useEffect, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { PurchaseContext } from '../../contexts/PurchaseContext';

// Icons for stat cards
const icons = {
  totalRevenue: '💰',
  averageOrderValue: '📅',
  totalPurchases: '📦',
  completedPurchases: '👤',
};

const DashboardHome = ({ name }) => {
  const { stats, statsLoading, fetchPurchaseStats } = useContext(PurchaseContext);
  const [period, setPeriod] = useState('week');

  const getPeriodDates = () => {
    const now = new Date();
    if (period === 'week') {
      const start = new Date(now);
      start.setDate(now.getDate() - now.getDay() + 1);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      return {
        startDate: start.toISOString().slice(0, 10),
        endDate: end.toISOString().slice(0, 10)
      };
    } else {
      const start = new Date(now.getFullYear(), now.getMonth(), 1);
      const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      return {
        startDate: start.toISOString().slice(0, 10),
        endDate: end.toISOString().slice(0, 10)
      };
    }
  };

  useEffect(() => {
    const { startDate, endDate } = getPeriodDates();
    fetchPurchaseStats(startDate, endDate);
  }, [period, fetchPurchaseStats]);

  const overview = stats?.overview || {};
  const topBooks = stats?.topBooks || [];
  const statCards = [
    {
      label: 'Revenu total',
      value: overview.totalRevenue ? `${overview.totalRevenue} TND` : '--',
      icon: icons.totalRevenue,
      change: overview.totalRevenueChange !== undefined ? `${overview.totalRevenueChange > 0 ? '+' : ''}${overview.totalRevenueChange.toFixed(1)}%` : '--',
      changeType: overview.totalRevenueChange > 0 ? 'up' : 'down',
      sub: period === 'week' ? 'vs semaine précédente' : 'vs mois précédent'
    },
    {
      label: 'Revenu moyen',
      value: overview.averageOrderValue ? `${overview.averageOrderValue.toFixed(2)} TND` : '--',
      icon: icons.averageOrderValue,
      change: overview.averageOrderValueChange !== undefined ? `${overview.averageOrderValueChange > 0 ? '+' : ''}${overview.averageOrderValueChange.toFixed(1)}%` : '--',
      changeType: overview.averageOrderValueChange > 0 ? 'up' : 'down',
      sub: period === 'week' ? 'vs semaine précédente' : 'vs mois précédent'
    },
    {
      label: 'Commandes',
      value: overview.totalPurchases ?? '--',
      icon: icons.totalPurchases,
      change: overview.totalPurchasesChange !== undefined ? `${overview.totalPurchasesChange > 0 ? '+' : ''}${overview.totalPurchasesChange.toFixed(1)}%` : '--',
      changeType: overview.totalPurchasesChange > 0 ? 'up' : 'down',
      sub: period === 'week' ? 'vs semaine précédente' : 'vs mois précédent'
    },
    {
      label: 'Commandes complétées',
      value: overview.completedPurchases ?? '--',
      icon: icons.completedPurchases,
      change: overview.completedPurchasesChange !== undefined ? `${overview.completedPurchasesChange > 0 ? '+' : ''}${overview.completedPurchasesChange.toFixed(1)}%` : '--',
      changeType: overview.completedPurchasesChange > 0 ? 'up' : 'down',
      sub: period === 'week' ? 'vs semaine précédente' : 'vs mois précédent'
    },
  ];

  if (statsLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white bg-opacity-70 z-50">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-6 border-blue-100 border-t-blue-800 rounded-full animate-spin" />
          <div className="mt-4 text-blue-800 font-semibold text-lg">Chargement...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 md:mb-8">
        <div className="text-2xl md:text-4xl font-bold">Tableau de bord</div>
        <div className="mt-4 md:mt-0 bg-white rounded-2xl shadow-md p-4 md:p-6">
          <div className="font-semibold text-lg mb-4">Période de filtre</div>
          <select
            value={period}
            onChange={e => setPeriod(e.target.value)}
            className="text-base px-3 py-1.5 rounded-lg border border-gray-300 mb-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
          </select>
          <div className="text-gray-500">
            {(() => {
              const { startDate, endDate } = getPeriodDates();
              return `${startDate} - ${endDate}`;
            })()}
          </div>
        </div>
      </div>
      <div className="text-gray-500 mb-8 md:mb-12">Salut {name}, bon retour</div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8 md:mb-12">
        {statCards.map(card => (
          <div key={card.label} className="bg-white rounded-2xl shadow-md p-4 md:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
            <div className="text-xl md:text-2xl flex-shrink-0">{card.icon}</div>
            <div className="flex flex-col md:flex-grow">
                <div className="font-semibold text-lg md:text-xl">{card.label}</div>
                <div className="text-xl md:text-2xl font-bold">{card.value}</div>
            </div>
            <div className={`${card.changeType === 'up' ? 'text-green-500' : 'text-red-500'} font-medium text-sm md:text-base md:text-right`}>
                {card.change} <span className="text-gray-500 font-normal hidden md:inline">{card.sub}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Orders Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="bg-white rounded-2xl shadow-md p-4 md:p-6 lg:col-span-2">
          <div className="font-semibold text-lg mb-4">Revenu total</div>
          <div className="h-64 md:h-80 bg-blue-50 rounded-xl p-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={(stats?.revenueSeries || []).map((point, idx) => ({
                  date: point.date,
                  current: point.value,
                  previous: stats?.previousRevenueSeries?.[idx]?.value || 0
                }))}
                margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => `${value} TND`} />
                <Legend />
                <Line type="monotone" dataKey="current" stroke="#0A4DA2" strokeWidth={3} name="Période actuelle" dot={false} />
                <Line type="monotone" dataKey="previous" stroke="#888" strokeWidth={2} name="Période précédente" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="text-base text-blue-800 font-semibold mt-2">
            Évolution: {overview.totalRevenueChange !== undefined ? `${overview.totalRevenueChange > 0 ? '+' : ''}${overview.totalRevenueChange.toFixed(1)}%` : '--'}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-4 md:p-6">
          <div className="font-semibold text-lg mb-4">Article le plus vendu</div>
          <div className="text-blue-800 font-medium text-sm mb-2">Les livres les plus commandés cette semaine</div>
          <div className="flex flex-col gap-3">
            {topBooks.length > 0 ? (
              topBooks.map((book, idx) => (
                <div key={book._id} className="flex items-center bg-gray-50 rounded-xl p-3 shadow-sm gap-4 flex-wrap">
                  <span className="text-xl flex-shrink-0">{['📘','📗','📙'][idx % 3]}</span>
                  <div className="flex flex-col overflow-hidden flex-1 min-w-0">
                    <div className="font-semibold text-base text-blue-800 truncate">{book.title}</div>
                    <div className="text-xs text-gray-500">{book.author}</div>
                  </div>
                  <div className="font-bold text-base text-green-500 text-right w-full sm:w-auto">
                    {book.sales} ventes
                  </div>
                  <div className="font-medium text-sm text-blue-800 text-right w-full sm:w-auto">
                    {book.revenue ? `${book.revenue.toFixed(2)} TND` : ''}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-gray-500 text-center">Aucun livre vendu</div>
            )}
          </div>
        </div>
      </div>

      {/* Bar Chart and Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6 mt-8 md:mt-12">
        <div className="bg-white rounded-2xl shadow-md p-4 md:p-6 lg:col-span-2">
          <div className="font-semibold text-lg mb-4">Nombre de commandes</div>
          <div className="h-64 md:h-80 bg-blue-50 rounded-xl p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(() => {
                  const data = { 'Après-midi': 0, 'Nuit': 0 };
                  (stats?.lastPurchases || []).forEach(purchase => {
                    const hour = new Date(purchase.purchase_date).getHours();
                    if (hour >= 12 && hour < 18) {
                      data['Après-midi'] += 1;
                    } else if (hour >= 18 || hour < 6) {
                      data['Nuit'] += 1;
                    }
                  });
                  return [
                    { time: 'Après-midi', commandes: data['Après-midi'] },
                    { time: 'Nuit', commandes: data['Nuit'] }
                  ];
                })()}
                margin={{ top: 20, right: 30, left: 0, bottom: 10 }}
              >
                <CartesianGrid strokeDasharray="6 6" vertical={false} />
                <XAxis dataKey="time" tick={{ fontSize: 16, fontWeight: 600 }} axisLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 15 }} axisLine={false} />
                <Tooltip formatter={(value) => `${value} commandes`} contentStyle={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} />
                <Bar dataKey="commandes" name="Commandes" barSize={48} radius={[12, 12, 0, 0]}>
                  <Cell key="apm" fill="#0A4DA2" />
                  <Cell key="night" fill="#2ECC71" />
                  <LabelList dataKey="commandes" position="top" style={{ fontWeight: 700, fontSize: 16, fill: '#0A4DA2' }} />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-4 md:p-6 lg:col-span-1">
          <div className="font-semibold text-lg mb-4">Dernières commandes</div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-blue-800">
                  <th className="px-2 py-2">Numéro de commande</th>
                  <th className="px-2 py-2">Temps</th>
                  <th className="px-2 py-2">Client</th>
                  <th className="px-2 py-2">Livres</th>
                  <th className="px-2 py-2">Statut</th>
                </tr>
              </thead>
              <tbody>
                {stats?.lastPurchases && stats.lastPurchases.length > 0 ? (
                  stats.lastPurchases.map((purchase) => (
                    <tr key={purchase._id} className="border-b last:border-0 border-gray-200">
                      <td className="px-2 py-3 truncate">{purchase._id.slice(-6)}</td>
                      <td className="px-2 py-3 truncate">{new Date(purchase.purchase_date).toLocaleString('fr-FR', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: '2-digit' })}</td>
                      <td className="px-2 py-3 truncate">{purchase.user?.name || '-'}</td>
                      <td className="px-2 py-3 truncate">{purchase.books.map(book => book.title.length > 22 ? book.title.slice(0, 19) + '...' : book.title).join(', ')}</td>
                      <td className="px-2 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold whitespace-nowrap
                          ${purchase.payment_status === 'Payée' ? 'bg-green-100 text-green-700' :
                          (purchase.payment_status === 'Annulé' || purchase.payment_status === 'Échouée') ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {purchase.payment_status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={5} className="text-center text-gray-500 py-4">Aucune commande récente</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

export default DashboardHome;