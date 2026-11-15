import { listCustomers } from "@/lib/data";
import { naira, shortDate } from "@/lib/format";

export const metadata = { title: "Customers · Olasco Admin" };

export default async function AdminCustomersPage() {
  const customers = await listCustomers();
  const totalSpend = customers.reduce((sum, customer) => sum + customer.spent, 0);
  const repeat = customers.filter((customer) => customer.orderCount > 1).length;

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Customers</h1>
          <p>Built automatically from orders — no separate sign-up needed.</p>
        </div>
      </header>

      <div className="mini-stats">
        <div>
          <b>{customers.length}</b>
          <span>Customers</span>
        </div>
        <div>
          <b>{repeat}</b>
          <span>Repeat customers</span>
        </div>
        <div>
          <b>{naira(totalSpend)}</b>
          <span>Total customer spend</span>
        </div>
      </div>

      <section className="admin-card admin-card-flush">
        {customers.length === 0 ? (
          <div className="admin-empty">
            <span>👥</span>
            <p>No customers yet. They appear here as soon as an order is placed.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Orders</th>
                  <th>Total spent</th>
                  <th>Last order</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.phone}>
                    <td>
                      <b className="cell-strong">{customer.name}</b>
                    </td>
                    <td>
                      <a href={`tel:${customer.phone}`} className="table-link">
                        {customer.phone}
                      </a>
                    </td>
                    <td>{customer.orderCount}</td>
                    <td className="cell-money">{naira(customer.spent)}</td>
                    <td className="cell-muted">{shortDate(customer.lastOrder)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
