'use client';

import Link from 'next/link';
import PageHeader from '@/themes/nifty/components/common/PageHeader';
import Card from '@/themes/nifty/components/ui-element/Card';
import { useEwfDashboard } from '@/hooks/ewf/useEwfDashboard';

const currencyFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('en-IN');

const ewfSubMenus = [
    {
        label: 'Dashboard',
        path: '/ewf/default/index',
        description: 'Fund overview and KPIs',
        iconClass: 'pli-safe-box',
        themeClass: 'text-primary bg-primary-subtle',
    },
    {
        label: 'Members',
        path: '/ewf/employee/index',
        description: 'Active and enrolled users',
        iconClass: 'pli-male-female',
        themeClass: 'text-info bg-info-subtle',
    },
    {
        label: 'Loans',
        path: '/ewf/loan/index',
        description: 'Loan requests and status',
        iconClass: 'pli-money-bag',
        themeClass: 'text-warning bg-warning-subtle',
    },
    {
        label: 'Ledger',
        path: '/ewf/ledger/index',
        description: 'Contribution transactions',
        iconClass: 'pli-receipt-4',
        themeClass: 'text-success bg-success-subtle',
    },
    {
        label: 'Settings',
        path: '/ewf/setting/index',
        description: 'Interest and policy config',
        iconClass: 'pli-gear',
        themeClass: 'text-secondary bg-secondary-subtle',
    },
    {
        label: 'My EWF',
        path: '/ewf/my/index',
        description: 'Personal EWF section',
        iconClass: 'pli-user',
        themeClass: 'text-danger bg-danger-subtle',
    },
];

export default function EwfDashboard() {
    const { data, isLoading, isError } = useEwfDashboard();

    const activeMembers = data?.activeMembers ?? 0;
    const employeeContribution = data?.employeeContribution ?? 0;
    const employerContribution = data?.employerContribution ?? 0;
    const fundValue = data?.fundValue ?? employeeContribution + employerContribution;
    const fundProfit = data?.fundProfit ?? 0;
    const loanOutstanding = data?.loanOutstanding ?? 0;
    const balance = data?.balance ?? 0;
    const profitPercentage = data?.profitPercentage ?? (fundValue > 0 ? (fundProfit / fundValue) * 100 : 0);
    const trendData = data?.monthlyTrend ?? [];
    const totalFundValue = fundValue + fundProfit;

    const balanceIconClass = balance > 0 ? 'pli-arrow-up-right text-success' : (balance < 0 ? 'pli-arrow-down-right text-danger' : 'pli-minus text-muted');
    const profitIconClass = profitPercentage > 0 ? 'pli-arrow-up-right text-success' : (profitPercentage < 0 ? 'pli-arrow-down-right text-danger' : 'pli-minus text-muted');

    const maxCredit = Math.max(...trendData.map((item) => item.credit), 1);
    const maxDebit = Math.max(...trendData.map((item) => item.debit), 1);

    return (
        <>
            <PageHeader
                title="EWF Dashboard"
                breadcrumbs={[
                    { label: <i className="pli-home" />, url: '/' },
                    { label: 'EWF Dashboard', active: true },
                ]}
            />

            <p className="text-muted mb-4">Welcome to your EWF Dashboard. Here you can view your contributions, fund performance, and more.</p>

            {isError && (
                <div className="alert alert-danger" role="alert">
                    Failed to load EWF dashboard data.
                </div>
            )}

            <Card className="mb-4">
                <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <h6 className="text-uppercase fw-bold mb-0">EWF Menu</h6>
                        <span className="badge bg-primary-subtle text-primary">{ewfSubMenus.length} Modules</span>
                    </div>
                    <div className="row g-3">
                        {ewfSubMenus.map((menu) => (
                            <div key={menu.path} className="col-xl-4 col-md-6">
                                <Link href={menu.path} className="card border-0 shadow-sm h-100 text-decoration-none">
                                    <div className="card-body d-flex align-items-start gap-3">
                                        <div className={`rounded-circle d-flex align-items-center justify-content-center ${menu.themeClass}`} style={{ width: 44, height: 44 }}>
                                            <i className={`${menu.iconClass} fs-5`} />
                                        </div>
                                        <div>
                                            <h6 className="mb-1 text-body-emphasis">{menu.label}</h6>
                                            <small className="text-muted">{menu.description}</small>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </Card>

            <div className="row g-3 mb-4">
                <div className="col-lg-3 col-md-6">
                    <Card className="h-100 bg-info text-white border-0">
                        <div className="card-body">
                            <h6 className="text-uppercase fw-bold mb-1">Active Members</h6>
                            <h4 className="mb-0">{isLoading ? '...' : numberFormatter.format(activeMembers)}</h4>
                        </div>
                    </Card>
                </div>

                <div className="col-lg-9 col-md-6">
                    <Card className="h-100 bg-primary text-white border-0">
                        <div className="card-body d-flex align-items-center">
                            <i className="pli-safe-box fs-2 me-3" />
                            <div>
                                <h6 className="text-uppercase fw-bold mb-1">Total Fund Value</h6>
                                <h4 className="mb-1">{isLoading ? '...' : currencyFormatter.format(totalFundValue)}</h4>
                                <small>Includes Contributions + Profit</small>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            <div className="row g-3 mb-4">
                <div className="col-lg-3 col-md-6">
                    <Card className="h-100 bg-info-subtle border-0">
                        <div className="card-body">
                            <h6 className="text-uppercase fw-bold mb-1">Total Contributions</h6>
                            <h4 className="mb-2">{isLoading ? '...' : currencyFormatter.format(fundValue)}</h4>
                            <div className="small text-muted">
                                Employee: <strong>{isLoading ? '...' : currencyFormatter.format(employeeContribution)}</strong><br />
                                Employer: <strong>{isLoading ? '...' : currencyFormatter.format(employerContribution)}</strong>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="col-lg-3 col-md-6">
                    <Card className="h-100 bg-success-subtle border-0">
                        <div className="card-body">
                            <h6 className="text-uppercase fw-bold mb-1">Fund Profit</h6>
                            <h4 className="mb-1">
                                {isLoading ? '...' : currencyFormatter.format(fundProfit)}
                                <i className={`${profitIconClass} ms-2`} />
                            </h4>
                            <div className="small text-muted">{Math.abs(profitPercentage).toFixed(2)}% of total contributions</div>
                        </div>
                    </Card>
                </div>

                <div className="col-lg-3 col-md-6">
                    <Card className="h-100 bg-warning-subtle border-0">
                        <div className="card-body">
                            <h6 className="text-uppercase fw-bold mb-1">Loan Outstanding</h6>
                            <h4 className="mb-0">{isLoading ? '...' : currencyFormatter.format(loanOutstanding)}</h4>
                        </div>
                    </Card>
                </div>

                <div className="col-lg-3 col-md-6">
                    <Card className="h-100 bg-danger-subtle border-0">
                        <div className="card-body">
                            <h6 className="text-uppercase fw-bold mb-1">Current Balance</h6>
                            <h4 className="mb-1">
                                {isLoading ? '...' : currencyFormatter.format(balance)}
                                <i className={`${balanceIconClass} ms-2`} />
                            </h4>
                        </div>
                    </Card>
                </div>
            </div>

            <Card className="shadow-sm mb-4">
                <div className="card-body">
                    <h5 className="mb-3 text-center">Monthly Contribution & Usage Trend</h5>
                    <div className="table-responsive">
                        <table className="table table-striped table-sm align-middle mb-0">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>Credits (Contributions)</th>
                                    <th>Debits (Used)</th>
                                    <th className="text-center">Trend</th>
                                </tr>
                            </thead>
                            <tbody>
                                {trendData.length === 0 && (
                                    <tr>
                                        <td colSpan={4} className="text-center text-muted py-4">
                                            {isLoading ? 'Loading trend...' : 'No trend data available'}
                                        </td>
                                    </tr>
                                )}
                                {trendData.map((item) => (
                                    <tr key={item.month}>
                                        <td>{item.month}</td>
                                        <td className="text-success fw-semibold">{currencyFormatter.format(item.credit)}</td>
                                        <td className="text-danger fw-semibold">{currencyFormatter.format(item.debit)}</td>
                                        <td>
                                            <div className="d-flex align-items-center gap-2">
                                                <div className="progress flex-grow-1" style={{ height: 8 }}>
                                                    <div className="progress-bar bg-success" style={{ width: `${(item.credit / maxCredit) * 100}%` }} />
                                                </div>
                                                <div className="progress flex-grow-1" style={{ height: 8 }}>
                                                    <div className="progress-bar bg-danger" style={{ width: `${(item.debit / maxDebit) * 100}%` }} />
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </Card>
        </>
    );
}
