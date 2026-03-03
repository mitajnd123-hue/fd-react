import Button from '../../ui-element/Button';

export default function ScrollToTopBtn() {
    return (
        <Button
            id="scrollToTop"
            className="scroll-btn"
            tabIndex={0}
            type="button"
            aria-label="Scroll to top button"
            plain={true}
        />
    );
}