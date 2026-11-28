import { ActionButton } from "@/components/admin/ActionButton";
import { ProductFormButton } from "@/components/admin/EntityForms";
import { deleteProduct } from "@/app/actions/admin";
import { listProducts } from "@/lib/data";
import { naira } from "@/lib/format";

export const metadata = { title: "Appliance Catalog · Olasco Admin" };

export default async function AdminProductsPage() {
  const products = await listProducts();
  const stockValue = products.reduce((sum, product) => sum + product.price * product.stock, 0);
  const lowStock = products.filter((product) => product.stock <= 2).length;
  const categories = Array.from(new Set(products.map((product) => product.category)));

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Appliance Catalog</h1>
          <p>TVs, fridges, freezers, washing machines, ACs and more.</p>
        </div>
        <div className="head-actions">
          <ProductFormButton />
        </div>
      </header>

      <div className="mini-stats">
        <div>
          <b>{products.length}</b>
          <span>Products</span>
        </div>
        <div>
          <b>{categories.length}</b>
          <span>Categories</span>
        </div>
        <div>
          <b>{naira(stockValue)}</b>
          <span>Catalogue stock value</span>
        </div>
        <div>
          <b>{lowStock}</b>
          <span>Low / out of stock</span>
        </div>
      </div>

      <section className="admin-card admin-card-flush">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th className="th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="vendor-cell">
                      <span className="vendor-cell-emoji">
                        {product.image ? (
                          <img src={product.image} alt="" className="admin-catalog-image" />
                        ) : (
                          product.emoji
                        )}
                      </span>
                      <div>
                        <b>{product.name}</b>
                        <span className="cell-sub">{product.description ?? ""}</span>
                      </div>
                    </div>
                  </td>
                  <td>{product.category}</td>
                  <td className="cell-money">{naira(product.price)}</td>
                  <td>
                    {product.stock < 1 ? (
                      <span className="stock-pill is-out">Out of stock</span>
                    ) : product.stock <= 2 ? (
                      <span className="stock-pill is-low">{product.stock} left</span>
                    ) : (
                      <span className="stock-pill">{product.stock} in stock</span>
                    )}
                  </td>
                  <td>
                    <div className="row-actions">
                      <ProductFormButton product={product} />
                      <ActionButton
                        action={deleteProduct.bind(null, product.id)}
                        confirm={`Delete ${product.name}?`}
                        className="btn btn-sm btn-ghost danger"
                        title="Delete product"
                      >
                        Delete
                      </ActionButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <p className="admin-footnote">
        Stock reduces automatically when the office confirms an appliance order. Cancelling a
        confirmed order returns the item to stock.
      </p>
    </div>
  );
}
