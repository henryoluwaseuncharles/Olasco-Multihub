import { ActionButton } from "@/components/admin/ActionButton";
import { RiderFormButton } from "@/components/admin/EntityForms";
import { RiderStatusSelect } from "@/components/admin/RiderStatusSelect";
import { deleteRider } from "@/app/actions/admin";
import { listRiders, riderJobCounts } from "@/lib/data";

export const metadata = { title: "Riders · Olasco Admin" };

export default async function AdminRidersPage() {
  const [riders, jobs] = await Promise.all([listRiders(), riderJobCounts()]);
  const available = riders.filter((rider) => rider.status === "available").length;

  return (
    <div className="admin-page">
      <header className="admin-page-head">
        <div>
          <h1>Riders</h1>
          <p>Your delivery team and their availability.</p>
        </div>
        <div className="head-actions">
          <RiderFormButton />
        </div>
      </header>

      <div className="mini-stats">
        <div>
          <b>{riders.length}</b>
          <span>Riders</span>
        </div>
        <div>
          <b>{available}</b>
          <span>Available now</span>
        </div>
        <div>
          <b>{Object.values(jobs).reduce((sum, count) => sum + count, 0)}</b>
          <span>Active jobs</span>
        </div>
      </div>

      <section className="admin-card admin-card-flush">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rider</th>
                <th>Phone</th>
                <th>Vehicle</th>
                <th>Active jobs</th>
                <th>Availability</th>
                <th className="th-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {riders.map((rider) => (
                <tr key={rider.id}>
                  <td>
                    <b className="cell-strong">{rider.name}</b>
                  </td>
                  <td>
                    <a href={`tel:${rider.phone}`} className="table-link">
                      {rider.phone}
                    </a>
                  </td>
                  <td>{rider.vehicle}</td>
                  <td>
                    <span className="job-count">{jobs[rider.id] ?? 0}</span>
                  </td>
                  <td>
                    <RiderStatusSelect riderId={rider.id} status={rider.status} />
                  </td>
                  <td>
                    <div className="row-actions">
                      <RiderFormButton rider={rider} />
                      <ActionButton
                        action={deleteRider.bind(null, rider.id)}
                        confirm={`Remove ${rider.name} from the team?`}
                        className="icon-btn danger"
                        title="Remove rider"
                      >
                        🗑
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
        Only riders marked available or busy can be assigned to orders. Offline riders are hidden from
        assignment.
      </p>
    </div>
  );
}
