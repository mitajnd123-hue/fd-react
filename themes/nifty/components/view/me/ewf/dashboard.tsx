"use client";

import React from "react";
import PageHeader from "@/themes/nifty/components/common/PageHeader";
import Card from "../../../ui-element/Card";
import { useTranslations } from "next-intl";
import EwfTabNavigation from "./TabNavigation";
import { useEwfMyDashboard } from "@/hooks/ewf/useEwfMyDashboard";
import OptInStatusPanel from "./OptInStatusPanel";
// import "@/public/nifty/assets/css/dashboard/dashboard.css";

const currency = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    value,
  );

function EwfMyIndex() {
  const t = useTranslations();
  const {
    loading,
    error,
    statusMessage,
    optInStatus,
    canViewDashboard,
    requestLoading,
    handleRequestOptIn,
    handleTabChange,
    totalMyContribution,
    employeeContribution,
    profitShare,
    percent,
    fundValue,
    fundProfit,
    employerContribution,
    loanOutstanding,
    balance,
    activeMembers,
    profitPercentage,
    eligibleLoanAmount,
    totalFundValue,
    percentClass,
  } = useEwfMyDashboard();

  return (
    <>
      <PageHeader
        title={t("ewf.title")}
        breadcrumbs={[
          { label: <i className="pli-home" />, url: "/" },
          { label: t("followBack.me.title"), active: true },
          { label: t("followBack.ewf"), active: true },
        ]}
      />

      <EwfTabNavigation activeTab="dashboard" setActiveTab={handleTabChange} />
      <Card className="shadow-sm border-0 rounded-3">
        <div className="card-body p-4">
          {loading && (
            <div className="alert alert-info" role="alert">
              {t("common.loading")} {t("ewf.title")}
            </div>
          )}

          {error && !loading && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {!loading && !error && !canViewDashboard && (
            <OptInStatusPanel
              status={optInStatus}
              message={statusMessage}
              loading={requestLoading}
              onRequestOptIn={handleRequestOptIn}
            />
          )}

          {canViewDashboard && (
            <div className="mb-4 d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 border-bottom border-light-subtle">
              <div>
                <h5 className="fw-bold mb-2 text-primary">
                  {t("ewf.welcome")}
                </h5>
                <p className="mb-0 fs-6 text-body-emphasis">
                  {t("ewf.description")}
                </p>
              </div>
              <div className="card border border-light-subtle shadow-sm rounded-3 overflow-hidden summaryCardBlue">
                <div className="card-body py-2 px-3 d-flex align-items-center gap-2">
                  <span className="d-block position-relative ">
                    <div
                      className="d-flex align-items-center justify-content-center  summaryIconBlue "
                      style={{ width: 40, height: 40 }}
                    >
                      <i className="pli-male fs-2"></i>
                    </div>
                    <span className=" badge-super rounded-pill bg-success p-1">
                      <span className="visually-hidden">
                        {t("ewf.active")} {t("ewf.members")}
                      </span>
                    </span>
                  </span>
                   <div className="d-flex justify-content-between align-items-center gap-3">
                    <div>
                      <div className="text-uppercase fw-semibold text-body-emphasis">
                        {t("ewf.active")}
                        <br />
                        {t("ewf.members")}
                      </div>
                     
                    </div>
                    <div className="h5 fw-bold mb-0 text-body-emphasis">
                      {activeMembers}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {canViewDashboard && (
            <div className="row g-3">
              <div className="col-12 col-lg-4">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardGreen">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.my")} ${t("ewf.contributions")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(totalMyContribution)}
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconGreen">
                        <i className="pli-wallet-2 fs-4"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterGreen"></div>
                </div>
              </div>
              <div className="col-12 col-lg-4">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardBlue">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.profit")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(profitShare)}
                          {profitShare < 0 ? (
                            <i className="ti-stats-down fs-4 text-danger ms-2"></i>
                          ) : (
                            <i className="ti-stats-up fs-4 text-success ms-2"></i>
                          )}
                        </div>
                        <div className="small text-body-emphasis mb-0">
                          <span
                            className={`badge ${
                              percentClass === "text-success"
                                ? "bg-success"
                                : percentClass === "text-danger"
                                  ? "bg-danger"
                                  : "bg-secondary"
                            }`}
                          >
                            {Math.abs(percent)}%
                          </span>
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconBlue">
                        <i className="pli-financial fs-4"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterBlue"></div>
                </div>
              </div>
              <div className="col-12 col-lg-4">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardIndigo">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.eligible")} ${t("ewf.loan")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(eligibleLoanAmount)}
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconIndigo">
                        <i className="ti-receipt fs-4"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterIndigo"></div>
                </div>
              </div>
              <div className="col-12 col-md-4">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardBlue">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.current")} ${t("ewf.balance")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(balance)}
                          {balance < 0 ? (
                            <i className="ti-stats-down fs-4 text-danger ms-2"></i>
                          ) : (
                            <i className="ti-stats-up fs-4 text-success ms-2"></i>
                          )}
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconBlue">
                        <i className="pli-bank fs-4 text-info"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterBlue"></div>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardIndigo">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.total")} ${t("ewf.fund")} ${t("ewf.value")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(totalFundValue)}
                        </div>
                        <div className="small text-body-emphasis mb-0">
                          {t("ewf.includes")} {t("ewf.contributions")} +{" "}
                          {t("ewf.profit")}
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconIndigo">
                        <i className="pli-money-bag fs-4"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterIndigo"></div>
                </div>
              </div>

              <div className="col-12 col-md-4">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardAmber">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.loan")} ${t("ewf.outstanding")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(loanOutstanding)}
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconAmber">
                        <i className="pli-coins fs-4"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterAmber"></div>
                </div>
              </div>

              <div className="col-12 col-lg-6">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardIndigo">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.total")} ${t("ewf.contributions")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(fundValue)}
                        </div>
                        <div className="text-body-emphasis small">
                          <div className="mb-1">
                            <i className="ti-user me-2"></i>
                            {t("ewf.employee")}:{" "}
                            {currency(employeeContribution)}
                          </div>
                          <div>
                            <i className="ti-home me-2"></i>
                            {t("ewf.employer")}:{" "}
                            {currency(employerContribution)}
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconIndigo">
                        <i className="ti-briefcase fs-4"></i>
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterIndigo"></div>
                </div>
              </div>

              <div className="col-12 col-lg-6">
                <div className="card shadow-sm border-0 h-100 overflow-hidden attendanceCardGreen">
                  <div className="card-body p-4">
                    <div className="d-flex align-items-center justify-content-between">
                      <div>
                        <div className="text-uppercase fw-semibold text-body-emphasis mb-1">{`${t("ewf.fund")} ${t("ewf.profit")}`}</div>
                        <div className="fw-bold fs-2 text-body-emphasis text-break">
                          {currency(fundProfit)}
                        </div>
                        <div className="small text-body-emphasis mb-0">
                          {profitPercentage ? (
                            <span className="badge bg-success">
                              {profitPercentage}%
                            </span>
                          ) : (
                            "0%"
                          )}{" "}
                          {t("ewf.of")} {t("ewf.total")}{" "}
                          {t("ewf.contributions")}.
                        </div>
                      </div>
                      <div className="d-flex align-items-center justify-content-center attendanceIconGreen">
                        {fundProfit < 0 ? (
                          <i className="ti-stats-down fs-4 text-danger"></i>
                        ) : (
                          <i className="ti-stats-up fs-4 text-success"></i>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="attendanceFooterGreen"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Card>
    </>
  );
}

export default EwfMyIndex;
