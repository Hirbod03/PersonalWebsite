import { useState, useEffect } from 'react';
import styles from './BackButtonStyles.module.css';

// BackToTopButton component displays a button that scrolls the page to the top
const BackToTopButton = () => {
    // State to control the visibility of the button
    const [showButton, setShowButton] = useState(false);

    useEffect(() => {
        // Function to handle scroll event
        const handleScroll = () => {
            // Get the height of the hero section
            const heroSectionHeight = document.querySelector('.heroSection')?.offsetHeight ?? 600;
            // Show button if scrolled past the hero section, otherwise hide it
            if (window.scrollY > heroSectionHeight) {
                setShowButton(true);
            } else {
                setShowButton(false);
            }
        };

        // Add scroll event listener
        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });

        // Cleanup event listener on component unmount
        return () => {
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // App.css makes this smooth, unless the visitor prefers reduced motion
    const scrollToTop = () => {
        window.scrollTo({ top: 0 });
        // This button is about to disappear, so move the keyboard's place on the page up as well
        document.getElementById('main')?.focus({ preventScroll: true });
    };

    return (
        // Button is shown or hidden based on showButton state
        <button
            type="button"
            className={`${styles['back-to-top']} ${showButton ? styles.show : ''}`}
            onClick={scrollToTop}
            aria-label="Back to top"
        >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
        </button>
    );
};

export default BackToTopButton;
