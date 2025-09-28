// Mobile Navigation Toggle
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    const navToggle = document.querySelector('.nav-toggle');
    
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
}

// Close mobile menu when clicking outside
document.addEventListener('click', function(event) {
    const navMenu = document.querySelector('.nav-menu');
    const navToggle = document.querySelector('.nav-toggle');
    const navbar = document.querySelector('.navbar');
    
    if (!navbar.contains(event.target) && navMenu.classList.contains('active')) {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    }
});

// Threat Card Expansion
function expandCard(card) {
    const details = card.querySelector('.threat-details');
    const button = card.querySelector('.expand-btn');
    
    if (details.classList.contains('show')) {
        details.classList.remove('show');
        button.textContent = 'Learn More';
        card.style.maxHeight = 'none';
    } else {
        details.classList.add('show');
        button.textContent = 'Show Less';
        card.style.maxHeight = 'fit-content';
    }
}

// FAQ Toggle
function toggleFAQ(question) {
    const answer = question.nextElementSibling;
    const icon = question.querySelector('i');
    
    // Close all other FAQs
    document.querySelectorAll('.faq-question').forEach(q => {
        if (q !== question) {
            q.classList.remove('active');
            q.nextElementSibling.classList.remove('show');
            q.querySelector('i').style.transform = 'rotate(0deg)';
        }
    });
    
    // Toggle current FAQ
    question.classList.toggle('active');
    answer.classList.toggle('show');
    
    if (question.classList.contains('active')) {
        icon.style.transform = 'rotate(45deg)';
    } else {
        icon.style.transform = 'rotate(0deg)';
    }
}

// Contact Form Submission
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Clear previous errors
            clearErrors();
            
            // Get form data
            const formData = {
                name: document.getElementById('name').value.trim(),
                email: document.getElementById('email').value.trim(),
                message: document.getElementById('message').value.trim(),
                subject: document.getElementById('subject').value,
                newsletter: document.getElementById('newsletter').checked
            };
            
            // Validate form
            if (!validateContactForm(formData)) {
                return;
            }
            
            // Show loading state
            const submitBtn = document.getElementById('submit-btn');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<div class="loading"></div> Sending...';
            submitBtn.disabled = true;
            
            try {
                // Send form data to backend
                const response = await fetch('/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    showFormResponse('Thank you for your message! We\'ll get back to you soon.', 'success');
                    contactForm.reset();
                } else {
                    showFormResponse(result.error || 'Something went wrong. Please try again.', 'error');
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                showFormResponse('Network error. Please check your connection and try again.', 'error');
            } finally {
                // Reset button
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});

// Quiz Feedback Form
document.addEventListener('DOMContentLoaded', function() {
    const quizFeedbackForm = document.getElementById('quizFeedbackForm');
    
    if (quizFeedbackForm) {
        quizFeedbackForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                difficulty: document.getElementById('difficulty').value,
                mostHelpful: document.getElementById('most-helpful').value,
                suggestions: document.getElementById('suggestions').value.trim(),
                type: 'quiz_feedback'
            };
            
            try {
                const response = await fetch('/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        name: 'Quiz Feedback',
                        email: 'quiz@feedback.system',
                        message: `Difficulty: ${formData.difficulty}, Most Helpful: ${formData.mostHelpful}, Suggestions: ${formData.suggestions}`
                    })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    alert('Thank you for your feedback!');
                    quizFeedbackForm.reset();
                }
            } catch (error) {
                console.error('Error submitting quiz feedback:', error);
            }
        });
    }
});

// Form validation functions
function validateContactForm(data) {
    let isValid = true;
    
    // Name validation
    if (!data.name || data.name.length < 2) {
        showError('name-error', 'Name must be at least 2 characters long');
        isValid = false;
    }
    
    // Email validation
    if (!data.email || !isValidEmail(data.email)) {
        showError('email-error', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Message validation
    if (!data.message || data.message.length < 10) {
        showError('message-error', 'Message must be at least 10 characters long');
        isValid = false;
    }
    
    return isValid;
}

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showError(elementId, message) {
    const errorElement = document.getElementById(elementId);
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.style.display = 'block';
    }
}

function clearErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
        element.style.display = 'none';
    });
}

function showFormResponse(message, type) {
    const responseElement = document.getElementById('form-response');
    if (responseElement) {
        responseElement.textContent = message;
        responseElement.className = `form-response ${type}`;
        responseElement.style.display = 'block';
        
        // Hide after 5 seconds
        setTimeout(() => {
            responseElement.style.display = 'none';
        }, 5000);
    }
}

// Quiz sharing functionality
function shareQuiz(platform) {
    const url = window.location.origin + '/quiz';
    const title = 'Test your cybersecurity knowledge with this interactive quiz!';
    
    let shareUrl;
    
    switch(platform) {
        case 'facebook':
            shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
            break;
        case 'twitter':
            shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`;
            break;
        case 'linkedin':
            shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
            break;
        case 'copy':
            navigator.clipboard.writeText(url).then(() => {
                alert('Quiz link copied to clipboard!');
            }).catch(() => {
                // Fallback for older browsers
                const textArea = document.createElement('textarea');
                textArea.value = url;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                alert('Quiz link copied to clipboard!');
            });
            return;
    }
    
    if (shareUrl) {
        window.open(shareUrl, '_blank', 'width=600,height=400');
    }
}

// Smooth scrolling for anchor links
document.addEventListener('DOMContentLoaded', function() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
});

// Intersection Observer for animations
document.addEventListener('DOMContentLoaded', function() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Observe elements that should animate
    const animateElements = document.querySelectorAll('.threat-card, .tip-item, .resource-card, .stat-card');
    animateElements.forEach(element => {
        observer.observe(element);
    });
});

// Handle iframe loading issues
document.addEventListener('DOMContentLoaded', function() {
    const iframe = document.querySelector('.form-container iframe');
    const fallback = document.querySelector('.iframe-fallback');
    
    if (iframe && fallback) {
        let iframeLoaded = false;
        
        // Show fallback after 10 seconds if iframe doesn't load
        const fallbackTimer = setTimeout(() => {
            if (!iframeLoaded) {
                fallback.style.display = 'block';
                iframe.style.display = 'none';
            }
        }, 10000);
        
        iframe.addEventListener('load', function() {
            iframeLoaded = true;
            clearTimeout(fallbackTimer);
        });
        
        iframe.addEventListener('error', function() {
            fallback.style.display = 'block';
            iframe.style.display = 'none';
            clearTimeout(fallbackTimer);
        });
    }
});

// Search functionality (if needed)
function initializeSearch() {
    const searchInput = document.getElementById('search-input');
    
    if (searchInput) {
        searchInput.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const searchableElements = document.querySelectorAll('.threat-card, .resource-link, .faq-item');
            
            searchableElements.forEach(element => {
                const text = element.textContent.toLowerCase();
                if (text.includes(searchTerm)) {
                    element.style.display = 'block';
                } else {
                    element.style.display = 'none';
                }
            });
        });
    }
}

// Initialize search if element exists
document.addEventListener('DOMContentLoaded', initializeSearch);

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    // ESC key closes mobile menu
    if (e.key === 'Escape') {
        const navMenu = document.querySelector('.nav-menu');
        const navToggle = document.querySelector('.nav-toggle');
        
        if (navMenu && navMenu.classList.contains('active')) {
            navMenu.classList.remove('active');
            navToggle.classList.remove('active');
        }
    }
    
    // Enter key on FAQ questions
    if (e.key === 'Enter' && e.target.classList.contains('faq-question')) {
        toggleFAQ(e.target);
    }
});

// Add focus indicators for keyboard navigation
document.addEventListener('DOMContentLoaded', function() {
    const focusableElements = document.querySelectorAll('a, button, input, textarea, select, [tabindex]');
    
    focusableElements.forEach(element => {
        element.addEventListener('focus', function() {
            this.style.outline = '2px solid var(--primary-color)';
            this.style.outlineOffset = '2px';
        });
        
        element.addEventListener('blur', function() {
            this.style.outline = 'none';
        });
    });
});

// Performance optimization - lazy loading for images
document.addEventListener('DOMContentLoaded', function() {
    const images = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
});

// Error handling for external resources
window.addEventListener('error', function(e) {
    console.error('Resource loading error:', e.filename, e.message);
    
    // Handle specific errors if needed
    if (e.filename && e.filename.includes('font')) {
        console.warn('Font loading failed, using system fonts');
    }
});

// Check for browser compatibility
document.addEventListener('DOMContentLoaded', function() {
    // Check for modern JavaScript features
    if (!window.fetch) {
        console.warn('Fetch API not supported, consider adding polyfill');
    }
    
    if (!window.IntersectionObserver) {
        console.warn('IntersectionObserver not supported, animations may not work');
    }
    
    // Check for CSS Grid support
    if (!CSS.supports('display', 'grid')) {
        document.body.classList.add('no-grid');
        console.warn('CSS Grid not supported, using fallback layout');
    }
});

console.log('CyberSafe Students website loaded successfully! 🛡️');
