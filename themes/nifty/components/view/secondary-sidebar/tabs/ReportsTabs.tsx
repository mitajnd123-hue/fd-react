// components/sidebar/tabs/ReportsTab.tsx
export default function ReportsTab() {
  return (
    <div className="px-3">
      <h5>Billing & Reports</h5>
      <p>
        Get <span className="badge bg-danger">$15.00 off</span> your next bill.
      </p>

      <h5 className="mt-5">Amount Due On</h5>
      <p>August 17, 2028</p>
      <p className="h1">$83.09</p>

      <div className="d-grid">
        <button className="btn btn-success">Pay now</button>
      </div>
    </div>
  );
}
