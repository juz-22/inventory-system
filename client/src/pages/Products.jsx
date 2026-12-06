import { useEffect, useState, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router-dom";

import {
  FaTrash,
  FaEdit,
  FaSearch,
  FaBoxes,
  FaDollarSign,
  FaExclamationTriangle,
  FaTags,
  FaTruckLoading,
} from "react-icons/fa";
import { FaArrowDownWideShort } from "react-icons/fa6";

import AddProductModal from "../components/AddProductModal";
import EditProductModal from "../components/EditProductModal";
import ProductDetailsModal from "../components/ProductDetailsModal";

import {
  getProducts,
  createProduct,
  deleteProduct,
  updateProduct,
  receiveStock,
} from "../services/api";
import { useCurrency } from "../context/CurrencyContext";

const LOW_STOCK_THRESHOLD = 10;
const PAGE_SIZE = 20;

function getProductStatus(stockStatus) {
  switch (stockStatus) {
    case "OPENING_STOCK":
      return {
        label: "Opening Stock",
        className: "bg-yellow-500/20 text-yellow-400",
      };
    case "WAITING_FOR_RESTOCK":
      return {
        label: "Waiting For Restock",
        className: "bg-red-500/20 text-red-400",
      };
    case "ACTIVE":
      return {
        label: "Verified",
        className: "bg-green-500/20 text-green-400",
      };
    default:
      return {
        label: "Unknown",
        className: "bg-slate-500/20 text-slate-400",
      };
  }
}

function Products() {
  const { formatCurrency } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  const lowStockOnly = searchParams.get("filter") === "low-stock";
  const outOfStockOnly = searchParams.get("filter") === "out-of-stock";

  //--------------------------------------------------
  // State
  //--------------------------------------------------

  const [products, setProducts] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [categoryFilter,
    setCategoryFilter] =
    useState("All");

  const [statusFilter,
    setStatusFilter] =
    useState("All");

  const [sortBy, setSortBy] = useState("name");
  const [currentPage, setCurrentPage] = useState(1);

  const [isOpen, setIsOpen] =
    useState(false);

  const [isEditOpen, setIsEditOpen] =
    useState(false);

const [isDetailsOpen, setIsDetailsOpen] =
  useState(false);

const [selectedProduct, setSelectedProduct] =
  useState(null);

  const [isAddLoading, setIsAddLoading] =
    useState(false);

  const [isEditLoading, setIsEditLoading] =
    useState(false);

  const [newProduct, setNewProduct] =
    useState({

      name: "",

      category: "",

      stock: "",

      price: "",

    });

  const [editProduct, setEditProduct] =
    useState({

      id: null,

      name: "",

      category: "",

      stock: "",

      price: "",

    });

  const [receiveProduct, setReceiveProduct] =
    useState(null);

  const [receiveQuantity, setReceiveQuantity] =
    useState("");

  const [isReceiveOpen, setIsReceiveOpen] =
    useState(false);

  //--------------------------------------------------
  // Fetch Products
  //--------------------------------------------------

  const fetchProducts = useCallback(async () => {
    try {
      const data =
        await getProducts();
      setProducts(data);
    } catch (error) {
      console.error("Failed to load products:", error);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

  //--------------------------------------------------
  // Validate Product
  //--------------------------------------------------

  const validateProduct = (product) => {
    if (
      !product.name.trim() ||
      !product.category.trim()
    ) {
      alert("Please fill in all fields.");
      return false;
    }

    if (
      Number(product.stock) < 0 ||
      Number(product.price) < 0
    ) {
      alert(
        "Price and Stock cannot be negative."
      );
      return false;
    }

    if (Number(product.price) === 0) {
      alert(
        "Price cannot be zero. Please enter a valid price."
      );
      return false;
    }

    return true;
  };

  //--------------------------------------------------
  // Add Product
  //--------------------------------------------------

  const handleAddProduct =
    async () => {

      if (!validateProduct(newProduct)) {
        return;
      }

      try {
        setIsAddLoading(true);

        await createProduct({
          name: newProduct.name.trim(),
          category: newProduct.category.trim(),
          stock: Number(newProduct.stock),
          price: Number(newProduct.price),
        });

        await fetchProducts();

        setNewProduct({

          name: "",

          category: "",

          stock: "",

          price: "",

        });

        setIsOpen(false);

        alert("✅ Product Added Successfully");

      }

      catch (error) {

        console.error(error);
        alert("❌ Failed to add product.");

      }

      finally {
        setIsAddLoading(false);
      }

    };

  //--------------------------------------------------
  // Delete Product
  //--------------------------------------------------

  const handleDeleteProduct =
    async (id, productName) => {

      const confirmed =
        window.confirm(
          `Delete "${productName}"?`
        );

      if (!confirmed) return;

      try {

        await deleteProduct(id);

        await fetchProducts();

        alert("✅ Product Deleted Successfully");

      }

      catch (error) {

        console.error(error);
        alert("❌ Failed to delete product.");

      }

    };

  //--------------------------------------------------
  // Edit Product - Open Modal
  //--------------------------------------------------

  const handleEditProduct =
    (product) => {

      setEditProduct({

        id: product.id,

        name: product.name,

        category: product.category,

        stock: product.stock,

        price: product.price,

      });

      setIsEditOpen(true);

    };

  //--------------------------------------------------
  // Update Product
  //--------------------------------------------------

  const handleUpdateProduct =
    async () => {

      if (!validateProduct(editProduct)) {
        return;
      }

      try {
        setIsEditLoading(true);

        await updateProduct(
          editProduct.id,
          {
            name: editProduct.name.trim(),
            category: editProduct.category.trim(),
            stock: Number(editProduct.stock),
            price: Number(editProduct.price),
          }
        );

        await fetchProducts();

        setIsEditOpen(false);

        setEditProduct({

          id: null,

          name: "",

          category: "",

          stock: "",

          price: "",

        });

        alert("✅ Product Updated Successfully");

      }

      catch (error) {

        console.error(error);
        alert("❌ Failed to update product.");

      }

      finally {
        setIsEditLoading(false);
      }

    };

  //--------------------------------------------------
  // Receive Stock
  //--------------------------------------------------

  const handleReceiveStock =
    async () => {

      if (Number(receiveQuantity) <= 0) {

        alert("Please enter a quantity greater than 0.");

        return;

      }

      if (
        receiveProduct.stockStatus ===
        "OPENING_STOCK"
      ) {

        const proceed =

          window.confirm(

`This product is still using Opening Stock.

Receiving stock now will merge estimated stock with verified supplier stock.

Continue?`

          );

        if (!proceed) return;

      }

      try {

        await receiveStock(

          receiveProduct.id,

          Number(receiveQuantity)

        );

        await fetchProducts();

        setSelectedProduct(null);

        setReceiveProduct(null);

        setReceiveQuantity("");

        setIsReceiveOpen(false);

        alert("✅ Stock received.");

      }

      catch (error) {

        console.error(error);

        alert("❌ Failed to receive stock.");

      }

    };

  //--------------------------------------------------
  // Close Edit Modal on Outside Click
  //--------------------------------------------------

  const handleEditOutsideClick = (e) => {
    if (e.target === e.currentTarget) {
      setIsEditOpen(false);
    }
  };

  //--------------------------------------------------
  // Close Edit Modal on Escape Key
  //--------------------------------------------------

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isEditOpen) {
        setIsEditOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isEditOpen]);

//--------------------------------------------------
// View Product Details
//--------------------------------------------------

const handleViewProduct = (
  product
) => {

  setSelectedProduct(product);

  setIsDetailsOpen(true);

};



  //--------------------------------------------------
  // Categories
  //--------------------------------------------------

  const categories = useMemo(() => [

    "All",

    ...new Set(

      products.map(

        (product) =>
          product.category

      )

    ),

  ], [products]);

  //--------------------------------------------------
  // Inventory Statistics
  //--------------------------------------------------

  const inventoryValue = useMemo(() =>
    products.reduce(

      (sum, product) =>

        sum +
        product.price *
        product.stock,

      0

    ), [products]);

  const totalProducts = useMemo(() =>
    products.length, [products]);

  const lowStockProducts = useMemo(() =>
    products.filter(

      (product) =>

        product.stock > 0 &&
        product.stock <= 10

    ).length, [products]);

  const outOfStockProducts = useMemo(() =>
    products.filter(

      (product) =>
        Number(product.stock) <= 0

    ).length, [products]);

  const categoryCount = useMemo(() =>
    new Set(

      products.map(

        (product) =>
          product.category

      )

    ).size, [products]);

  //--------------------------------------------------
  // Filter Products
  //--------------------------------------------------

  const filteredProducts = useMemo(() => 
    products.filter(
    (product) => {

      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(
            search.toLowerCase()
          ) ||

        product.category
          .toLowerCase()
          .includes(
            search.toLowerCase()
          );

      const matchesCategory =
        categoryFilter === "All"
          ? true
          : product.category ===
            categoryFilter;

      let matchesStatus = true;

      if (statusFilter !== "All") {

        const currentStatus =
          product.stockStatus === "OPENING_STOCK"
            ? "Opening Stock"
            : product.stockStatus === "WAITING_FOR_RESTOCK"
            ? "Waiting For Restock"
            : product.stockStatus === "ACTIVE"
            ? "Verified"
            : "Unknown";

        matchesStatus =
          currentStatus === statusFilter;

      }

      const matchesLowStock =
        !lowStockOnly ||
        (Number(product.stock) > 0 &&
          Number(product.stock) <= LOW_STOCK_THRESHOLD);
      const matchesOutOfStock =
        !outOfStockOnly || Number(product.stock) <= 0;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesStatus &&
        matchesLowStock &&
        matchesOutOfStock
      );

    }
  ), [
    products,
    search,
    categoryFilter,
    statusFilter,
    lowStockOnly,
    outOfStockOnly,
  ]);

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];

    sorted.sort((a, b) => {
      if (sortBy === "stock-ascending") {
        return Number(a.stock) - Number(b.stock) ||
          a.name.localeCompare(b.name);
      }
      if (sortBy === "stock-descending") {
        return Number(b.stock) - Number(a.stock) ||
          a.name.localeCompare(b.name);
      }
      if (sortBy === "price-ascending") {
        return Number(a.price) - Number(b.price) ||
          a.name.localeCompare(b.name);
      }
      if (sortBy === "price-descending") {
        return Number(b.price) - Number(a.price) ||
          a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });

    return sorted;
  }, [filteredProducts, sortBy]);

  const pageCount = Math.max(
    1,
    Math.ceil(sortedProducts.length / PAGE_SIZE)
  );
  const safeCurrentPage = Math.min(currentPage, pageCount);
  const firstProductIndex = sortedProducts.length
    ? (safeCurrentPage - 1) * PAGE_SIZE
    : 0;
  const visibleProducts = sortedProducts.slice(
    firstProductIndex,
    firstProductIndex + PAGE_SIZE
  );

  //--------------------------------------------------
  // UI
  //--------------------------------------------------

  return (

    <div className="min-w-0 px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-full">

      {/* =======================================
          Header
      ======================================= */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">

        <div className="min-w-0">

          <h1 className="text-3xl sm:text-4xl font-bold text-white truncate">
            Products
          </h1>

          <p className="text-slate-400 mt-1 sm:mt-2 text-sm sm:text-base">
            Manage your inventory products
          </p>

        </div>

        <button
          onClick={() =>
            setIsOpen(true)
          }
          className="bg-cyan-500 hover:bg-cyan-400 transition px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl text-black font-semibold text-sm sm:text-base w-full sm:w-auto whitespace-nowrap touch-manipulation"
        >
          + Add Product
        </button>

      </div>

      {/* =======================================
          Search + Filters
      ======================================= */}

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 mb-6 sm:mb-8">

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">

          {/* Search */}

          <div className="relative min-w-0">

            <FaSearch
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
              size={16}
            />

            <input
              type="text"
              placeholder="Search products..."
              aria-label="Search products"
              value={search}
              onChange={(e) => {
                setSearch(
                  e.target.value
                );
                setCurrentPage(1);
              }}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl py-2.5 sm:py-3 pl-10 pr-4 outline-none focus:border-cyan-500 text-sm sm:text-base min-w-0"
            />

          </div>

          {/* Category */}

          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(
                e.target.value
              );
              setCurrentPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base w-full min-w-0"
          >

            {categories.map(
              (category) => (

                <option
                  key={category}
                  value={category}
                >
                  {category}
                </option>

              )
            )}

          </select>

          {/* Status Filter */}

          <select
            aria-label="Filter by product status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(
                e.target.value
              );
              setCurrentPage(1);
            }}
            className="bg-slate-800 border border-slate-700 rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base w-full min-w-0"
          >

            <option>All</option>
            <option>Opening Stock</option>
            <option>Waiting For Restock</option>
            <option>Verified</option>

          </select>

          <label className="relative min-w-0">
            <FaArrowDownWideShort
              aria-hidden="true"
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value);
                setCurrentPage(1);
              }}
              className="bg-slate-800 border border-slate-700 rounded-xl pl-9 pr-3 sm:pr-4 py-2.5 sm:py-3 text-sm sm:text-base w-full min-w-0"
            >
              <option value="name">Name: A to Z</option>
              <option value="stock-ascending">Stock: Low to High</option>
              <option value="stock-descending">Stock: High to Low</option>
              <option value="price-ascending">Price: Low to High</option>
              <option value="price-descending">Price: High to Low</option>
            </select>
          </label>

        </div>

      </div>

      {(lowStockOnly || outOfStockOnly) && (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-3"
          role="status"
        >
          <p className="text-sm text-cyan-100">
            Showing {lowStockOnly
              ? `low-stock products (1-${LOW_STOCK_THRESHOLD} units)`
              : "out-of-stock products"}.
          </p>
          <button
            type="button"
            onClick={() => {
              const nextParams = new URLSearchParams(searchParams);
              nextParams.delete("filter");
              setSearchParams(nextParams);
              setCurrentPage(1);
            }}
            className="text-sm font-semibold text-cyan-300 underline underline-offset-2 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded"
          >
            Clear stock filter
          </button>
        </div>
      )}

      {/* =======================================
          Statistics
      ======================================= */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 mb-6 sm:mb-8">

        {/* Products */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 min-w-0">

          <div className="flex items-center justify-between">

            <div className="min-w-0">

              <p className="text-slate-400 text-xs sm:text-sm">
                Products
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 truncate">
                {totalProducts}
              </h2>

            </div>

            <FaBoxes
              size={24}
              className="text-cyan-400 flex-shrink-0 ml-2"
            />

          </div>

        </div>

        {/* Inventory Value */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 min-w-0">

          <div className="flex items-center justify-between">

            <div className="min-w-0">

              <p className="text-slate-400 text-xs sm:text-sm">
                Inventory Value
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 truncate">
                {formatCurrency(inventoryValue)}
              </h2>

            </div>

            <FaDollarSign
              size={24}
              className="text-green-400 flex-shrink-0 ml-2"
            />

          </div>

        </div>

        {/* Low Stock */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 min-w-0">

          <div className="flex items-center justify-between">

            <div className="min-w-0">

              <p className="text-slate-400 text-xs sm:text-sm">
                Low Stock
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 truncate">
                {lowStockProducts}
              </h2>

            </div>

            <FaExclamationTriangle
              size={24}
              className="text-yellow-400 flex-shrink-0 ml-2"
            />

          </div>

        </div>

        {/* Out of Stock */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 min-w-0">

          <div className="flex items-center justify-between">

            <div className="min-w-0">

              <p className="text-slate-400 text-xs sm:text-sm">
                Out of Stock
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 truncate">
                {outOfStockProducts}
              </h2>

            </div>

            <FaExclamationTriangle
              size={24}
              className="text-red-400 flex-shrink-0 ml-2"
            />

          </div>

        </div>

        {/* Categories */}

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 lg:p-6 min-w-0">

          <div className="flex items-center justify-between">

            <div className="min-w-0">

              <p className="text-slate-400 text-xs sm:text-sm">
                Categories
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold mt-1 sm:mt-2 truncate">
                {categoryCount}
              </h2>

            </div>

            <FaTags
              size={24}
              className="text-pink-400 flex-shrink-0 ml-2"
            />

          </div>

        </div>

      </div>

      {/* =======================================
          Products Table
      ======================================= */}

      <section
        className="rounded-2xl border border-slate-800 bg-slate-900 overflow-hidden"
        aria-label="Product results"
      >
        <div className="flex flex-col gap-1 border-b border-slate-800 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm text-slate-300" aria-live="polite">
            {sortedProducts.length === 0
              ? "Showing 0 of 0 products"
              : `Showing ${firstProductIndex + 1}-${Math.min(
                  firstProductIndex + visibleProducts.length,
                  sortedProducts.length
                )} of ${sortedProducts.length} products`}
          </p>
          <p className="text-xs text-slate-500">
            Sorted by {sortBy.replace("-", " ")}
          </p>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="flex flex-col items-center px-4 py-12 text-center sm:py-16">
            <FaBoxes
              size={36}
              aria-hidden="true"
              className="mb-3 text-slate-600"
            />
            <h3 className="text-lg font-semibold text-white sm:text-xl">
              No Products Found
            </h3>
            <p className="mt-1 text-sm text-slate-400 sm:text-base">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:hidden">
            {visibleProducts.map((product) => {
              const status = getProductStatus(product.stockStatus);

              return (
                <article
                  key={product.id}
                  className="min-w-0 rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleViewProduct(product)}
                      className="min-w-0 text-left focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded"
                    >
                      <span className="block truncate font-semibold text-white hover:text-cyan-300">
                        {product.name}
                      </span>
                      <span className="mt-1 block text-xs text-slate-500">
                        ID #{product.id}
                      </span>
                    </button>
                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-xs font-medium ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
                    <div>
                      <dt className="text-xs text-slate-500">Stock</dt>
                      <dd className="mt-1 font-semibold text-white">
                        {product.stock}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Price</dt>
                      <dd className="mt-1 font-semibold text-white">
                        {formatCurrency(product.price)}
                      </dd>
                    </div>
                    <div className="col-span-2">
                      <dt className="text-xs text-slate-500">Category</dt>
                      <dd className="mt-1 truncate text-sm text-slate-300">
                        {product.category}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setReceiveProduct(product);
                        setReceiveQuantity("");
                        setIsReceiveOpen(true);
                      }}
                      aria-label={`Receive stock for ${product.name}`}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-emerald-500/10 px-2 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    >
                      <FaTruckLoading aria-hidden="true" />
                      <span>Receive</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEditProduct(product)}
                      aria-label={`Edit ${product.name}`}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-cyan-500/10 px-2 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                    >
                      <FaEdit aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id, product.name)}
                      aria-label={`Delete ${product.name}`}
                      className="inline-flex min-h-10 items-center justify-center gap-1 rounded-lg bg-rose-500/10 px-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20 focus:outline-none focus:ring-2 focus:ring-rose-400"
                    >
                      <FaTrash aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {visibleProducts.length > 0 && (
          <div className="hidden overflow-x-auto xl:block">
            <table className="w-full table-fixed">
              <thead className="bg-slate-950">
                <tr className="text-left text-sm text-slate-400">
                  <th className="w-[24%] p-4">Product</th>
                  <th className="w-[19%] p-4">Category</th>
                  <th className="w-[12%] p-4">Stock</th>
                  <th className="w-[15%] p-4">Price</th>
                  <th className="w-[15%] p-4">Status</th>
                  <th className="w-[15%] p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((product) => {
                  const status = getProductStatus(product.stockStatus);

                  return (
                    <tr
                      key={product.id}
                      className="border-t border-slate-800 transition-colors hover:bg-slate-800/40"
                    >
                      <td className="p-4">
                        <button
                          type="button"
                          onClick={() => handleViewProduct(product)}
                          className="block max-w-full text-left focus:outline-none focus:ring-2 focus:ring-cyan-400 rounded"
                        >
                          <span className="block truncate font-semibold text-white hover:text-cyan-300">
                            {product.name}
                          </span>
                          <span className="mt-1 block text-xs text-slate-500">
                            ID #{product.id}
                          </span>
                        </button>
                      </td>
                      <td className="truncate p-4 text-sm text-slate-300">
                        {product.category}
                      </td>
                      <td className="p-4 font-semibold text-white">
                        {product.stock}
                      </td>
                      <td className="truncate p-4 font-semibold text-white">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block truncate rounded-full px-2 py-1 text-xs font-medium ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setReceiveProduct(product);
                              setReceiveQuantity("");
                              setIsReceiveOpen(true);
                            }}
                            aria-label={`Receive stock for ${product.name}`}
                            title="Receive stock"
                            className="rounded-lg p-2 text-emerald-400 transition hover:bg-emerald-500/10 hover:text-emerald-300 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                          >
                            <FaTruckLoading aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditProduct(product)}
                            aria-label={`Edit ${product.name}`}
                            title="Edit product"
                            className="rounded-lg p-2 text-cyan-400 transition hover:bg-cyan-500/10 hover:text-cyan-300 focus:outline-none focus:ring-2 focus:ring-cyan-400"
                          >
                            <FaEdit aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product.id, product.name)}
                            aria-label={`Delete ${product.name}`}
                            title="Delete product"
                            className="rounded-lg p-2 text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300 focus:outline-none focus:ring-2 focus:ring-rose-400"
                          >
                            <FaTrash aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {sortedProducts.length > PAGE_SIZE && (
          <nav
            aria-label="Product pages"
            className="flex items-center justify-between gap-3 border-t border-slate-800 px-4 py-3 sm:px-5"
          >
            <button
              type="button"
              onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
              disabled={safeCurrentPage === 1}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              Previous
            </button>
            <span className="text-sm text-slate-400" aria-live="polite">
              Page {safeCurrentPage} of {pageCount}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage(Math.min(pageCount, safeCurrentPage + 1))}
              disabled={safeCurrentPage === pageCount}
              className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus:ring-2 focus:ring-cyan-400"
            >
              Next
            </button>
          </nav>
        )}
      </section>

      {/* =======================================
          Add Product Modal
      ======================================= */}

      <AddProductModal
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        newProduct={newProduct}
        setNewProduct={setNewProduct}
        handleAddProduct={handleAddProduct}
        isLoading={isAddLoading}
      />

      {/* =======================================
          Edit Product Modal
      ======================================= */}

      <EditProductModal
        isOpen={isEditOpen}
        setIsOpen={setIsEditOpen}
        editProduct={editProduct}
        setEditProduct={setEditProduct}
        handleUpdateProduct={handleUpdateProduct}
        isLoading={isEditLoading}
        onOutsideClick={handleEditOutsideClick}
      />

      {/* =======================================
          Product Details Modal
      ======================================= */}

      <ProductDetailsModal
        isOpen={isDetailsOpen}
        setIsOpen={setIsDetailsOpen}
        product={selectedProduct}
      />

      {/* =======================================
          Receive Stock Modal
      ======================================= */}

      {isReceiveOpen && receiveProduct && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsReceiveOpen(false);
              setReceiveProduct(null);
              setReceiveQuantity("");
            }
          }}
        >
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 md:p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl sm:text-2xl font-bold text-white mb-2">
              Receive Supplier Delivery
            </h2>
            <p className="text-slate-400 mb-4 sm:mb-6 text-sm sm:text-base">
              {receiveProduct.name} - Current Quantity: {receiveProduct.stock}
            </p>
            
            <div className="mb-4 sm:mb-6">
              <label className="block text-slate-400 mb-2 text-sm sm:text-base">
                Quantity to Receive
              </label>
              <input
                type="number"
                min="1"
                value={receiveQuantity}
                onChange={(e) => setReceiveQuantity(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:border-cyan-500 text-sm sm:text-base"
                placeholder="Enter quantity..."
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleReceiveStock}
                className="flex-1 bg-green-500 hover:bg-green-400 transition px-4 sm:px-6 py-3 rounded-xl text-black font-semibold text-sm sm:text-base touch-manipulation"
              >
                Confirm Receive
              </button>
              <button
                onClick={() => {
                  setIsReceiveOpen(false);
                  setReceiveProduct(null);
                  setReceiveQuantity("");
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 transition px-4 sm:px-6 py-3 rounded-xl text-white font-semibold text-sm sm:text-base touch-manipulation"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

export default Products;