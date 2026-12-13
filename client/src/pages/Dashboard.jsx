import { useCallback, useEffect, useState } from "react";
import {
  Package,
  Boxes,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  RefreshCw,
  Tags,
} from "lucide-react";

import dashboardService from "../services/dashboardService";
import StatCard from "../components/dashboard/StatCard";
import LoadingScreen from "../components/common/LoadingScreen";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const numberFormatter = new Intl.NumberFormat("en-US");

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = useCallback(async () => {
    try {
      setError("");

      const response = await dashboardService.getStats();
      setStats(response.stats);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load dashboard statistics. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      try {
        const response = await dashboardService.getStats();

        if (isMounted) {
          setStats(response.stats);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load dashboard statistics. Please try again.",
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      isMounted = false;
    };
  }, []);
  if (loading) {
    return <LoadingScreen />;
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <AlertTriangle className="mx-auto text-red-500" size={36} />

        <h2 className="mt-4 text-lg font-semibold text-slate-900">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-slate-500">{error}</p>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            fetchStats();
          }}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  const summaryCards = [
    {
      title: "Total Products",
      value: numberFormatter.format(stats.totalProducts),
      description: "Products currently in your catalog",
      icon: Package,
      color: "indigo",
    },
    {
      title: "Inventory Units",
      value: numberFormatter.format(stats.totalInventoryUnits),
      description: "Total units across all products",
      icon: Boxes,
      color: "emerald",
    },
    {
      title: "Low Stock",
      value: numberFormatter.format(stats.lowStockProducts),
      description: "Products with 1 to 10 units remaining",
      icon: AlertTriangle,
      color: "amber",
    },
    {
      title: "Inventory Value",
      value: currencyFormatter.format(stats.totalInventoryValue),
      description: "Total value of available inventory",
      icon: DollarSign,
      color: "violet",
    },
    {
      title: "Average Price",
      value: currencyFormatter.format(stats.averagePrice),
      description: "Average price per catalog product",
      icon: TrendingUp,
      color: "red",
    },
    {
      title: "Total Categories",
      value: numberFormatter.format(stats.totalCategories),
      description: "Categories in your catalog",
      icon: Tags,
      color: "blue",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page introduction */}
      <section>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Overview
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Monitor your product catalog and inventory performance.
        </p>
      </section>

      {/* Summary cards */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-800">
            Key Statistics
          </h2>

          <span className="text-xs text-slate-400">Live data</span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {summaryCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>
      </section>

      {/* Stock alerts */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-3">
            <AlertTriangle className="text-amber-600" size={22} />

            <h3 className="font-semibold text-amber-900">Low Stock Products</h3>
          </div>

          <p className="mt-3 text-3xl font-bold text-amber-900">
            {numberFormatter.format(stats.lowStockProducts)}
          </p>

          <p className="mt-1 text-sm text-amber-800">
            Products with stock between 1 and 10 units.
          </p>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-3">
            <Package className="text-red-600" size={22} />

            <h3 className="font-semibold text-red-900">
              Out of Stock Products
            </h3>
          </div>

          <p className="mt-3 text-3xl font-bold text-red-900">
            {numberFormatter.format(stats.outOfStockProducts)}
          </p>

          <p className="mt-1 text-sm text-red-800">
            Products that currently have no available units.
          </p>
        </div>
      </section>

      {/* Category overview */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="font-semibold text-slate-900">Category Overview</h2>

          <p className="mt-1 text-sm text-slate-500">
            Product distribution and inventory value by category.
          </p>
        </div>

        {stats.categories.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No product categories available yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold">Products</th>
                  <th className="px-6 py-4 font-semibold">Units</th>
                  <th className="px-6 py-4 font-semibold">Inventory Value</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {stats.categories.map((category) => (
                  <tr
                    key={category.category}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-slate-800">
                      {category.category}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {numberFormatter.format(category.productCount)}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {numberFormatter.format(category.inventoryUnits)}
                    </td>

                    <td className="px-6 py-4 font-medium text-slate-800">
                      {currencyFormatter.format(category.inventoryValue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

export default Dashboard;
