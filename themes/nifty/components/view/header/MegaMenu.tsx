"use client";

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { ASSET_BASE } from "@/themes/nifty/utils/assets";

export default function MegaMenu() {
    const t = useTranslations();

    return (
        <div className="dropdown">
            <button
                className="header__btn btn btn-icon btn-sm"
                type="button"
                data-bs-toggle="dropdown"
                data-bs-auto-close="outside"
                aria-expanded="false"
            >
                <i className="psi-layout-grid"></i>
            </button>

            <div className="dropdown-menu dropdown-menu-end p-3 mega-dropdown">
                <div className="row">
                    <div className="col-md-3">
                        {/* Pages List Group */}
                        <div className="d-flex align-items-center border-bottom ps-3 pb-3 mb-2">
                            <div className="flex-shrink-0 me-2">
                                <i className="pli-file fs-4" />
                            </div>
                            <h5 className="flex-grow-1 m-0">{t('navigation.pages')}</h5>
                        </div>
                        <div className="list-group list-group-borderless">
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.profile')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.searchResult')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.faq')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.screenLock')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.maintenance')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.invoices')}
                            </a>
                            <a
                                href="#"
                                className="list-group-item list-group-item-action disabled"
                                tabIndex={-1}
                                aria-disabled="true"
                            >
                                {t('navigation.disabledItem')}
                            </a>
                        </div>
                    </div>
                    <div className="col-md-3">
                        {/* Mailbox list group */}
                        <div className="d-flex align-items-center border-bottom ps-3 pb-3 mb-2">
                            <div className="flex-shrink-0 me-2">
                                <i className="pli-mail fs-4" />
                            </div>
                            <h5 className="flex-grow-1 m-0">{t('navigation.mailbox')}</h5>
                        </div>
                        <div className="list-group list-group-borderless mb-3">
                            <a
                                href="#"
                                className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                            >
                                {t('navigation.inbox')} <span className="badge bg-danger rounded-pill">14</span>
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.readMessages')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.compose')}
                            </a>
                            <a href="#" className="list-group-item list-group-item-action">
                                {t('navigation.template')}
                            </a>
                        </div>
                        {/* News */}
                        <div className="list-group list-group-borderless bg-warning-subtle py-2">
                            <div className="list-group-item d-flex align-items-center border-bottom text-warning-emphasis">
                                <div className="flex-shrink-0 me-2">
                                    <i className="pli-calendar-4 fs-4" />
                                </div>
                                <h5 className="flex-grow-1 m-0 text-reset">{t('navigation.news')}</h5>
                            </div>
                            <small className="list-group-item text-warning-emphasis">
                                {t('megaMenu.newsContent')}
                            </small>
                        </div>
                    </div>
                    <div className="col-md-3">
                        {/* List Group */}
                        <div className="list-group list-group-borderless">
                            <div className="list-group-item list-group-item-action d-flex align-items-start mb-3">
                                <div className="flex-shrink-0 me-3">
                                    <i className="pli-data-settings fs-1" />
                                </div>
                                <div className="flex-grow-1">
                                    <div className="d-flex justify-content-between align-items-start">
                                        <a
                                            href="#"
                                            className="h5 d-block mb-0 stretched-link text-decoration-none"
                                        >
                                            {t('megaMenu.dataBackup')}
                                        </a>
                                        <span className="badge bg-success rounded-pill ms-auto">40%</span>
                                    </div>
                                    <small className="text-body-secondary">
                                        {t('megaMenu.dataBackupDesc')}
                                    </small>
                                </div>
                            </div>
                            <div className="list-group-item list-group-item-action d-flex align-items-start mb-3">
                                <div className="flex-shrink-0 me-3">
                                    <i className="pli-support fs-1" />
                                </div>
                                <div className="flex-grow-1">
                                    <a
                                        href="#"
                                        className="h5 d-block mb-0 stretched-link text-decoration-none"
                                    >
                                        {t('megaMenu.support')}
                                    </a>
                                    <small className="text-body-secondary">
                                        {t('megaMenu.supportDesc')}
                                    </small>
                                </div>
                            </div>
                            <div className="list-group-item list-group-item-action d-flex align-items-start mb-3">
                                <div className="flex-shrink-0 me-3">
                                    <i className="pli-computer-secure fs-1" />
                                </div>
                                <div className="flex-grow-1">
                                    <a
                                        href="#"
                                        className="h5 d-block mb-0 stretched-link text-decoration-none"
                                    >
                                        {t('megaMenu.security')}
                                    </a>
                                    <small className="text-body-secondary">
                                        {t('megaMenu.securityDesc')}
                                    </small>
                                </div>
                            </div>
                            <div className="list-group-item list-group-item-action d-flex align-items-start">
                                <div className="flex-shrink-0 me-3">
                                    <i className="pli-map-2 fs-1" />
                                </div>
                                <div className="flex-grow-1">
                                    <a
                                        href="#"
                                        className="h5 d-block mb-0 stretched-link text-decoration-none"
                                    >
                                        {t('megaMenu.location')}
                                    </a>
                                    <small className="text-body-secondary">
                                        {t('megaMenu.locationDesc')}
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        {/* Simple gallery */}
                        <div className="d-grid gap-2 pt-4 pt-md-0">
                            <div className="row g-1 rounded-3 overflow-hidden">
                                <div className="col-6 mt-0">
                                    <Image
                                        className="img-fluid"
                                        src={`${ASSET_BASE}/img/megamenu/img-1.jpg`}
                                        alt="thumbnails"
                                        width={120}
                                        height={80}
                                        loading="lazy"
                                    />
                                </div>
                                <div className="col-6 mt-0">
                                    <Image
                                        className="img-fluid"
                                        src={`${ASSET_BASE}/img/megamenu/img-3.jpg`}
                                        alt="thumbnails"
                                        width={120}
                                        height={80}
                                        loading="lazy"
                                    />
                                </div>
                                <div className="col-6">
                                    <Image
                                        className="img-fluid"
                                        src={`${ASSET_BASE}/img/megamenu/img-2.jpg`}
                                        alt="thumbnails"
                                        width={120}
                                        height={80}
                                        loading="lazy"
                                    />
                                </div>
                                <div className="col-6">
                                    <Image
                                        className="img-fluid"
                                        src={`${ASSET_BASE}/img/megamenu/img-4.jpg`}
                                        alt="thumbnails"
                                        width={120}
                                        height={80}
                                        loading="lazy"
                                    />
                                </div>
                            </div>
                            <a href="#" className="btn btn-primary">
                                {t('navigation.browseGallery')}
                            </a>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
}

