'use client';

import { useEffect, useState } from 'react';
import { Header } from '../../view/header';
import StyleSheetLoader from '@/themes/nifty/utils/StyleSheetLoader';
import { PrimarySidebar } from '../../view/primary-sidebar';
import { SecondarySidebar } from '../../view/secondary-sidebar';
import { Footer, ScrollToTopBtn } from '../../view/footer';
import BoxedBgOffcanvas from "../../view/boxed-bg/BoxedBgOffcanvas";
import { Offcanvas } from '../../view/offcanvas';
import { ScriptLoader } from '@/themes/nifty/utils/ScriptLoader';
import { useLoading } from '@/themes/nifty/context/LoadingContext';
import LoadingScreen from '../../common/LoadingScreen';
import { PageHeaderProvider, usePageHeader } from '@/themes/nifty/context/PageHeaderContext';
import Breadcrumbs from '../../common/Breadcrumbs';
import { usePreferences } from '@/hooks/preferences/usePreferences';
import ConfirmDialogLockPin from '../../ui-element/ConfirmDialogLockPin';
import NewLockPinForm from '../../view/lock-screen/NewLockPinForm';
import { useCurrentUser } from '@/stores/useUserStore';
import { hasPendingNewLockPinPrompt } from '@/utils/auth';

function MainLayoutContent({ children }: { children: React.ReactNode }) {
    const { title, breadcrumbs, heading, isHideBreadcrumb } = usePageHeader();
    const [showLockPinDialog, setShowLockPinDialog] = useState(false);
    const user = useCurrentUser();
    const { hideLoading, isLoading, setForceViewport, isAppInitialLoad, setAppInitialLoad } = useLoading();

    // Fetch user preferences on load
    const { data: preferences } = usePreferences();

    // useEffect(() => {
    //     if (!isAppInitialLoad) {
    //         return;
    //     }

    //     // Release the login/autologin viewport overlay once the main layout can paint.
    //     // Preferences continue hydrating in the background using the existing fallback values.
    //     const timer = setTimeout(() => {
    //         setAppInitialLoad(false);
    //         setForceViewport(false);
    //         hideLoading('viewport');
    //     }, 50);

    //     return () => clearTimeout(timer);
    // }, [hideLoading, isAppInitialLoad, setAppInitialLoad, setForceViewport]);
    useEffect(() => {
        // Release the login/autologin viewport overlay once the main layout can paint.
        // Preferences continue hydrating in the background using the existing fallback values.
        // NOTE: Do NOT guard with isAppInitialLoad - after the first load that flag is false,
        // but post-login navigations also call setForceViewport(true) and need it cleared here.
        const timer = setTimeout(() => {
            if (isAppInitialLoad) {
                setAppInitialLoad(false);
            }
            setForceViewport(false);
            hideLoading('viewport');
        }, 200);
 
        return () => clearTimeout(timer);
    }, [hideLoading, isAppInitialLoad, setAppInitialLoad, setForceViewport]);




    const ColorHeaderMode = preferences?.color_header_mode || 'tm--primary-mn';
    const layoutType = preferences?.layout_type || 'fluid';
    const colorMode = preferences?.color_mode || 'light';
    const colorScheme = preferences?.color_scheme || 'navy';
    const layoutDirection = preferences?.layout_direction || 'ltr';
    const layoutTransition = preferences?.layout_transition || 'out-quart';
    const layoutStickyHeader = Boolean(preferences?.layout_sticky_header);
    const layoutStickySidebar = Boolean(preferences?.sidebar_sticky_nav);
    const sidebarNavigationMode = preferences?.sidebar_navigation_mode || 'maxi';
    const fontSize = preferences?.font_size || 16;

    // This keeps every AG Grid instance in sync with the current app theme 
    // Run this whenever theme changes or when route content updates.
    // const syncAgGridTheme = (mode: string) => {
    //     const useDark = mode === 'dark';
    //     const agThemeElements = document.querySelectorAll<HTMLElement>('.ag-theme-quartz, .ag-theme-quartz-dark');

    //     agThemeElements.forEach((element) => {
    //         if (useDark) {
    //             element.classList.remove('ag-theme-quartz');
    //             element.classList.add('ag-theme-quartz-dark');
    //             return;
    //         }

    //         element.classList.remove('ag-theme-quartz-dark');
    //         element.classList.add('ag-theme-quartz');
    //     });
    // };

    useEffect(() => {

        if (!layoutType) return;

        // Remove all layout-related and unwanted classes
        document.body.classList.remove('boxed-layout', 'centered-layout', 'front-container');

        // Remove old transition classes
        document.body.classList.remove('in-quart', 'out-quart', 'in-back', 'out-back', 'in-out-back', 'steps', 'jumping', 'rubber');

        // Add selected transition class
        document.body.classList.add(layoutTransition);

        // Add layout class only if not fluid
        if (layoutType !== 'fluid') {
            document.body.classList.add(`${layoutType}-layout`);
        }
        
        document.documentElement.setAttribute('data-bs-theme', colorMode);
        document.documentElement.setAttribute('data-scheme', colorScheme);
        document.documentElement.setAttribute('dir', layoutDirection);
        document.documentElement.style.fontSize = `${fontSize}px`;

        // Ensure AG Grid theme matches the selected color mode.
        // syncAgGridTheme(colorMode);

    }, [layoutType, colorMode, colorScheme, layoutDirection, layoutTransition, layoutStickyHeader, layoutStickySidebar, sidebarNavigationMode, fontSize]);

    useEffect(() => {
        if (!user || user.has_lock_pin !== false) return;
        if (!hasPendingNewLockPinPrompt()) return;

        const timer = window.setTimeout(() => {
            setShowLockPinDialog(true);
        }, 0);

        return () => window.clearTimeout(timer);
    }, [user]);

    const handleLockPinDialogClose = () => {
        setShowLockPinDialog(false);
    };

    return (
        <>
            <div
                id="root"
                className={`root ${sidebarNavigationMode === 'mini' ? 'mn--min' : (sidebarNavigationMode === 'maxi' ? 'mn--max' : `mn--${sidebarNavigationMode}`)} ${ColorHeaderMode} ${layoutStickyHeader ? 'hd--sticky' : ''} ${layoutStickySidebar ? 'mn--sticky' : ''}`}
            >
                <Header />
                <PrimarySidebar />
                <section id="content" className="content" style={{ position: 'relative' }}>
                    <LoadingScreen scope="content" />
                    <div className="content__header content__boxed overlapping">
                        <div className="content__wrap">
                            {/* Breadcrumb Section */}
                            {!isHideBreadcrumb && <Breadcrumbs items={breadcrumbs} />}

                            {/* Page Heading Section */}
                            {heading ? (
                                <div className="pad-all text-center">
                                    {heading}
                                </div>
                            ) : (
                                <h1 className="page-title mb-0 fs-2">{title}</h1>
                            )}
                        </div>
                    </div>
                    <div className="content__boxed">
                        <div className="content__wrap" style={{ visibility: isLoading ? 'hidden' : 'visible', opacity: isLoading ? 0 : 1, transition: 'opacity 0.2s ease-in-out' }}>
                            {children}
                        </div>
                    </div>

                    <Footer />
                </section>
                <SecondarySidebar />
            </div>
            <ConfirmDialogLockPin
                show={showLockPinDialog}
                title="Set Lock PIN"
                onClose={handleLockPinDialogClose}
                hideFooter
                size="sm"
            >
                <NewLockPinForm onSuccess={() => setShowLockPinDialog(false)} />
            </ConfirmDialogLockPin>

            {/* UI Utilities that need the DOM to be ready */}
            <ScrollToTopBtn />
            <BoxedBgOffcanvas />
            <Offcanvas />
            <ScriptLoader />
         
        </>
    );
}


export default function MainLayout({ children }: { children: React.ReactNode }) {
    return (
        <PageHeaderProvider>
            <StyleSheetLoader />
            <MainLayoutContent>
                {children}
            </MainLayoutContent>
        </PageHeaderProvider>
    );
}



